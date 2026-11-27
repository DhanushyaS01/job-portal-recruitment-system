import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, minlength: 8, maxlength: 100, select: false },
  phone: { type: String, required: true, trim: true, maxlength: 24 },
  role: { type: String, enum: ['jobSeeker', 'recruiter', 'admin'], required: true, default: 'jobSeeker' },
  status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
  resumeFileName: { type: String, default: '' },
  resumeMimeType: { type: String, default: '' },
  resumeData: { type: Buffer, select: false },
}, { timestamps: true })

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

export default mongoose.models.User || mongoose.model('User', userSchema)
