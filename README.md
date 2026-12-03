# MeriTrack — MERN Stack Student Achievement Management System

MeriTrack is a full-stack **MERN** (**M**ongoDB, **E**xpress.js, **R**eact, **N**ode.js) web application for tracking, verifying, and analyzing student academic and extracurricular achievements.

## Architecture

- **`client/`**: React 18 (JSX/JS), Vite, Tailwind CSS, shadcn/ui, Recharts, Axios
- **`server/`**: Node.js, Express.js REST API, MongoDB + Mongoose ODM, JWT authentication (`jsonwebtoken`), `bcryptjs` password hashing, file uploads (`/api/upload` -> `/uploads`)

## Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017/meritrack`) or a MongoDB Atlas connection string

## Setup & Running Locally

1. **Configure Backend Environment**
   Copy [server/.env.example](server/.env.example) to `server/.env` and update values as needed:
   ```env
   PORT=5050
   MONGO_URI=mongodb://127.0.0.1:27017/meritrack
   JWT_SECRET=your_jwt_secret_here
   CLIENT_URL=http://localhost:8080,http://localhost:5173
   ```

2. **Install Dependencies**
   ```bash
   npm run install:all
   ```

3. **Start Both Backend & Frontend**
   ```bash
   npm run dev
   ```
   Or run them in separate terminals:
   ```bash
   # Terminal 1 (Express API on http://localhost:5050)
   cd server && npm run dev

   # Terminal 2 (React Vite dev server on http://localhost:8080)
   cd client && npm run dev
   ```

## API Endpoints

- `GET /api/health` — API & MongoDB connection health check
- `POST /api/auth/register` — Register Student, Faculty, or Admin
- `POST /api/auth/login` — Login and receive JWT token
- `GET /api/auth/me` — Fetch authenticated user profile
- `PUT /api/auth/profile` — Update own profile & avatar
- `PUT /api/auth/password` — Change password
- `POST /api/upload` — Upload proof documents or profile pictures
- `GET /api/achievements/my` — Student's own achievements
- `POST /api/achievements` — Submit a new achievement (Student)
- `GET /api/achievements` — List/filter all achievements (Faculty/Admin)
- `PUT /api/achievements/:id/approve` — Approve achievement (Faculty/Admin)
- `PUT /api/achievements/:id/reject` — Reject achievement (Faculty/Admin)
- `DELETE /api/achievements/:id` — Delete achievement (Owner/Admin)
- `GET/POST/PUT/DELETE /api/users` — Admin user management
- `GET /api/analytics/overview` — Aggregated MongoDB analytics
- `GET/POST /api/audit-logs` — Security audit logs
