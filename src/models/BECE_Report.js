import mongoose from 'mongoose';

const BECE_ReportSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moduleKey: { type: String, required: true },  // aligns with seeded key, e.g. 'exam-screening'
  data: { type: Object, required: true },
  attachments: [{ url: String, name: String }]
}, { timestamps: true });

export const BECE_Report = mongoose.model('BECE_Report', BECE_ReportSchema);