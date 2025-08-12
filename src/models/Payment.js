import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  service: { type: String, enum: ['ATTESTATION', 'PLACEMENT'], required: true },
  amount: { type: Number, required: true },
  reference: { type: String, required: true, unique: true },
  status: { type: String, enum: ['initialized', 'success', 'failed'], default: 'initialized' },
  metadata: { type: Object }
}, { timestamps: true });

export const Payment = mongoose.model('Payment', paymentSchema);