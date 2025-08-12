import mongoose from 'mongoose';

const BECE_MonitoringSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moduleKey: { type: String, required: true },  // aligns with seeded key, e.g. 'exam-screening'
  data: { type: Object, required: true },
  attachments: [{ url: String, name: String }]
}, { timestamps: true });

export const BECE_Monitoring = mongoose.model('BECE_Monitoring', BECE_MonitoringSchema);