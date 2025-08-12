import mongoose from 'mongoose';

const hodSessionSchema = new mongoose.Schema({
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  module: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
  active: { type: Boolean, default: true },
  expiresAt: { type: Date }
}, { timestamps: true });

export const HODSession = mongoose.model('HODSession', hodSessionSchema);