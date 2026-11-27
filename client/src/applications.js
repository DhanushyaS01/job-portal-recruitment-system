import { apiRequest } from './auth/api.js'

export async function getApplications() { return (await apiRequest('/applications')).applications }
export async function submitApplication(jobId) { return (await apiRequest('/applications', { method: 'POST', body: { jobId } })).application }
export async function updateApplicationStatus(id, status) { return (await apiRequest('/applications/' + encodeURIComponent(id) + '/status', { method: 'PATCH', body: { status } })).application }
