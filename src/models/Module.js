import mongoose from 'mongoose';

const moduleSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // e.g., 'exam-screening'
  name: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true }
}, { timestamps: true });

export const Module = mongoose.model('Module', moduleSchema);