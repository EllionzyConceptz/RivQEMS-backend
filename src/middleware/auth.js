import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { User } from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = await User.findById(decoded.sub).lean();
    req.tokenScope = decoded.scope || {};
    if (!req.user || !req.user.isActive) return res.status(401).json({ message: 'Invalid user' });
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized', error: e.message });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ message: 'Forbidden: insufficient role' });
  }
  next();
};

export const requireModuleScope = () => (req, res, next) => {
  // For HOD: ensure token is scoped to a module
  if (!req.tokenScope.moduleId) {
    return res.status(403).json({ message: 'Forbidden: module scope required' });
  }
  next();
};