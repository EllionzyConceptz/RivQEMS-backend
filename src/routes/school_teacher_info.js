import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { SchoolTeacherUploads } from '../models/SchoolTeacherUploads.js';

const router = Router();

// Create
router.post('/',
  authenticate, 
  requireRole('SCHOOL'),
  body('data').isObject(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const doc = await SchoolTeacherUploads.create({
      data: req.body.data,
      moduleKey: 'school_teacher_info',
      hod: req.user.role === 'HOD' ? req.user._id : undefined,
      school: req.user.role === 'SCHOOL' ? req.user._id : undefined
    });
    res.json(doc);
  }
);

// List (own)
router.get('/', authenticate, requireRole('SCHOOL'), async (req, res) => {
  const q = { };
  q.moduleKey = 'school_teacher_info';
  const docs = await SchoolTeacherUploads.find(q).sort({ createdAt: -1 }).lean();
  res.json(docs);
});

// Get by id
router.get('/:id', authenticate, requireRole('SCHOOL'), async (req, res) => {
  const doc = await SchoolTeacherUploads.findById(req.params.id).lean();
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});

// Update
router.put('/:id', authenticate, requireRole('SCHOOL'), async (req, res) => {
  const doc = await SchoolTeacherUploads.findByIdAndUpdate(req.params.id, { $set: { data: req.body.data } }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});

// Delete
router.delete('/:id', authenticate, requireRole('SCHOOL'), async (req, res) => {
  const doc = await SchoolTeacherUploads.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json({ deleted: true });
});

export default router;