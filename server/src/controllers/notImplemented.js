import { ApiError } from '../middleware/ApiError.js'

export function notImplemented(resource) {
  return (_req, _res, next) => next(new ApiError(501, `${resource} endpoint is not implemented yet.`))
}