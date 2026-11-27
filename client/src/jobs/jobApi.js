import { apiRequest } from '../auth/api.js'

const queryString = (filters = {}) => {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value && value !== 'Any type' && value !== 'Any experience') query.set(key, value)
  }
  return query.toString()
}

export async function getJobs(filters = {}) {
  const query = queryString(filters)
  const response = await apiRequest(`/jobs${query ? `?${query}` : ''}`)
  return response.jobs.map(formatJob)
}

export async function getJob(id) {
  const response = await apiRequest(`/jobs/${encodeURIComponent(id)}`)
  return formatJob(response.job)
}

export async function getMyJobs() {
  const response = await apiRequest('/jobs/mine')
  return response.jobs.map(formatJob)
}

export async function createJob(details) {
  const response = await apiRequest('/jobs', { method: 'POST', body: details })
  return formatJob(response.job)
}

export async function updateJob(id, details) {
  const response = await apiRequest(`/jobs/${encodeURIComponent(id)}`, { method: 'PATCH', body: details })
  return formatJob(response.job)
}

export async function deleteJob(id) {
  return apiRequest(`/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function formatJob(job) {
  const createdAt = job.createdAt ? new Date(job.createdAt) : null
  const ageDays = createdAt && !Number.isNaN(createdAt.valueOf())
    ? Math.max(0, Math.floor((Date.now() - createdAt.valueOf()) / 86_400_000))
    : 0
  const company = job.company || 'Company'
  const palette = ['green', 'blue', 'violet', 'orange', 'cream', 'dark']
  const tone = palette[(company.charCodeAt(0) || 0) % palette.length]
  const salary = job.salaryRange || job.salary || 'Salary not disclosed'

  return {
    ...job,
    id: job._id || job.id,
    status: job.status || 'open',
    place: job.location,
    level: job.experienceLevel || job.level || 'Mid-level',
    category: job.category || 'Opportunity',
    salary,
    posted: ageDays === 0 ? 'Today' : ageDays === 1 ? '1 day ago' : `${ageDays} days ago`,
    logo: company.trim().charAt(0).toUpperCase(),
    tone,
    description: job.description || '',
    responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities : [],
    requirements: Array.isArray(job.requirements) ? job.requirements : [],
  }
}


