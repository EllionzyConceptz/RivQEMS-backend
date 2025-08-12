import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Module } from '../models/Module.js';
import { HODSession } from '../models/HODSession.js';
import { AccessLink } from '../models/AccessLink.js';
import { School } from '../models/School.js';
import { signToken } from '../utils/jwt.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// HOD sign-up
router.post('/hod/signup',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty(),
  body('department').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const dept = await Department.findOne({ name: req.body.department });
    if (!dept) return res.status(400).json({ message: 'Department not found' });

    const exists = await User.findOne({ email: req.body.email });
    if (exists) return res.status(409).json({ message: 'Email already in use' });

    const user = new User({ role: 'HOD', email: req.body.email, name: req.body.name, department: dept._id });
    await user.setPassword(req.body.password);
    // Assign all modules under department by default
    const mods = await Module.find({ department: dept._id }).lean();
    user.modules = mods.map(m => m._id);
    await user.save();

    res.json({ message: 'HOD registered' });
  }
);

// HOD module-scoped sign-in
router.post('/hod/signin',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('moduleKey').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const user = await User.findOne({ email: req.body.email, role: 'HOD' });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.validatePassword(req.body.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const mod = await Module.findOne({ key: req.body.moduleKey });
    if (!mod) return res.status(400).json({ message: 'Module not found' });

    // ensure module is allowed for this HOD
    const allowed = user.modules.find(id => id.toString() === mod._id.toString());
    if (!allowed) return res.status(403).json({ message: 'Module not assigned to this HOD' });

    // one-module-at-a-time session (record for audit, optional enforcement)
    await HODSession.updateMany({ hod: user._id }, { $set: { active: false } });
    const session = await HODSession.create({
      hod: user._id,
      module: mod._id,
      active: true,
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2h
    });

    const token = signToken({ sub: user._id, role: 'HOD', scope: { moduleId: mod._id, moduleKey: mod.key } });
    res.json({ token, module: { key: mod.key, name: mod.name } });
  }
);

// HOD creates School + access link (magic link) for ATTESTATION and/or PLACEMENT
router.post('/hod/create-school-link',
  body('schoolName').notEmpty(),
  body('schoolCode').notEmpty(),
  body('scopes').isArray().custom(arr => arr.every(v => ['ATTESTATION','PLACEMENT'].includes(v))),
  body('expiresInMinutes').optional().isInt({ min: 10, max: 10080 }),
  async (req, res) => {
    try {
      const { schoolName, schoolCode, scopes } = req.body;
      const ttl = (req.body.expiresInMinutes || 1440) * 60 * 1000;
      const existing = await School.findOne({ schoolCode });
      const school = existing || await School.create({ name: schoolName, schoolCode });
      const token = uuidv4().replace(/-/g, '');
      const link = await AccessLink.create({
        createdBy: req.user._id,
        department: req.user.department,
        school: school._id,
        scopes,
        token,
        expiresAt: new Date(Date.now() + ttl)
      });
      res.json({ link: `${req.app.get('baseUrl')}/api/auth/school/accept/${token}`, scopes, expiresAt: link.expiresAt });
    } catch (e) {
      res.status(500).json({ message: 'Failed to create link', error: e.message });
    }
  }
);

// School accepts link -> set password & create SCHOOL user
router.post('/school/accept/:token',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const link = await AccessLink.findOne({ token: req.params.token });
    if (!link || link.used) return res.status(400).json({ message: 'Invalid or used link' });
    if (link.expiresAt < new Date()) return res.status(410).json({ message: 'Link expired' });

    const school = await (await link.populate('school')).school;
    let user = await User.findOne({ role: 'SCHOOL', email: req.body.email });
    if (user) return res.status(409).json({ message: 'Email already registered' });

    user = new User({ role: 'SCHOOL', email: req.body.email, name: school.name, schoolCode: school.schoolCode });
    await user.setPassword(req.body.password);
    await user.save();

    link.used = true;
    await link.save();

    const token = signToken({ sub: user._id, role: 'SCHOOL', scope: { services: link.scopes, schoolCode: school.schoolCode } });
    res.json({ token, services: link.scopes, school: { name: school.name, code: school.schoolCode } });
  }
);

// School sign-in (email/password) after onboarding
router.post('/school/signin',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const user = await User.findOne({ role: 'SCHOOL', email: req.body.email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.validatePassword(req.body.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken({ sub: user._id, role: 'SCHOOL', scope: { schoolCode: user.schoolCode } });
    res.json({ token });
  }
);

export default router;