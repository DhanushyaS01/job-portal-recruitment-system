import { ApiError } from '../middleware/ApiError.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^(?=(?:\D*\d){7,15}\D*$)\+?[\d\s().-]{7,24}$/
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/

export const registerSchema = {
  name: { required: true, type: 'string', trim: true, minLength: 2, maxLength: 100 },
  email: { required: true, type: 'string', trim: true, maxLength: 254, pattern: emailPattern, patternMessage: 'Enter a valid email address.' },
  password: { required: true, type: 'string', minLength: 8, maxLength: 72, pattern: passwordPattern, patternMessage: 'Use 8 to 72 characters and include a letter and a number.' },
  phone: { required: true, type: 'string', trim: true, minLength: 7, maxLength: 24, pattern: phonePattern, patternMessage: 'Enter a valid phone number.' },
  role: { required: true, type: 'string', enum: ['jobSeeker', 'recruiter'] },
}

export const loginSchema = {
  email: { required: true, type: 'string', trim: true, maxLength: 254, pattern: emailPattern, patternMessage: 'Enter a valid email address.' },
  password: { required: true, type: 'string', minLength: 1, maxLength: 72 },
}

export function requireJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) throw new ApiError(500, 'Authentication is not configured. Set JWT_SECRET in server/.env.')
  if (secret.length < 32 || /replace|change-this|example/i.test(secret)) {
    throw new ApiError(500, 'Set JWT_SECRET to a random value of at least 32 characters.')
  }
  return secret
}




