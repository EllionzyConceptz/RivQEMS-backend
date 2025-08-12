import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['HOD', 'SCHOOL'], required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String },
  passwordHash: { type: String },
  name: String,
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }], // allowed modules for HOD
  schoolCode: { type: String }, // for SCHOOL
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.methods.setPassword = async function (password) {
  this.passwordHash = await bcrypt.hash(password, 10);
};

userSchema.methods.validatePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);