# Zovryn

Backend for a finance dashboard. Built with Express, TypeScript, Prisma, and PostgreSQL.

Handles user management, financial transactions (CRUD + filtering), dashboard analytics, and role-based access control.

## Setup

**Prerequisites:** Node.js >= 18, PostgreSQL

```bash
npm install
```

Create a `.env` file (see `.env.example`):

```
DATABASE_URL="postgresql://user:pass@localhost:5432/finance_db"
JWT_SECRET="some-secret"
PORT=5000
```

Then run:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Server runs on `http://localhost:5000`.

## Tech Used

- Express 5 + TypeScript
- Prisma 7 (with `@prisma/adapter-pg`)
- PostgreSQL
- Zod 4 for validation
- JWT for auth
- bcrypt for passwords

## How the Code is Organized

```
src/
├── config/         → Prisma client setup
├── controllers/    → HTTP handlers (auth, transactions, dashboard)
├── middleware/      → Auth, role check, validation, error handler
├── routes/         → Route definitions
├── services/       → Business logic (no HTTP stuff here)
├── validators/     → Zod schemas for request validation
├── utils/          → JWT, hashing, AppError, permissions config
└── types/          → Express type augmentation
```

Follows a simple route → controller → service pattern. Controllers deal with req/res, services deal with data.

## Database Models

**User** — id, name, email, password (hashed), role, isActive, timestamps, deletedAt (soft delete)

**Transaction** — id, amount, type (INCOME/EXPENSE), category, note, date, userId (FK), timestamps, deletedAt

Roles: `ADMIN`, `ANALYST`, `VIEWER`

## API Endpoints

Base: `/api/v1`

### Auth

| Endpoint | Method | Auth | What it does |
|---|---|---|---|
| `/auth/register` | POST | No | Create account |
| `/auth/login` | POST | No | Get JWT token |
| `/auth/users` | GET | ADMIN | List users |
| `/auth/users/:id` | GET | ADMIN | Get one user |
| `/auth/users/:id` | PUT | ADMIN | Update user |
| `/auth/users/:id` | DELETE | ADMIN | Soft delete user |

**Register body:**
```json
{ "name": "Vishwa", "email": "vishwa@test.com", "password": "123456", "role": "ANALYST" }
```

**Login body:**
```json
{ "email": "vishwa@test.com", "password": "123456" }
```

Login returns a JWT token. Use it as `Authorization: Bearer <token>` on protected routes.

### Transactions

All need auth token.

| Endpoint | Method | Who can use | Notes |
|---|---|---|---|
| `/transactions` | POST | ADMIN, ANALYST | Create record |
| `/transactions` | GET | Everyone | List with filters. Viewers/Analysts see own only, Admins see all |
| `/transactions/:id` | GET | Everyone | Same scoping |
| `/transactions/:id` | PUT | ADMIN, ANALYST | Analysts can only edit their own |
| `/transactions/:id` | DELETE | ADMIN | Soft delete |

**Create body:**
```json
{ "amount": 1500, "type": "INCOME", "category": "Freelance", "date": "2026-04-01T00:00:00.000Z", "note": "optional" }
```

**Filters (query params):** `type`, `category`, `startDate`, `endDate`, `page` (default 1), `limit` (default 10, max 100)

### Dashboard

All need auth token. Admins see everything, others see their own data.

| Endpoint | Method | Who can use | Returns |
|---|---|---|---|
| `/dashboard/summary` | GET | Everyone | Total income, expenses, net balance, count |
| `/dashboard/category-breakdown` | GET | ANALYST, ADMIN | Totals grouped by category |
| `/dashboard/trends` | GET | ANALYST, ADMIN | Monthly income vs expense (default last 6 months) |
| `/dashboard/recent` | GET | Everyone | Latest transactions |

## Role Permissions

All permissions are defined in one file: `src/utils/permissions.ts`. Routes just import those constants. To change who can do what, edit that one file.

| | Viewer | Analyst | Admin |
|---|---|---|---|
| Dashboard summary | ✓ | ✓ | ✓ |
| Category breakdown | ✗ | ✓ | ✓ |
| Trends | ✗ | ✓ | ✓ |
| Recent activity | ✓ | ✓ | ✓ |
| List transactions | own | own | all |
| Create transaction | ✗ | ✓ | ✓ |
| Update transaction | ✗ | own | all |
| Delete transaction | ✗ | ✗ | ✓ |
| Manage users | ✗ | ✗ | ✓ |

## Validation

Using Zod 4. Validation middleware runs before controllers and returns 400 with field-level errors:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

What's validated:
- Register: name (2-100 chars), email (valid format), password (6+ chars)
- Login: email, password required
- Transactions: amount (positive), type (INCOME/EXPENSE), category (non-empty), date (ISO format)
- Query params: page/limit coerced to numbers, dates validated

## Error Handling

There's a custom `AppError` class and a global error handler middleware that catches everything:

- Business errors (bad input, not found, etc.) → proper status codes
- Prisma unique constraint violation → 409
- Prisma record not found → 404
- Unexpected errors → 500

All responses follow `{ success: bool, message: string }` shape.

## Some Decisions I Made

**Soft delete** — Transactions and users aren't actually deleted, they get a `deletedAt` timestamp. Makes more sense for financial data where you want an audit trail.

**Centralized permissions** — Instead of hardcoding roles in every route file, all role-action mappings are in `utils/permissions.ts`. Makes it easy to see and change who has access to what.

**Ownership scoping in services** — The service layer handles "can this user see/edit this record" checks. Felt cleaner than adding more middleware.

**Float for amounts** — Used Prisma's Float type. A production system would want Decimal for precision, but this keeps things simple.

**No refresh tokens** — Just access tokens with 24h expiry. Simpler to implement. A real app would need refresh token rotation.

**Role on registration** — Anyone can pick their role during signup (for demo/testing). In production you'd restrict this to admin-only.

## Testing with Postman

There's a ready-made Postman collection in the repo: `Zovryn.postman_collection.json`

**To use it:**
1. Open Postman → Import → select the file
2. Run requests in order (they're numbered 1–47)
3. Tokens auto-save — when you hit the login requests, the JWT gets stored in collection variables and all subsequent requests use it automatically

**What's covered (47 requests):**

| # | What | Expected |
|---|------|----------|
| 1–3 | Register Admin, Analyst, Viewer | 201 created |
| 4 | Register with empty body | 400 validation errors |
| 5 | Register duplicate email | 409 conflict |
| 6–8 | Login all 3 roles | 200 + JWT token (auto-saved) |
| 9 | Login wrong password | 401 |
| 10–12 | Admin: list, get, update users | 200 |
| 13–14 | Analyst/no-token tries user mgmt | 403 / 401 |
| 15–18 | Admin creates 4 transactions | 201 |
| 19 | Analyst creates transaction | 201 |
| 20 | Viewer tries to create | 403 |
| 21–23 | Bad input: negative amount, invalid type, bad date | 400 each |
| 24–28 | List: all, filter by type/category/date, pagination | 200 with data |
| 29 | Viewer lists (sees own only, empty) | 200, empty array |
| 30 | Get single transaction | 200 |
| 31 | Update transaction | 200 |
| 32 | Analyst tries to delete | 403 |
| 33 | Admin soft-deletes transaction | 200 |
| 34 | Get deleted transaction | 404 |
| 35–37 | Dashboard summary: admin, viewer, with date filter | 200 |
| 38–39 | Category breakdown: admin (pass), viewer (403) | 200 / 403 |
| 40–42 | Trends: admin, analyst 3-month, viewer (403) | 200 / 403 |
| 43–44 | Recent activity: default, limit=3 | 200 |
| 45 | Dashboard with no token | 401 |
| 46 | Health check | 200 |
| 47 | Unknown route | 404 |

## Scripts

```bash
npm run dev              # dev server with hot reload
npx prisma generate      # regenerate client after schema changes
npx prisma migrate dev   # run migrations
npx tsc --noEmit         # type check
```
