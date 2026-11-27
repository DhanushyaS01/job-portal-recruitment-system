import mongoose from 'mongoose'
import Job, { EXPERIENCE_LEVELS, JOB_TYPES } from '../models/Job.js'
import { ApiError } from '../middleware/ApiError.js'
import { asyncHandler } from '../middleware/asyncHandler.js'

const editableFields = ['title', 'company', 'location', 'type', 'experienceLevel', 'category', 'description', 'salaryRange', 'responsibilities', 'requirements']
const listFields = new Set(['responsibilities', 'requirements'])

function parseLines(value = '') {
  const lines = (Array.isArray(value) ? value : String(value).split(/\r?\n/))
    .map((line) => String(line).trim())
    .filter(Boolean)
  if (lines.length > 30) throw new ApiError(400, 'Provide no more than 30 items in each job list.')
  if (lines.some((line) => line.length > 500)) throw new ApiError(400, 'Each list item must be 500 characters or fewer.')
  return lines
}
function jobValues(body, partial = false) {
  const values = {}
  for (const field of editableFields) {
    if (partial && body[field] === undefined) continue
    if (listFields.has(field)) values[field] = parseLines(body[field])
    else if (typeof body[field] === 'string') values[field] = body[field].trim()
  }
  return values
}

function ensureObjectId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'The job id is invalid.')
}

function canManage(job, user) {
  return user.role === 'admin' || job.recruiter?.toString() === user._id.toString()
}

export const listJobs = asyncHandler(async (req, res) => {
  const { search, location, type, experienceLevel } = req.query
  for (const [name, value] of Object.entries({ search, location, type, experienceLevel })) {
    if (value !== undefined && typeof value !== 'string') throw new ApiError(400, `${name} must be a single text value.`)
  }
  const filter = { status: { $ne: 'closed' } }

  if (search) {
    if (search.length > 100) throw new ApiError(400, 'Search must be 100 characters or fewer.')
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { company: { $regex: safeSearch, $options: 'i' } },
    ]
  }
  if (location) {
    if (location.length > 100) throw new ApiError(400, 'Location must be 100 characters or fewer.')
    const safeLocation = location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.location = { $regex: safeLocation, $options: 'i' }
  }
  if (type) {
    if (!JOB_TYPES.includes(type)) throw new ApiError(400, 'The employment type is invalid.')
    filter.type = type
  }
  if (experienceLevel) {
    if (!EXPERIENCE_LEVELS.includes(experienceLevel)) throw new ApiError(400, 'The experience level is invalid.')
    filter.experienceLevel = experienceLevel
  }

  const requestedLimit = Number.parseInt(req.query.limit, 10)
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 100
  const jobs = await Job.find(filter).sort({ createdAt: -1 }).limit(limit).lean()
  res.status(200).json({ status: 'success', count: jobs.length, jobs })
})

export const listMyJobs = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { recruiter: req.user._id }
  const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean()
  res.status(200).json({ status: 'success', count: jobs.length, jobs })
})

export const getJob = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id)
  const job = await Job.findById(req.params.id).lean()
  if (!job || (job.status === 'closed' && req.user?.role !== 'admin' && job.recruiter?.toString() !== req.user?._id.toString())) {
    throw new ApiError(404, 'Job not found.')
  }
  res.status(200).json({ status: 'success', job })
})

export const createJob = asyncHandler(async (req, res) => {
  const values = jobValues(req.body)
  const job = await Job.create({ ...values, recruiter: req.user._id })
  res.status(201).json({ status: 'success', message: 'Job posted successfully.', job })
})

export const updateJob = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id)
  const job = await Job.findById(req.params.id)
  if (!job) throw new ApiError(404, 'Job not found.')
  if (!canManage(job, req.user)) throw new ApiError(403, 'You can only edit jobs posted by your account.')

  const values = jobValues(req.body, true)
  if (!Object.keys(values).length) throw new ApiError(400, 'Provide at least one job field to update.')
  Object.assign(job, values)
  await job.save()
  res.status(200).json({ status: 'success', message: 'Job updated successfully.', job })
})

export const deleteJob = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id)
  const job = await Job.findById(req.params.id)
  if (!job) throw new ApiError(404, 'Job not found.')
  if (!canManage(job, req.user)) throw new ApiError(403, 'You can only delete jobs posted by your account.')
  await job.deleteOne()
  res.status(200).json({ status: 'success', message: 'Job deleted successfully.' })
})



