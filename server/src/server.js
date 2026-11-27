import 'dotenv/config'
import app from './app.js'
import { connectDB, disconnectDB } from './config/db.js'

const port = Number(process.env.PORT) || 5000

try {
  await connectDB()
} catch {
  // Driver errors can include connection details, so never log them here.
  console.error('MongoDB connection failed. Check MONGODB_URI and Atlas Network Access in server/.env.')
  process.exit(1)
}

const server = app.listen(port, () => {
  console.info(`Job Portal API listening at http://localhost:${port}`)
})

function stopServer(signal) {
  console.info(`${signal} received. Closing server...`)
  server.close(async () => {
    await disconnectDB()
    process.exit(0)
  })
}

process.on('SIGINT', () => stopServer('SIGINT'))
process.on('SIGTERM', () => stopServer('SIGTERM'))
