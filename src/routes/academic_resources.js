import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, requireRole, requireModuleScope } from '../middleware/auth.js';
import { AcademicResources } from '../models/AcademicResources.js';

const router = Router();

// Create
router.post('/',
  authenticate, 
  requireRole('HOD'), requireModuleScope(),
  body('data').isObject(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const doc = await AcademicResources.create({
      data: req.body.data,
      moduleKey: 'academic-resources',
      hod: req.user.role === 'HOD' ? req.user._id : undefined,
      school: req.user.role === 'SCHOOL' ? req.user._id : undefined
    });
    res.json(doc);
  }
);

// List (own)
router.get('/', authenticate, requireRole('HOD'), requireModuleScope(), async (req, res) => {
  const q = { };
  q.moduleKey = 'academic-resources';
  const docs = await AcademicResources.find(q).sort({ createdAt: -1 }).lean();
  res.json(docs);
});

// Get by id
router.get('/:id', authenticate, requireRole('HOD'), requireModuleScope(), async (req, res) => {
  const doc = await AcademicResources.findById(req.params.id).lean();
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});

// Update
router.put('/:id', authenticate, requireRole('HOD'), requireModuleScope(), async (req, res) => {
  const doc = await AcademicResources.findByIdAndUpdate(req.params.id, { $set: { data: req.body.data } }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});

// Delete
router.delete('/:id', authenticate, requireRole('HOD'), requireModuleScope(), async (req, res) => {
  const doc = await AcademicResources.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json({ deleted: true });
});

export default router;