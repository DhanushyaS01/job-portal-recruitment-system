import { Router } from 'express'
import { currentUser, loginUser, registerUser } from '../controllers/authController.js'
import { loginSchema, registerSchema } from '../auth/validation.js'
import { authenticate } from '../middleware/auth.js'
import { validateBody } from '../middleware/validateRequest.js'

const router = Router()

router.post('/register', validateBody(registerSchema), registerUser)
router.post('/login', validateBody(loginSchema), loginUser)
router.get('/me', authenticate, currentUser)

export default router
