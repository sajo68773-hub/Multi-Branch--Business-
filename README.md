# Corporate Multi-Branch Business Portal

Full-stack implementation of the enterprise capstone project defined in
`docs/Corporate_Multi-Branch_Business_Portal_SDD.docx`.

- **Backend:** Node.js + Express + Prisma ORM + PostgreSQL, JWT auth (access + refresh),
  RBAC, branch-level data isolation, audit logging, rate limiting.
- **Frontend:** React 18 + Vite + Tailwind CSS, protected routing, role-aware UI.
- **Modules implemented:** Auth, Branches, Users & Roles, HR/Employees + Attendance,
  Inventory + Stock Transfers, Sales/Orders + Invoicing, Reports, Notifications, Audit Logs.

---

## 1. Project Structure

```
├── backend/            Express API (see backend/README below)
│   ├── prisma/          schema.prisma, seed.js
│   ├── src/
│   │   ├── config/       env, db, logger
│   │   ├── middleware/   auth, rbac, validation, error handling, rate limiting
│   │   ├── modules/      auth, branches, users, hr, inventory, sales, reports,
│   │   │                 notifications, audit — each with routes/controller/service
│   │   └── routes/       route aggregator
│   └── tests/            unit/ + integration/
├── frontend/            React + Vite SPA
│   └── src/
│       ├── api/          axios client + per-module API wrappers
│       ├── context/       AuthContext (login/logout/silent refresh)
│       ├── components/    Layout (Sidebar/Topbar/ProtectedRoute) + UI primitives
│       └── pages/         Login, Dashboard, Branches, Users, Employees,
│                           Inventory, Orders, Reports, AuditLogs
├── docs/                 SDD document (copy your finished screenshots/report here)
└── docker-compose.yml    Postgres + Redis + backend + frontend, one command
```

## 2. Quick Start — Open in VS Code

1. Unzip the project and open the folder in VS Code (`File → Open Folder`).
2. Install the recommended VS Code extensions if prompted: ESLint, Prisma, Tailwind CSS IntelliSense.
3. Choose **either** the Docker path (fastest) or the manual path below.

### Option A — Run everything with Docker (recommended)

Requires Docker Desktop.

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

This starts PostgreSQL, Redis, the API (port 4000) and the frontend (port 5173).
Then seed demo data (roles, a company, a branch, and an admin login):

```bash
docker compose exec backend npm run seed
```

Open **http://localhost:5173** and log in with:
```
Email:    admin@acme.test
Password: Admin@12345
```

### Option B — Run manually (two terminals in VS Code)

**Prerequisites:** Node.js 20+, a running PostgreSQL instance.

Terminal 1 — Backend:
```bash
cd backend
cp .env.example .env
# edit .env -> set DATABASE_URL to your local Postgres connection string
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev          # starts on http://localhost:4000
```

Terminal 2 — Frontend:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev           # starts on http://localhost:5173
```

## 3. Running Tests

```bash
cd backend
npm test               # unit tests run standalone; integration tests need
                        # DATABASE_URL pointed at a seeded test database
```

Unit tests (`tests/unit`) cover password hashing and RBAC/branch-scoping logic
with no DB dependency. Integration tests (`tests/integration`) exercise real
API routes with Supertest and require the seed script to have run first.

## 4. Default Roles (seeded)

| Role | Typical Access |
|---|---|
| `HQ_ADMIN` | Full company-wide access: branches, users, reports, audit logs |
| `BRANCH_MANAGER` | Manage their own branch: staff, inventory, sales, reports |
| `CASHIER` | Create sales orders, view inventory |
| `HR_OFFICER` | Manage employee records and attendance |

Create additional users from **Users & Roles** once logged in as `HQ_ADMIN`.

## 5. Key API Endpoints

All under `http://localhost:4000/api/v1`. See
`docs/Corporate_Multi-Branch_Business_Portal_SDD.docx` §7 for the full contract.

```
POST   /auth/login              POST /auth/refresh          POST /auth/logout
GET    /branches                POST /branches
GET    /users                   POST /users
GET    /employees                POST /employees/:id/check-in
GET    /inventory                PUT  /inventory
POST   /inventory/transfer       PATCH /inventory/transfer/:id/approve
POST   /orders                   GET  /orders/:id/invoice
GET    /reports/sales-summary    GET  /reports/low-stock
GET    /audit-logs
```

## 6. Security Notes

- Passwords hashed with bcrypt (12 rounds). Never logged or returned in API responses.
- JWT access tokens are short-lived (15 min) and kept in memory on the frontend
  (not localStorage) to reduce XSS exposure; refresh tokens live in an httpOnly,
  SameSite=strict cookie and are rotated on every use.
- Every branch-scoped route is protected by `enforceBranchScope` middleware —
  non-HQ users cannot read or write another branch's data even if they guess an ID.
- Account lockout after 5 failed logins (15 minutes), configurable via `.env`.
- All sensitive mutations (create/update/delete/login/approve/reject) write to
  the immutable `audit_logs` table.

## 7. Known Limitations (Phase 1)

- Payroll/tax computation is a placeholder, not compliant with any specific country's law.
- Single currency, single language (see SDD §15 for the future-enhancement roadmap).
- Invoices are returned as structured JSON; wire in `pdfkit` (or similar) if a
  downloadable PDF is required for submission.
- No automated CI pipeline file is included — see SDD §11.2 for the recommended
  GitHub Actions steps if you want to add one.

## 8. Next Steps to Finish Your Capstone Submission

1. Run the app, click through every module, and capture the screenshots listed
   in SDD §8.1.
2. Fill in the Testing Report (SDD §10.2) with your own test run results.
3. `git init`, commit in small logical chunks (see SDD §12 branching model),
   and push to GitHub.
4. Optional: add the GitHub Actions workflow described in SDD §11.2 for CI/CD marks.
