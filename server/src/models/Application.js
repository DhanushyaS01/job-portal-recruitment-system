import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['submitted', 'reviewing', 'interview', 'rejected', 'hired'], default: 'submitted' },
}, { timestamps: true })
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true })

export default mongoose.models.Application || mongoose.model('Application', applicationSchema)