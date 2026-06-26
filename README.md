# Student Mini Project Management Portal

A full-stack project tracking and task collaboration workspace built with **React, Vite, Tailwind CSS v4, Node.js, Express.js, and MongoDB**.

This portal operates with **automatic in-memory database fallback**. If no MongoDB connection is configured, the backend starts immediately with a secure in-memory database, seeding default projects, tasks, and credentials.

---

## Technical Stack & Architecture

- **Frontend:** React (Vite SPA), Tailwind CSS v4, Lucide Icons, Axios.
- **Backend:** Node.js, Express.js, JWT (JSON Web Tokens) Sessioning, Native PBKDF2 Password Hashing.
- **Database:** MongoDB (via Mongoose ORM) with a custom built-in **In-Memory database adapter** for out-of-the-box operation.

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/             # Database & Schema configurations
│   │   ├── controllers/        # Express REST Controllers (Auth, Projects, Tasks)
│   │   ├── middleware/         # Security guards, central errors, input validators
│   │   ├── routes/             # API routing mappings
│   │   ├── storage/            # In-memory document storage engine
│   │   ├── utils/              # Password hashing & JWT helpers
│   │   └── server.js           # Server startup & CORS config
│   ├── .env.example
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Shared visual components (Stats, Grid, Modals, Kanban)
│   │   ├── context/            # AuthContext, ThemeContext, ToastContext
│   │   ├── services/           # Axios API configuration & endpoints
│   │   ├── index.css           # Tailwind v4 directives & custom scrollbars
│   │   ├── App.jsx             # State router & overall layouts
│   │   └── main.jsx            # DOM mounting & Provider wrapper
│   ├── vite.config.js          # Tailwind Vite plugin
│   └── package.json
│
└── README.md
```

---

## Setup & Running Instructions

### 1. Prerequisite
Ensure you have **Node.js** (v18 or higher) installed on your system.

### 2. Startup the Backend API
1. Navigate to the `backend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
   *The console will log:*
   `⚠️ [DATABASE] MONGODB_URI environment variable is not defined.`
   `⚠️ [DATABASE] Falling back to high-fidelity In-Memory Storage mode.`
   `🔥 Server listening on port: 5000`

### 3. Startup the Frontend Dashboard
1. Navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React app:
   ```bash
   npm run dev
   ```
4. Click the logged URL (usually `http://localhost:5173`) to launch the portal.

---

## Dynamic Authentication Seed Accounts

The system comes pre-seeded with two sets of roles (password is `password123` for both):
1. **Mentor Role:**
   - Email: `ramesh@portal.edu`
   - Access: Can create projects, edit details, delete projects, manage all task columns, and add tasks.
2. **Student Role:**
   - Email: `aarav@portal.edu`
   - Access: Assigned to specific projects. Can join, search, view dashboard, manage Kanban task cards (within assigned projects), but cannot create or delete projects.
