import { Router } from 'express'
import { createApplication, listApplications, updateApplicationStatus } from '../controllers/applicationsController.js'
import { validateBody } from '../middleware/validateRequest.js'
import { authenticate, authorize } from '../middleware/auth.js'

const router = Router()
const applicationInput = {
  jobId: { required: true, type: 'string', maxLength: 100 },
}
const statusInput = {
  status: { required: true, type: 'string', enum: ['submitted', 'reviewing', 'interview', 'rejected', 'hired'] },
}

router.get('/', authenticate, authorize('jobSeeker', 'recruiter', 'admin'), listApplications)
router.post('/', authenticate, authorize('jobSeeker'), validateBody(applicationInput), createApplication)
router.patch('/:id/status', authenticate, authorize('recruiter', 'admin'), validateBody(statusInput), updateApplicationStatus)

export default router
