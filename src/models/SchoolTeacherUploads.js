import mongoose from 'mongoose';

const SchoolTeacherUploadsSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  hod: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moduleKey: { type: String, required: true },  // aligns with seeded key, e.g. 'exam-screening'
  data: { type: Object, required: true },
  attachments: [{ url: String, name: String }]
}, { timestamps: true });

export const SchoolTeacherUploads = mongoose.model('SchoolTeacherUploads', SchoolTeacherUploadsSchema);