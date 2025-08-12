import mongoose from 'mongoose';

const accessLinkSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // HOD
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  scopes: [{ type: String, enum: ['ATTESTATION', 'PLACEMENT'], required: true }],
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false }
}, { timestamps: true });

export const AccessLink = mongoose.model('AccessLink', accessLinkSchema);