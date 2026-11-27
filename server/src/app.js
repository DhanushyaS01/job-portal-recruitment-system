import express from 'express'
import cors from 'cors'
import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import jobRoutes from './routes/jobRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import { ApiError } from './middleware/ApiError.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new ApiError(403, 'This origin is not allowed by CORS.'))
  },
}))
app.use(express.json({ limit: '1mb' }))

app.get('/', (_req, res) => {
  res.json({ message: 'Welcome to Job Portal API', status: 'Server running successfully' })
})
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
