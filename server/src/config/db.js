
import mongoose from 'mongoose'

const states = [
  'disconnected',
  'connected',
  'connecting',
  'disconnecting'
]

export function getDatabaseStatus() {
  return states[mongoose.connection.readyState] || 'unknown'
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim()

  if (!uri) {
    throw new Error('MONGODB_URI is not configured.')
  }

  await mongoose.connect(uri)

  console.info(`MongoDB connected to database: ${mongoose.connection.name}`)
  return true
}

// Close MongoDB connection gracefully
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.info('MongoDB disconnected successfully.')
  }
}
