import { Router } from 'express';
import { Department } from '../models/Department.js';
import { Module } from '../models/Module.js';

const router = Router();

router.get('/departments', async (req, res) => {
  const depts = await Department.find({}).lean();
  res.json(depts);
});

router.get('/modules/:departmentName', async (req, res) => {
  const dept = await Department.findOne({ name: req.params.departmentName });
  if (!dept) return res.status(404).json({ message: 'Department not found' });
  const mods = await Module.find({ department: dept._id }).lean();
  res.json(mods);
});

export default router;