import mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  schoolCode: { type: String, required: true, unique: true },
  email: String,
  phone: String,
  contactName: String
}, { timestamps: true });

export const School = mongoose.model('School', schoolSchema);