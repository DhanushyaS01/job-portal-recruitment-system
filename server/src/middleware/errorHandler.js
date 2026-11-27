import { ApiError } from './ApiError.js'

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : Number.isInteger(error.status) ? error.status : 500
  let message = error.message || 'An unexpected server error occurred.'
  if (error.name === 'ValidationError') { statusCode = 400; message = 'The submitted data is invalid.' }
  if (error.name === 'CastError') { statusCode = 400; message = 'A supplied identifier or value is invalid.' }
  if (error.code === 11000) { statusCode = 409; message = 'A record with these details already exists.' }
  if (error.type === 'entity.parse.failed') { statusCode = 400; message = 'Request body must contain valid JSON.' }
  if (statusCode >= 500 && !error.isOperational) message = 'An unexpected server error occurred.'
  const payload = { status: 'error', message }
  if (error.details) payload.details = error.details
  if (statusCode >= 500) console.error(error.name || 'ServerError', error.message || 'Unexpected server error')
  res.status(statusCode).json(payload)
}
