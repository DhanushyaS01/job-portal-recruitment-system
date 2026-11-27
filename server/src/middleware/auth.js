import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { ApiError } from './ApiError.js'
import { asyncHandler } from './asyncHandler.js'
import { requireJwtSecret } from '../auth/validation.js'

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authorization = req.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Sign in to access this resource.')

  const secret = requireJwtSecret()
  let payload
  try {
    payload = jwt.verify(token, secret)
  } catch {
    throw new ApiError(401, 'Your session is invalid or has expired. Please sign in again.')
  }

  const user = await User.findById(payload.sub)
  if (!user) throw new ApiError(401, 'Your account is no longer available. Please sign in again.')
  if (user.status === 'suspended') throw new ApiError(403, 'This account is suspended. Contact an administrator.')
  req.user = user
  next()
})

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to access this resource.'))
    }
    next()
  }
}

