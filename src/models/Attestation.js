import mongoose from 'mongoose';

const attestationSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  data: { type: Object, required: true }, // flexible form payload
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // SCHOOL user
}, { timestamps: true });

export const Attestation = mongoose.model('Attestation', attestationSchema);