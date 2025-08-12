import { Payment } from '../models/Payment.js';
import { School } from '../models/School.js';

export const requirePaymentFor = (service) => async (req, res, next) => {
  try {
    // req.user is a SCHOOL user; verify they have a successful payment for this service
    const school = await School.findOne({ _id: req.user.school }).lean() || await School.findOne({ schoolCode: req.user.schoolCode }).lean();
    if (!school) return res.status(400).json({ message: 'No school profile found' });
    const ok = await Payment.findOne({ school: school._id, service, status: 'success' }).lean();
    if (!ok) return res.status(402).json({ message: `Payment required for ${service}` });
    next();
  } catch (e) {
    res.status(500).json({ message: 'Payment check failed', error: e.message });
  }
};