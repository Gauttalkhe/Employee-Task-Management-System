# Employee Task Management System

A full-stack Task Management System built for the Full Stack Developer Assignment. It covers authentication, role-based dashboards, employee management, task management with business rules, notifications, file uploads, and exportable reports.

## Tech Stack

**Backend:** Node.js, Express, TypeScript, Sequelize (MySQL), JWT authentication, bcrypt, multer (file uploads), ExcelJS (report export)

**Frontend:** React, TypeScript, Redux Toolkit, React Router, Tailwind CSS, Axios, Vite

> The assignment brief listed "Angular, React, TypeScript, Redux Toolkit, and React Router." React was chosen as the framework since Redux Toolkit and React Router are React-ecosystem libraries.

The database is MySQL. You'll need a running MySQL server and a database created before starting the backend (see setup below). Sequelize will create/sync all tables automatically on first run.

## Project Structure

```
project/
├── backend/          # Express + TypeScript API
│   ├── src/
│   │   ├── config/       # Database connection
│   │   ├── models/       # Sequelize models (User, Employee, Task, Notification)
│   │   ├── middleware/   # JWT auth, role guard, file upload
│   │   ├── controllers/  # Route handlers / business logic
│   │   ├── routes/       # Express routers
│   │   └── server.ts     # App entry point
│   └── uploads/          # Uploaded task attachments (created at runtime)
└── frontend/         # React + TypeScript SPA
    └── src/
        ├── app/          # Redux store + typed hooks
        ├── features/     # Redux slices (auth, employees, tasks, notifications)
        ├── pages/         # Route-level pages
        ├── components/    # Shared UI (Navbar, ProtectedRoute)
        └── services/      # Axios instance
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A running MySQL server (5.7+ or 8.x)

### 1. Backend Setup

First, create a database in MySQL:

```sql
CREATE DATABASE task_management;
```

Then set up the backend:

```bash
cd backend
npm install
cp .env.example .env      # adjust JWT secret and DB_* values to match your MySQL setup
npm run seed               # creates the tables and a default Admin account
npm run dev                # starts the API on http://localhost:5000
```

Make sure `.env` has the correct `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` for your MySQL instance before running `npm run seed` or `npm run dev`.

Default admin login created by `npm run seed`:
- Email: `admin@taskmanager.com`
- Password: `Admin@123`

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env       # points to http://localhost:5000/api by default
npm run dev                 # starts the app on http://localhost:3000
```

Visit `http://localhost:3000`, log in with the admin account above (or register a new account), and start managing employees and tasks.

### 3. Production Build

```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build   # outputs static files to frontend/dist
```

## Feature Coverage

### Authentication
- Registration with Full Name, Email, Password, Confirm Password, Role (Admin/Employee)
- Email uniqueness and password strength validation (8+ chars, upper, lower, number)
- JWT-based login with a "Remember Me" option (30-day token stored in `localStorage`; otherwise a session token stored in `sessionStorage`)
- Logout clears the stored token/user

### Dashboard
- **Admin:** total employees, total tasks, completed tasks, pending tasks
- **Employee:** my tasks, completed, pending, overdue tasks

### Employee Management (Admin only)
- Add, edit, delete, search, sort, and paginate employees
- Creating an employee also provisions their login account (temporary password shown once, or set your own)
- Deleting an employee removes their login access too

### Task Management
- Create, update, delete, and view tasks with Title, Description, Priority, Status, Start Date, Due Date, Assigned Employee
- Due Date cannot be earlier than Start Date (validated on both frontend and backend)
- Completed tasks cannot be edited (enforced on the backend)
- Employees only see their own tasks; Admins see all tasks

### Notifications
- Created when a task is assigned, when a task is due within 1 day (checked hourly + on server start), and when a task is marked complete
- In-app notification bell with unread badge, mark-as-read, and mark-all-as-read

### File Upload
- Accepts PDF, JPG, PNG attachments up to 5MB per task, stored on the server and downloadable from the task card

### Reports
- Completed Tasks, Pending Tasks, and Employee-wise reports
- Export to Excel (.xlsx) and CSV directly from the Reports page

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login (supports `rememberMe`) |
| GET | `/api/auth/profile` | Get current user profile |
| GET/POST/PUT/DELETE | `/api/employees` | Employee CRUD (Admin only) |
| GET/POST/PUT/DELETE | `/api/tasks` | Task CRUD (role-scoped) |
| GET | `/api/dashboard/admin` | Admin dashboard stats |
| GET | `/api/dashboard/employee` | Employee dashboard stats |
| GET | `/api/reports?type=&format=` | Reports (json/excel/csv) |
| GET/PUT | `/api/notifications` | Notification list / mark read |

## Notes & Assumptions

- Employees are modeled as a linked `User` (for login) + `Employee` (profile) record, since the brief has both a self-registering "Employee" role and an admin-managed "Employee" entity with Name/Email/Department/Designation.
- Email notifications were listed as a bonus feature and were left out to keep the setup dependency-free (no SMTP credentials required to run the project); in-app notifications are fully implemented instead.
- Docker setup and automated unit tests were listed as optional bonus items and are not included in this submission — let me know if you'd like those added.

<!--  Email: admin@taskmanager.com
  Password: Admin@123 -->