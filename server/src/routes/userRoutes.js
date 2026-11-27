import { Router } from 'express'
import { downloadResume, listUsers, updateUserStatus, uploadResume } from '../controllers/usersController.js'
import { currentUser, registerUser } from '../controllers/authController.js'
import { registerSchema } from '../auth/validation.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validateBody } from '../middleware/validateRequest.js'

const router = Router()
router.get('/me', authenticate, currentUser)
router.post('/me/resume', authenticate, authorize('jobSeeker'), uploadResume)
router.get('/me/resume', authenticate, authorize('jobSeeker'), downloadResume)
router.get('/', authenticate, authorize('admin'), listUsers)
router.patch('/:id/status', authenticate, authorize('admin'), validateBody({ status: { required: true, type: 'string', enum: ['active', 'suspended'] } }), updateUserStatus)
// Keep the original user creation path as a registration alias.
router.post('/', validateBody(registerSchema), registerUser)

export default router

