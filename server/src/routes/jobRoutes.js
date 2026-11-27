import { Router } from 'express'
import { createJob, deleteJob, getJob, listJobs, listMyJobs, updateJob } from '../controllers/jobsController.js'
import { validateBody } from '../middleware/validateRequest.js'
import { authenticate, authorize } from '../middleware/auth.js'

const router = Router()
const jobInput = {
  title: { required: true, type: 'string', trim: true, minLength: 2, maxLength: 160 },
  company: { required: true, type: 'string', trim: true, minLength: 2, maxLength: 160 },
  location: { required: true, type: 'string', trim: true, maxLength: 160 },
  type: { required: true, type: 'string', enum: ['Full-time', 'Part-time', 'Contract', 'Internship'] },
  experienceLevel: { required: true, type: 'string', enum: ['Entry-level', 'Mid-level', 'Senior'] },
  category: { type: 'string', trim: true, maxLength: 100 },
  description: { required: true, type: 'string', trim: true, minLength: 20, maxLength: 10000 },
  salaryRange: { type: 'string', trim: true, maxLength: 100 },
  responsibilities: { type: 'string', maxLength: 5000 },
  requirements: { type: 'string', maxLength: 5000 },
}
const jobUpdate = Object.fromEntries(Object.entries(jobInput).map(([field, rules]) => [field, { ...rules, required: false }]))
const recruiters = [authenticate, authorize('recruiter', 'admin')]

router.get('/', listJobs)
router.get('/mine', ...recruiters, listMyJobs)
router.get('/:id', getJob)
router.post('/', ...recruiters, validateBody(jobInput), createJob)
router.patch('/:id', ...recruiters, validateBody(jobUpdate), updateJob)
router.delete('/:id', ...recruiters, deleteJob)

export default router
