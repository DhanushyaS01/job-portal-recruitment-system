# Job Portal API

Express and MongoDB Atlas API for the NexusHire job portal. It includes registration, login, JWT authentication, role guards, health reporting, and recruiter job management and job application tracking routes.

## Install and configure (PowerShell)

```powershell
cd server
npm.cmd install
```

The server reads `MONGODB_URI` and `JWT_SECRET` from `server/.env`. Do not commit `.env` or share its contents. Keep the MongoDB URI you already configured. A random 64-byte JWT secret was added to this working copy only if the variable was missing. On a fresh setup, generate a secret with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Put that output in `.env` as `JWT_SECRET=...`. `CLIENT_ORIGIN` defaults to Vite's `http://localhost:5173`.

## Start

From `server`:

```powershell
npm.cmd run dev
```

For a normal start, use `npm.cmd start`. The API listens on port 5000 by default. Verify `http://localhost:5000/` and `http://localhost:5000/api/health`; health reports the live Mongoose connection state.

## Authentication API

- `POST /api/auth/register` — body: `{ "name", "email", "password", "phone", "role" }`; role must be `jobSeeker` or `recruiter`. Passwords require at least eight characters, a letter, and a number. A successful registration returns a JWT and a password-free user object.
- `POST /api/auth/login` — body: `{ "email", "password" }`; returns a JWT and a password-free user object.
- `GET /api/auth/me` — requires `Authorization: Bearer <token>` and returns the current account.
- `POST /api/users` remains a registration alias. `GET /api/users` is admin-only.

Admin is deliberately not a public registration option. Assign the `admin` role only through a trusted database administration process. JWTs expire after one day. Job posting requires a recruiter or admin token; application routes require authentication and job seeker authorization for submissions.

The current jobs and applications controllers remain `501 Not Implemented` placeholders; authentication protects those routes without adding the portal's business workflows.

## Manual auth checks (PowerShell)

Register an account using test values and a unique email. This creates a real test user in Atlas; remove it from the database after testing if desired.

```powershell
$email = "auth-check-$([guid]::NewGuid().ToString('N'))@example.com"
$body = @{ name = 'Test User'; email = $email; password = 'ExamplePass123!'; phone = '+1 555 010 1234'; role = 'jobSeeker' } | ConvertTo-Json
$account = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/register -ContentType 'application/json' -Body $body
$account.user
```

Try the same registration body again to verify the duplicate email returns HTTP 409. Try `/api/auth/login` with the correct password for HTTP 200 and a wrong password for HTTP 401. Use the returned token for a protected request:

```powershell
$headers = @{ Authorization = "Bearer $($account.token)" }
Invoke-RestMethod -Uri http://localhost:5000/api/auth/me -Headers $headers
```

Call `/api/auth/me` without a token to verify HTTP 401. Try a short password during registration to verify HTTP 400. Then check `/api/health` and `GET /api/jobs` to confirm the existing public routes remain available. `npm.cmd run check` checks backend JavaScript syntax.

## Source map

- `src/server.js`: loads dotenv, connects MongoDB before listening, and closes the database on shutdown.
- `src/app.js`: configures middleware and mounts API routes.
- `src/auth/validation.js`: auth field rules and JWT secret validation.
- `src/config/db.js`: Mongoose connection and status helpers.
- `src/controllers/authController.js`: registration, login, and current-user responses.
- `src/middleware/auth.js`: JWT verification and role authorization.
- `src/middleware/asyncHandler.js`: forwards async route errors to Express.
- `src/middleware/validateRequest.js`: input type, length, enum, pattern, and trimming checks.
- `src/models/User.js`: timestamps, unique email, role, phone, and bcrypt password hashing.
- `src/routes/authRoutes.js`: registration, login, and current-user routes.
- `src/routes/userRoutes.js`: protected user routes and registration alias.
- `src/routes/jobRoutes.js`, `src/routes/applicationRoutes.js`: existing routes with access controls.
- `src/middleware/ApiError.js`, `src/middleware/errorHandler.js`: centralized API errors.
- `src/models/Job.js`, `src/models/Application.js` and their controllers: Mongoose schemas for users, jobs, and applications.
- `.env.example`: variable names and safe placeholders, no credentials.


Continue the checks in the same PowerShell window. These requests return the status codes needed to verify duplicate registration (`409`), an invalid password (`400`), bad login (`401`), and authentication (`401` without a token, successful `GET /me` with one):

```powershell
$duplicateStatus = try {
  Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/register -ContentType 'application/json' -Body $body | Out-Null
  200
} catch { [int]$_.Exception.Response.StatusCode }
$duplicateStatus # expect 409

$badPassword = @{ name = 'Test User'; email = "bad-pass-$([guid]::NewGuid().ToString('N'))@example.com"; password = 'short7'; phone = '+1 555 010 1234'; role = 'jobSeeker' } | ConvertTo-Json
$badPasswordStatus = try {
  Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/register -ContentType 'application/json' -Body $badPassword | Out-Null
  200
} catch { [int]$_.Exception.Response.StatusCode }
$badPasswordStatus # expect 400

$loginBody = @{ email = $email; password = 'ExamplePass123!' } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body $loginBody
$wrongLogin = @{ email = $email; password = 'WrongPass123!' } | ConvertTo-Json
$wrongLoginStatus = try {
  Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login -ContentType 'application/json' -Body $wrongLogin | Out-Null
  200
} catch { [int]$_.Exception.Response.StatusCode }
$wrongLoginStatus # expect 401

$noTokenStatus = try {
  Invoke-RestMethod -Uri http://localhost:5000/api/auth/me | Out-Null
  200
} catch { [int]$_.Exception.Response.StatusCode }
$noTokenStatus # expect 401
Invoke-RestMethod -Uri http://localhost:5000/api/auth/me -Headers @{ Authorization = "Bearer $($login.token)" }
```

The test registration remains in Atlas until removed. No password or token needs to be printed; avoid displaying `$account.token` or `$login.token` in the terminal.

## Job management API

- `GET /api/jobs?search=designer&location=Remote&type=Full-time&experienceLevel=Senior` lists open jobs and filters the title/company search, location, employment type, and experience level. Filters are optional; `limit` is capped at 100.
- `GET /api/jobs/:id` returns a public open job with its full description, requirements, responsibilities, and recruiter information.
- `GET /api/jobs/mine` requires a recruiter/admin JWT and returns that recruiter’s postings (or all postings for an admin).
- `POST /api/jobs` requires a recruiter/admin JWT and creates an open posting. The recruiter owner is taken from the verified token, never from the request body.
- `PATCH /api/jobs/:id` and `DELETE /api/jobs/:id` require a recruiter/admin JWT and verify ownership. Admins can manage any posting.

New job bodies use `title`, `company`, `location`, `type`, `experienceLevel`, `category`, `description`, optional `salaryRange`, and optional newline-separated `responsibilities` and `requirements`. Experience must be `Entry-level`, `Mid-level`, or `Senior`; the employment type must be one of the supported types shown in the recruiter form.

## Manual job checks (PowerShell)

Create a temporary recruiter account and keep its token in a variable. This account is stored in Atlas; remove the test account from Atlas after you finish if desired. The commands create and delete a real test posting:

```powershell
$recruiterEmail = "job-check-$([guid]::NewGuid().ToString('N'))@example.com"
$recruiterBody = @{ name = 'Job API Test Recruiter'; email = $recruiterEmail; password = 'ExamplePass123!'; phone = '+1 555 010 1234'; role = 'recruiter' } | ConvertTo-Json
$recruiterAccount = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/register -ContentType 'application/json' -Body $recruiterBody
$headers = @{ Authorization = "Bearer $($recruiterAccount.token)" }
```

```powershell
$jobBody = @{
  title = 'API Test Designer'
  company = 'Northstar Test Studio'
  location = 'Remote'
  type = 'Full-time'
  experienceLevel = 'Mid-level'
  category = 'Design'
  salaryRange = '$100k-$120k'
  description = 'A test role for verifying the job management API end to end.'
  responsibilities = "Design user experiences`nCollaborate with engineering"
  requirements = "Portfolio required`nThree years of experience"
} | ConvertTo-Json
$posted = Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/jobs -Headers $headers -ContentType 'application/json' -Body $jobBody
$jobId = $posted.job._id
Invoke-RestMethod -Uri http://localhost:5000/api/jobs/mine -Headers $headers
Invoke-RestMethod -Uri "http://localhost:5000/api/jobs/$jobId"
Invoke-RestMethod -Uri 'http://localhost:5000/api/jobs?search=API%20Test&location=Remote&type=Full-time&experienceLevel=Mid-level'

$edit = @{ description = 'Updated test role details with a longer description.' } | ConvertTo-Json
Invoke-RestMethod -Method Patch -Uri "http://localhost:5000/api/jobs/$jobId" -Headers $headers -ContentType 'application/json' -Body $edit
Invoke-RestMethod -Method Delete -Uri "http://localhost:5000/api/jobs/$jobId" -Headers $headers
```

A job seeker or a recruiter who does not own a posting should receive HTTP 403 when trying to edit or delete it. Requests to create/edit/delete without a bearer token should return HTTP 401. Run these checks against your connected Atlas instance; the job is stored there until the final delete command succeeds.

