import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, Users } from 'lucide-react'
import { Button, PageShell } from '../components/ui.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

function destinationFor(role) {
  if (role === 'recruiter') return '#/recruiter'
  if (role === 'admin') return '#/admin'
  return '#/seeker'
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { register, login } = useAuth()
  const [role, setRole] = useState('jobSeeker')
  const [notice, setNotice] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setNotice(null)
    setFieldErrors({})
    setSubmitting(true)
    const form = new FormData(event.currentTarget)

    try {
      const user = isRegister
        ? await register({
            name: form.get('name'),
            email: form.get('email'),
            password: form.get('password'),
            phone: form.get('phone'),
            role,
          })
        : await login({ email: form.get('email'), password: form.get('password') })
      setNotice({ type: 'success', text: isRegister ? 'Account created. Opening your workspace…' : 'Signed in. Opening your workspace…' })
      window.setTimeout(() => { window.location.hash = destinationFor(user.role) }, 500)
    } catch (error) {
      const nextErrors = Object.fromEntries((error.details || []).map(({ field, message }) => [field, message]))
      setFieldErrors(nextErrors)
      setNotice({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  return <PageShell><div className="auth-layout"><div className="auth-aside"><div className="eyebrow"><span className="live-dot"/> A BETTER WAY TO FIND YOUR FIT</div><h1>Make room for<br/><em>what's next.</em></h1><p>Thoughtful work starts with the right connection. Your next chapter is closer than you think.</p><div className="auth-quote"><span>"</span><p>I found a team that sees the person behind the resume.</p><small>- Morgan, Product Designer</small></div><span className="auth-aside-foot">A good move can change everything.</span></div><div className="auth-card"><div className="auth-card-heading"><span className="auth-icon"><Users size={19}/></span><h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2><p>{isRegister ? 'Start finding work that feels like a fit.' : 'Sign in to pick up where you left off.'}</p></div><form className="auth-form" onSubmit={submit} noValidate>
    {isRegister && <label>Full name<input name="name" autoComplete="name" required minLength="2" maxLength="100" placeholder="Jamie Davis" aria-invalid={Boolean(fieldErrors.name)}/>{fieldErrors.name && <small className="field-error">{fieldErrors.name}</small>}</label>}
    <label>Email address<input name="email" autoComplete="email" required type="email" maxLength="254" placeholder="you@example.com" aria-invalid={Boolean(fieldErrors.email)}/>{fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}</label>
    {isRegister && <label>Phone number<input name="phone" autoComplete="tel" required type="tel" maxLength="24" placeholder="+1 555 123 4567" aria-invalid={Boolean(fieldErrors.phone)}/>{fieldErrors.phone && <small className="field-error">{fieldErrors.phone}</small>}</label>}
    <label>Password<input name="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required type="password" minLength={isRegister ? 8 : 1} maxLength="72" placeholder={isRegister ? 'At least 8 characters, with a letter and number' : 'Your password'} aria-invalid={Boolean(fieldErrors.password)}/>{fieldErrors.password && <small className="field-error">{fieldErrors.password}</small>}</label>
    {isRegister && <fieldset className="role-select"><legend>I’m here to</legend><label className={`role-option ${role === 'jobSeeker' ? 'selected' : ''}`}><input type="radio" name="roleChoice" value="jobSeeker" checked={role === 'jobSeeker'} onChange={() => setRole('jobSeeker')}/><BriefcaseBusiness size={17}/><span><b>Find a job</b><small>I’m looking for my next role</small></span></label><label className={`role-option ${role === 'recruiter' ? 'selected' : ''}`}><input type="radio" name="roleChoice" value="recruiter" checked={role === 'recruiter'} onChange={() => setRole('recruiter')}/><Building2 size={17}/><span><b>Hire great people</b><small>I’m building a team</small></span></label>{fieldErrors.role && <small className="field-error">{fieldErrors.role}</small>}</fieldset>}
    {!isRegister && <div className="auth-options"><span>Private and secure sign in</span><a href="#/forgot">Forgot password?</a></div>}
    {notice && <div className={`auth-notice ${notice.type}`} role="status" aria-live="polite">{notice.type === 'success' && <CheckCircle2 size={16}/>}<span>{notice.text}</span></div>}
    <Button variant="green" className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'} <ArrowRight size={16}/></Button>
    {isRegister && <p className="auth-terms">Password must be at least 8 characters and include a letter and a number.</p>}
  </form><div className="auth-switch">{isRegister ? 'Already have an account?' : 'New to NexusHire?'} <a href={isRegister ? '#/login' : '#/register'}>{isRegister ? 'Log in' : 'Create an account'}</a></div><div className="demo-role-links"><span>Choose an account type:</span><span>Job Seeker</span><span>Recruiter</span></div></div></div></PageShell>
}
