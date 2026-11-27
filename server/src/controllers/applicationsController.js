import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import { ApiError } from '../middleware/ApiError.js'
import { asyncHandler } from '../middleware/asyncHandler.js'

const applicantFields = 'name email phone'
const jobFields = 'title company location type experienceLevel category description salaryRange status recruiter'

export const createApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.jobId)) throw new ApiError(400, 'The job id is invalid.')
  const job = await Job.findById(req.body.jobId).select('status')
  if (!job || job.status === 'closed') throw new ApiError(404, 'This job is not available for applications.')

  try {
    const application = await Application.create({ job: job._id, applicant: req.user._id })
    const populated = await Application.findById(application._id)
      .populate('job', jobFields)
      .populate('applicant', applicantFields)
      .lean()
    res.status(201).json({ status: 'success', message: 'Application submitted successfully.', application: populated })
  } catch (error) {
    if (error?.code === 11000) throw new ApiError(409, 'You have already applied to this job.')
    throw error
  }
})

export const listApplications = asyncHandler(async (req, res) => {
  let filter = {}
  if (req.user.role === 'jobSeeker') {
    filter = { applicant: req.user._id }
  } else if (req.user.role === 'recruiter') {
    const jobs = await Job.find({ recruiter: req.user._id }).select('_id').lean()
    filter = { job: { $in: jobs.map((job) => job._id) } }
  }

  const applications = await Application.find(filter)
    .sort({ createdAt: -1 })
    .populate('job', jobFields)
    .populate('applicant', applicantFields)
    .lean()
  res.status(200).json({ status: 'success', count: applications.length, applications })
})

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'The application id is invalid.')
  const application = await Application.findById(req.params.id).populate('job')
  if (!application) throw new ApiError(404, 'Application not found.')
  if (req.user.role !== 'admin' && application.job?.recruiter?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only update applications for your own job postings.')
  }

  application.status = req.body.status
  await application.save()
  const updated = await Application.findById(application._id)
    .populate('job', jobFields)
    .populate('applicant', applicantFields)
    .lean()
  res.status(200).json({ status: 'success', message: 'Application status updated.', application: updated })
})
