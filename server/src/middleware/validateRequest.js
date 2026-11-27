export function validateBody(schema) {
  return (req, _res, next) => {
    const errors = []
    const body = req.body

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(validationError([{ field: 'body', message: 'Request body must be a JSON object.' }]))
    }

    for (const [field, rules] of Object.entries(schema)) {
      let value = body[field]
      if (typeof value === 'string' && rules.trim) {
        value = value.trim()
        body[field] = value
      }

      const missing = value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
      if (rules.required && missing) {
        errors.push({ field, message: 'This field is required.' })
        continue
      }
      if (missing) {
        if (value !== undefined && value !== null && rules.minLength) {
          errors.push({ field, message: `Must be at least ${rules.minLength} characters.` })
        }
        continue
      }
      if (rules.type && typeof value !== rules.type) {
        errors.push({ field, message: `Must be a ${rules.type}.` })
        continue
      }
      if (rules.type === 'string' && rules.minLength && value.length < rules.minLength) {
        errors.push({ field, message: `Must be at least ${rules.minLength} characters.` })
      }
      if (rules.type === 'string' && rules.maxLength && value.length > rules.maxLength) {
        errors.push({ field, message: `Must be at most ${rules.maxLength} characters.` })
      }
      if (rules.type === 'string' && rules.enum && !rules.enum.includes(value)) {
        errors.push({ field, message: `Must be one of: ${rules.enum.join(', ')}.` })
      }
      if (rules.type === 'string' && rules.pattern && !rules.pattern.test(value)) {
        errors.push({ field, message: rules.patternMessage || 'Has an invalid format.' })
      }
    }

    if (errors.length) return next(validationError(errors))
    next()
  }
}

function validationError(details) {
  const error = new Error('Request validation failed.')
  error.statusCode = 400
  error.isOperational = true
  error.details = details
  return error
}

