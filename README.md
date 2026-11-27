# NexusHire Job Portal

A React/Vite frontend with a Node/Express API and MongoDB Atlas via Mongoose.

## Prerequisites

- Node.js 18 or newer and npm
- A MongoDB Atlas URI saved as `MONGODB_URI` in `server/.env`
- A JWT signing secret saved as `JWT_SECRET` in `server/.env`

Do not share or commit `.env`. This working copy has a random JWT secret in its ignored `.env`; for a fresh setup, generate one using the command in `server/README.md`. The MongoDB URI is your own Atlas connection string.

## Install

In PowerShell:

```powershell
cd server
npm.cmd install
cd ..\client
npm.cmd install
```

## Run locally

Open two PowerShell terminals from the project root.

Terminal 1:

```powershell
cd server
npm.cmd run dev
```

Terminal 2:

```powershell
cd client
npm.cmd run dev
```

Open the Vite URL shown in the client terminal, usually `http://localhost:5173`. The API is at `http://localhost:5000` and the database health check is `http://localhost:5000/api/health`.

Login and registration live at `#/login` and `#/register`. See [server/README.md](server/README.md) for API routes and test steps. Public registration supports Job Seeker and Recruiter roles; Admin must be assigned through trusted database administration.

