import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { ApiError } from '../middleware/ApiError.js'
import { asyncHandler } from '../middleware/asyncHandler.js'
import { requireJwtSecret } from '../auth/validation.js'

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  resumeFileName: user.resumeFileName || '',
  role: user.role,
  createdAt: user.createdAt,
})

function createToken(user) {
  return jwt.sign({ sub: user._id.toString() }, requireJwtSecret(), { expiresIn: '1d' })
}

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new ApiError(400, 'Password must be no more than 72 UTF-8 bytes.')
  }

  try {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone.trim(),
      role,
    })
    res.status(201).json({ status: 'success', message: 'Account created successfully.', user: publicUser(user), token: createToken(user) })
  } catch (error) {
    if (error?.code === 11000) throw new ApiError(409, 'An account with this email already exists.')
    throw error
  }
})

export const loginUser = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase()
  const user = await User.findOne({ email }).select('+password')
  const passwordMatches = user && await bcrypt.compare(req.body.password, user.password)
  if (!passwordMatches || user.status === 'suspended') throw new ApiError(401, 'Invalid email or password.')

  res.status(200).json({ status: 'success', message: 'Signed in successfully.', user: publicUser(user), token: createToken(user) })
})

export const currentUser = asyncHandler(async (req, res) => {
  res.status(200).json({ status: 'success', user: publicUser(req.user) })
})

