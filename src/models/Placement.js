import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  data: { type: Object, required: true }, // flexible form payload
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const Placement = mongoose.model('Placement', placementSchema);