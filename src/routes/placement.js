import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { Placement } from '../models/Placement.js';
import { School } from '../models/School.js';

const router = Router();

router.post('/submit',
  body('data').isObject(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const school = await School.findOne({ schoolCode: req.user.schoolCode });
    if (!school) return res.status(400).json({ message: 'School not found' });

    const doc = await Placement.create({ school: school._id, data: req.body.data, submittedBy: req.user._id });
    res.json({ message: 'Submitted', id: doc._id });
  }
);

export default router;