import mongoose from 'mongoose'
import User from '../models/User.js'
import { ApiError } from '../middleware/ApiError.js'
import { asyncHandler } from '../middleware/asyncHandler.js'

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('name email phone role status createdAt').sort({ createdAt: -1 }).lean()
  res.status(200).json({ status: 'success', count: users.length, users })
})

export const updateUserStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'The user id is invalid.')
  if (req.params.id === req.user._id.toString()) throw new ApiError(400, 'You cannot suspend your own admin account.')
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found.')

  if (user.role === 'admin' && req.body.status === 'suspended') {
    const activeAdmins = await User.countDocuments({ role: 'admin', status: { $ne: 'suspended' } })
    if (activeAdmins <= 1) throw new ApiError(400, 'The last active administrator cannot be suspended.')
  }

  user.status = req.body.status
  await user.save()
  res.status(200).json({ status: 'success', message: 'User status updated.', user: {
    id: user._id.toString(), name: user.name, email: user.email, role: user.role, status: user.status,
  } })
})

export const uploadResume = asyncHandler(async (req, res) => {
  const { fileName, mimeType, data } = req.body || {}
  if (typeof fileName !== 'string' || typeof mimeType !== 'string' || typeof data !== 'string' || !data.startsWith('data:')) {
    throw new ApiError(400, 'Choose a PDF or DOCX resume file.')
  }
  const match = /^data:(application\/pdf|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data)
  if (!match || match[1] !== mimeType) throw new ApiError(400, 'Only PDF and DOCX files are supported.')
  const file = Buffer.from(match[2], 'base64')
  if (!file.length || file.length > 700 * 1024) throw new ApiError(400, 'Resume files must be 700 KB or smaller.')
  const isPdf = mimeType === 'application/pdf' && file.subarray(0, 5).toString() === '%PDF-'
  const isDocx = mimeType.endsWith('.document') && file.subarray(0, 4).toString('hex') === '504b0304'
  if (!isPdf && !isDocx) throw new ApiError(400, 'The selected file does not match its file type.')
  req.user.resumeFileName = fileName.replace(/[\\/\x00-\x1f]/g, '_').slice(0, 120) || 'resume'
  req.user.resumeMimeType = mimeType
  req.user.resumeData = file
  await req.user.save()
  res.status(200).json({ status: 'success', message: 'Resume uploaded.', fileName: req.user.resumeFileName })
})

export const downloadResume = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+resumeData')
  if (!user?.resumeData?.length) throw new ApiError(404, 'No resume has been uploaded yet.')
  res.set({
    'Content-Type': user.resumeMimeType,
    'Content-Disposition': `attachment; filename="${user.resumeFileName.replace(/["\\\r\n]/g, '_')}"`,
    'Content-Length': user.resumeData.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
  })
  res.status(200).send(user.resumeData)
})