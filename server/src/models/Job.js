import mongoose from 'mongoose'

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']
export const EXPERIENCE_LEVELS = ['Entry-level', 'Mid-level', 'Senior']

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  company: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  location: { type: String, required: true, trim: true, maxlength: 160 },
  type: { type: String, required: true, enum: JOB_TYPES },
  experienceLevel: { type: String, required: true, enum: EXPERIENCE_LEVELS, default: 'Mid-level' },
  category: { type: String, trim: true, maxlength: 100, default: 'General' },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 10000 },
  salaryRange: { type: String, trim: true, maxlength: 100, default: '' },
  responsibilities: [{ type: String, trim: true, maxlength: 500 }],
  requirements: [{ type: String, trim: true, maxlength: 500 }],
  status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true })

jobSchema.index({ status: 1, createdAt: -1 })

export default mongoose.models.Job || mongoose.model('Job', jobSchema)
