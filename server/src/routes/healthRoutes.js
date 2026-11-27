import { Router } from 'express'
import { getDatabaseStatus } from '../config/db.js'

const router = Router()

router.get('/', (_req, res) => {
  const database = getDatabaseStatus()
  const healthy = database === 'connected'
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    service: 'job-portal-api',
    database,
    timestamp: new Date().toISOString(),
  })
})

export default router