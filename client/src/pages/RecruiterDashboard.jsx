import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Button, DashboardLayout } from '../components/ui.jsx'
import { createJob, deleteJob, getMyJobs, updateJob } from '../jobs/jobApi.js'
import { getApplications, updateApplicationStatus } from '../applications.js'

const initialValues = (job) => ({
  title: job?.title || '',
  company: job?.company || '',
  location: job?.location || '',
  type: job?.type || 'Full-time',
  experienceLevel: job?.level || 'Mid-level',
  category: job?.category || '',
  description: job?.description || '',
  salaryRange: job?.salaryRange || '',
  responsibilities: (job?.responsibilities || []).join('\n'),
  requirements: (job?.requirements || []).join('\n'),
})

function JobForm({ job, onCancel, onSave }) {
  const [values, setValues] = useState(() => initialValues(job))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function submit(event) {
    event.preventDefault()
    setErrors({})
    setMessage('')
    setSaving(true)
    try {
      await onSave(values, job?._id || job?.id)
    } catch (error) {
      setMessage(error.message)
      setErrors(Object.fromEntries((error.details || []).map(({ field, message: detail }) => [field, detail])))
    } finally {
      setSaving(false)
    }
  }

  const field = (name, label, props = {}) => <label>{label}<input value={values[name]} onChange={(event) => update(name, event.target.value)} aria-invalid={Boolean(errors[name])} {...props}/>{errors[name] && <small className="field-error">{errors[name]}</small>}</label>
  const multiline = (name, label, props = {}) => <label>{label}<textarea value={values[name]} onChange={(event) => update(name, event.target.value)} aria-invalid={Boolean(errors[name])} {...props}/>{errors[name] && <small className="field-error">{errors[name]}</small>}</label>

  return <form className="post-job-form dash-panel" onSubmit={submit}>
    <div className="panel-heading"><div><h2>{job ? 'Edit job post' : 'New job post'}</h2><p>Share the details candidates need to know.</p></div><button type="button" className="icon-button" onClick={onCancel} aria-label="Close job form"><X size={17}/></button></div>
    {message && <div className="auth-notice error" role="alert">{message}</div>}
    <div className="form-row">{field('title', 'Job title', { required: true, minLength: 2, maxLength: 160, placeholder: 'e.g. Product Designer' })}{field('company', 'Company', { required: true, minLength: 2, maxLength: 160, placeholder: 'Company name' })}</div>
    <div className="form-row">{field('location', 'Location', { required: true, maxLength: 160, placeholder: 'Remote or city' })}<label>Employment type<select value={values.type} onChange={(event) => update('type', event.target.value)}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select>{errors.type && <small className="field-error">{errors.type}</small>}</label></div>
    <div className="form-row"><label>Experience level<select value={values.experienceLevel} onChange={(event) => update('experienceLevel', event.target.value)}><option>Entry-level</option><option>Mid-level</option><option>Senior</option></select>{errors.experienceLevel && <small className="field-error">{errors.experienceLevel}</small>}</label>{field('category', 'Category', { maxLength: 100, placeholder: 'e.g. Design' })}</div>
    {field('salaryRange', 'Salary range (optional)', { maxLength: 100, placeholder: '$100k–$130k' })}
    {multiline('description', 'Full job description', { required: true, minLength: 20, maxLength: 10000, rows: 6, placeholder: 'Describe the role, team, and what success looks like.' })}
    <div className="form-row">{multiline('responsibilities', 'Responsibilities (one per line)', { maxLength: 5000, rows: 4, placeholder: 'What the candidate will do' })}{multiline('requirements', 'Requirements (one per line)', { maxLength: 5000, rows: 4, placeholder: 'What the candidate should bring' })}</div>
    <div className="job-form-actions"><Button variant="green" type="submit" disabled={saving}>{saving ? 'Saving…' : job ? 'Save changes' : 'Publish job'} <ArrowRight size={15}/></Button><button type="button" className="plain-link" onClick={onCancel}>Cancel</button></div>
  </form>
}

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [applicationsError, setApplicationsError] = useState('')
  const [applicationBusy, setApplicationBusy] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formJob, setFormJob] = useState(undefined)
  const [notice, setNotice] = useState(null)
  const [deleting, setDeleting] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    Promise.all([getMyJobs(), getApplications()]).then(([jobRows, applicationRows]) => { if (active) { setJobs(jobRows); setApplications(applicationRows) } }).catch((error) => { if (active) { setLoadError(error.message); setApplicationsError(error.message) } }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refresh])

  async function saveJob(values, id) {
    if (id) await updateJob(id, values)
    else await createJob(values)
    setFormJob(undefined)
    setNotice({ type: 'success', text: id ? 'Job changes saved.' : 'Your job is live.' })
    setRefresh((value) => value + 1)
  }

  async function changeApplicationStatus(application, status) {
    setApplicationBusy(application._id)
    setApplicationsError('')
    try { const updated = await updateApplicationStatus(application._id, status); setApplications((current) => current.map((row) => row._id === updated._id ? updated : row)) }
    catch (error) { setApplicationsError(error.message) } finally { setApplicationBusy('') }
  }

  async function removeJob(job) {
    const id = job._id || job.id
    if (!window.confirm(`Delete “${job.title}” at ${job.company}? This cannot be undone.`)) return
    setDeleting(id)
    setNotice(null)
    try {
      await deleteJob(id)
      setJobs((current) => current.filter((item) => item.id !== id))
      setNotice({ type: 'success', text: 'Job posting deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setDeleting('')
    }
  }

  return <DashboardLayout role="recruiter" active="My jobs" title="Your job postings" subtitle="Publish roles and keep your openings up to date.">
    <div className="recruiter-actions"><div><span className="quick-icon"><BriefcaseBusiness size={17}/></span><span><b>{jobs.length} job{jobs.length === 1 ? '' : 's'} posted</b><small>Your listings are visible to job seekers while open.</small></span></div><Button variant="dark" onClick={() => { setNotice(null); setFormJob(null) }}><Plus size={15}/> Post a job</Button></div>
    {notice && <div className={`inline-success ${notice.type === 'error' ? 'error' : ''}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15}/></button></div>}
    {formJob !== undefined && <JobForm key={formJob?._id || formJob?.id || 'new-job'} job={formJob} onCancel={() => setFormJob(undefined)} onSave={saveJob}/>}
    <section id="my-jobs" className="dash-panel manage-jobs"><div className="panel-heading"><div><h2>Your job posts</h2><p>Edit or remove roles posted by your account.</p></div><button className="plain-link" onClick={() => { setNotice(null); setFormJob(null) }}><Plus size={14}/> Add a role</button></div>
      {loading ? <div className="job-list-state" role="status">Loading your postings…</div> : loadError ? <div className="job-list-state error" role="alert"><p>{loadError}</p><Button variant="green" onClick={() => setRefresh((value) => value + 1)}>Try again</Button></div> : jobs.length === 0 ? <div className="job-list-state"><Building2 size={24}/><h3>No job posts yet</h3><p>Create your first role and it will appear here.</p><button className="plain-link" onClick={() => setFormJob(null)}>Post a job <ArrowRight size={14}/></button></div> : <div className="table-scroll"><table><thead><tr><th>POSITION</th><th>LOCATION</th><th>TYPE / EXPERIENCE</th><th>STATUS</th><th>POSTED</th><th>ACTIONS</th></tr></thead><tbody>{jobs.map((job) => <tr key={job.id}><td><b>{job.title}</b><small>{job.company}</small></td><td><MapPin size={13}/> {job.location}</td><td>{job.type}<small>{job.level}</small></td><td><span className={`status-pill ${job.status === 'open' ? 'status-live' : 'status-review'}`}>{job.status === 'open' ? 'Open' : 'Closed'}</span></td><td>{job.posted}</td><td><div className="job-row-actions"><button className="plain-link" onClick={() => { setNotice(null); setFormJob(job) }} aria-label={`Edit ${job.title}`}><Pencil size={14}/> Edit</button><button className="plain-link delete-link" disabled={deleting === job.id} onClick={() => removeJob(job)} aria-label={`Delete ${job.title}`}><Trash2 size={14}/> {deleting === job.id ? 'Deleting…' : 'Delete'}</button></div></td></tr>)}</tbody></table></div>}
    </section>
    <section id="applicants" className="dash-panel manage-jobs"><div className="panel-heading"><div><h2>Applicants</h2><p>Review applications submitted for your job postings.</p></div></div>
      {applicationsError && <p className="api-message error" role="alert">{applicationsError}</p>}
      {loading ? <p className="api-message" role="status">Loading applicants...</p> : applications.length === 0 ? <div className="job-list-state"><h3>No applications yet</h3><p>Applications for your open jobs will appear here.</p></div> : <div className="table-scroll"><table><thead><tr><th>APPLICANT</th><th>JOB</th><th>APPLIED</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{applications.map((application) => <tr key={application._id}><td><b>{application.applicant?.name || 'Applicant'}</b><small>{application.applicant?.email}</small></td><td>{application.job?.title || 'Job removed'}</td><td>{new Date(application.createdAt).toLocaleDateString()}</td><td>{application.status}</td><td><select aria-label={`Update status for ${application.applicant?.name || 'applicant'}`} value={application.status} disabled={applicationBusy === application._id} onChange={(event) => changeApplicationStatus(application, event.target.value)}><option value="submitted">Submitted</option><option value="reviewing">Reviewing</option><option value="interview">Interview</option><option value="rejected">Rejected</option><option value="hired">Hired</option></select></td></tr>)}</tbody></table></div>}
    </section>
  </DashboardLayout>
}
