# 🏋️ Gym Management API

A scalable and production-ready REST API for managing gym operations, including members, membership plans, trainers, classes, attendance tracking, and member subscriptions.

Built with **Node.js**, **Express.js**, **PostgreSQL**, and **Drizzle ORM** following a modular MVC architecture.

---

## 🚀 Features

### 👥 Member Management

* Create, update, delete, and retrieve members
* Search members by name/email
* Pagination support
* Member profile management

### 💳 Membership Plans

* Create and manage membership plans
* Define pricing and duration
* Assign plans to members

### 📋 Member Memberships

* Track member subscriptions
* Assign plans to members
* Update membership status
* View active membership history

### 🏋️ Trainer Management

* Create and manage trainers
* Assign classes to trainers
* View trainer schedules

### 📅 Class Management

* Create gym classes
* Assign trainers
* Track class information
* Filter classes by trainer

### ⏱ Attendance Tracking

* Member check-in
* Member check-out
* Attendance history
* Attendance reports

### 🔒 Production Features

* Centralized error handling
* Request validation
* Structured logging
* Async error wrapper
* PostgreSQL constraints
* Pagination support
* Search support
* RESTful API design

---

## 🏗 Tech Stack

| Technology  | Purpose               |
| ----------- | --------------------- |
| Node.js     | Runtime               |
| Express.js  | REST API Framework    |
| PostgreSQL  | Database              |
| Drizzle ORM | Database ORM          |
| Docker      | PostgreSQL Container  |
| Morgan      | Request Logging       |
| dotenv      | Environment Variables |

---

## 📂 Project Structure

```txt
GYM MANAGEMENT
│
├── .env
├── docker-compose.yml
├── package.json
├── drizzle.config.js
├── index.js
│
├── db/
│   └── index.js
│
├── models/
│   ├── index.js
│   ├── member.model.js
│   ├── membershipPlan.model.js
│   ├── memberMembership.model.js
│   ├── trainer.model.js
│   ├── class.model.js
│   └── attendance.model.js
│
├── routes/
│   ├── member.routes.js
│   ├── membershipPlan.routes.js
│   ├── trainer.routes.js
│   ├── class.routes.js
│   ├── attendance.routes.js
│   └── memberMembership.routes.js
│
├── controllers/
│   ├── member.controller.js
│   ├── membershipPlan.controller.js
│   ├── trainer.controller.js
│   ├── class.controller.js
│   ├── attendance.controller.js
│   └── memberMembership.controller.js
│
├── utils/
│   ├── asyncHandler.js
│   ├── validation.js
│   └── logger.js
│
└── drizzle/
    ├── migrations
    └── meta
```

---

## 🔄 How the Code Works (Step-by-Step Flow)

### Request Lifecycle

```
Client Request
      │
      ▼
  index.js (Entry Point)
      │
      ├── helmet()          → Security headers
      ├── cors()             → Cross-origin support
      ├── morgan()           → HTTP request logging
      ├── express.json()     → Parse JSON body
      │
      ▼
  Routes (routes/*.routes.js)
      │
      ├── Match URL pattern (e.g., /members/:id)
      ├── Call appropriate controller function
      │
      ▼
  Controllers (controllers/*.controller.js)
      │
      ├── Validate input    → utils/validation.js
      ├── Sanitize strings  → utils/validation.js (sanitizeBody)
      ├── Query database    → db/index.js + Drizzle ORM
      │
      ▼
  Models (models/*.model.js)
      │
      ├── Define table schema (columns, types, constraints)
      ├── Define relationships (foreign keys, cascade deletes)
      │
      ▼
  PostgreSQL Database
      │
      ▼
  Response back to Client
```

### How Each Layer Connects

**1. Entry Point (`index.js`)**
- Loads environment variables via `dotenv`
- Sets up Express with global middleware: `helmet` (security), `cors`, `morgan` (logging), `express.json()`
- Mounts all route files under their base paths
- Defines global error handler for all uncaught errors
- Handles graceful shutdown (SIGTERM/SIGINT) — drains database pool

**2. Routes (`routes/*.routes.js`)**
- Each resource has its own router file
- Maps HTTP methods + paths to controller functions
- Example: `member.routes.js` — `GET /members` → `controller.getAllMembers`

**3. Controllers (`controllers/*.controller.js`)**
- Contains all business logic
- Validates input using `requireFields`, `isValidUUID`, `isValidEmail`
- Sanitizes strings using `sanitizeBody` (trims whitespace)
- Queries the database using Drizzle ORM
- Returns JSON responses with proper HTTP status codes
- Wrapped with `asyncHandler` to catch async errors automatically

**4. Models (`models/*.model.js`)**
- Defines PostgreSQL table schemas using Drizzle ORM
- Specifies column types, constraints (NOT NULL, UNIQUE), defaults
- Defines foreign key relationships with cascade/restrict delete behavior
- Exported via `models/index.js` for centralized access

**5. Database (`db/index.js`)**
- Creates a `pg.Pool` for connection pooling (max 20 connections)
- Initializes Drizzle ORM with the pool
- Exports both `db` (for queries) and `pool` (for health check / shutdown)

**6. Utilities (`utils/`)**
- `asyncHandler.js` — Wraps async route handlers to forward errors to Express error handler
- `validation.js` — Shared validation functions: UUID regex, email regex, pagination parser, string sanitizer, status validator, FK existence checker
- `logger.js` — Structured logging with levels (debug/info/warn/error) controlled by `LOG_LEVEL` env var

---

## 🔄 Database Relationships

```txt
members
   │
   ├──── attendance (onDelete: cascade)
   │
   └──── member_memberships (onDelete: cascade)
                │
                │
                ▼
        membership_plans (onDelete: restrict)

trainers
    │
    ▼
 classes (onDelete: cascade)
```

### Cascade Behavior

| Action | Effect |
|--------|--------|
| Delete member | Automatically deletes their attendance records and memberships |
| Delete trainer | Automatically deletes their classes |
| Delete plan | Blocked if any active membership references it (restrict) |

---

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/Ratnesh899/gym-management-api.git

cd gym-management-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create `.env` in the project root:

```env
DATABASE_URL=postgres://username:password@localhost:5432/gym_management
PORT=8000
```

### 4. Start PostgreSQL

Using Docker (recommended):

```bash
docker compose up -d
```

Or start your local PostgreSQL instance and create a database named `gym_management`.

### 5. Run Migrations

```bash
npx drizzle-kit push
```

This creates all tables with constraints, foreign keys, and relationships.

### 6. Start Server

```bash
npm start
```

Server will run at:

```txt
http://localhost:8000
```

---

## 📌 Complete API Reference

### Health

```http
GET /        → { message, version }
GET /health  → { status, database }
```

---

### Members

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/members?search=&page=&limit=` | List all members with search and pagination | — |
| GET | `/members/:id` | Get single member by UUID | — |
| POST | `/members` | Create a new member | — |
| PUT | `/members/:id` | Update member fields (partial) | — |
| DELETE | `/members/:id` | Delete member (cascades to attendance & memberships) | — |

**POST /members — Request Body:**
```json
{
  "firstName": "Alice",
  "lastName": "Smith",
  "email": "alice@test.com",
  "phone": "9876543210",
  "dateOfBirth": "1999-05-15",
  "gender": "female",
  "address": "New York"
}
```

**Validation:**
- `firstName`, `lastName`, `email` are required
- `email` must match valid email format
- All string fields are trimmed of whitespace
- Duplicate emails return 409

---

### Membership Plans

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/membership-plans?search=&page=&limit=` | List plans (search by name) |
| GET | `/membership-plans/:id` | Get plan by UUID |
| POST | `/membership-plans` | Create a new plan |
| PUT | `/membership-plans/:id` | Update plan fields (partial) |
| DELETE | `/membership-plans/:id` | Delete plan (blocked if assigned to members) |

**POST /membership-plans — Request Body:**
```json
{
  "name": "Monthly Gold",
  "durationDays": 30,
  "price": 49.99,
  "description": "Full access for 30 days"
}
```

**Validation:**
- `name`, `durationDays`, `price` are required
- `durationDays` and `price` must be positive numbers

---

### Trainers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trainers?search=&page=&limit=` | List trainers (search by name/email) |
| GET | `/trainers/:id` | Get trainer by UUID |
| GET | `/trainers/:id/classes` | Get all classes assigned to this trainer |
| POST | `/trainers` | Create a new trainer |
| PUT | `/trainers/:id` | Update trainer fields (partial) |
| DELETE | `/trainers/:id` | Delete trainer (cascades to classes) |

**POST /trainers — Request Body:**
```json
{
  "firstName": "Mike",
  "lastName": "Tyson",
  "email": "mike@gym.com",
  "specialization": "Boxing",
  "salary": 50000
}
```

---

### Classes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/classes?trainerId=&page=&limit=` | List classes (filter by trainer) |
| GET | `/classes/:id` | Get class by UUID |
| POST | `/classes` | Create a new class |
| PUT | `/classes/:id` | Update class fields (partial) |
| DELETE | `/classes/:id` | Delete class |

**POST /classes — Request Body:**
```json
{
  "name": "Boxing 101",
  "trainerId": "uuid-here",
  "schedule": "2026-07-01T10:00:00Z",
  "durationMinutes": 60,
  "capacity": 20
}
```

**Validation:**
- `name`, `trainerId`, `schedule`, `durationMinutes` are required
- Verifies that the `trainerId` actually exists in the database
- `capacity` defaults to 20 if not provided

---

### Attendance

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/attendance/member/:memberId?page=&limit=` | Get member's attendance history |
| POST | `/attendance/check-in` | Check in a member |
| PUT | `/attendance/:id/check-out` | Check out a member |

**POST /attendance/check-in — Request Body:**
```json
{
  "memberId": "uuid-here"
}
```

**Behavior:**
- Verifies member exists in the database before check-in
- Prevents double check-in (same member, same day, no check-out) — returns 409
- Check-out uses SQL `NOW()` for server-side timestamp
- Prevents double check-out — returns 409

---

### Member Memberships (Nested Resource)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/members/:memberId/memberships` | List all memberships for a member |
| POST | `/members/:memberId/memberships` | Assign a plan to a member |
| PUT | `/members/:memberId/memberships/:id` | Update membership status or endDate |

**POST /members/:memberId/memberships — Request Body:**

With auto-calculated endDate (based on plan's `durationDays`):
```json
{
  "planId": "uuid-here"
}
```

With custom endDate:
```json
{
  "planId": "uuid-here",
  "endDate": "2026-08-18T00:00:00Z"
}
```

**PUT /members/:memberId/memberships/:id — Request Body:**

Valid statuses: `active`, `inactive`, `expired`, `cancelled`

```json
{
  "status": "expired"
}
```

**Behavior:**
- Verifies both `memberId` and `planId` exist in the database
- Prevents assigning a plan if member already has an active membership (409)
- If `endDate` is omitted, it is automatically calculated: `current date + plan.durationDays`
- Status is restricted to exactly 4 allowed values

---

## 📊 Query Parameters

### Pagination (all list endpoints)

```
GET /members?page=1&limit=20
```

| Param | Default | Max | Description |
|-------|---------|-----|-------------|
| `page` | 1 | — | Page number (starts at 1) |
| `limit` | 20 | 100 | Items per page |

**Paginated Response Format:**
```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

### Search

| Endpoint | Fields Searched |
|----------|----------------|
| `/members?search=` | firstName, lastName, email, phone |
| `/membership-plans?search=` | name |
| `/trainers?search=` | firstName, lastName, email |

### Filter

| Endpoint | Param | Description |
|----------|-------|-------------|
| `/classes?trainerId=` | UUID | Filter classes by trainer |

---

## 🛡 Error Handling

### Error Response Format

```json
{
  "error": "Human-readable error message"
}
```

### HTTP Status Codes

| Status | Meaning | When It Occurs |
|--------|---------|----------------|
| 200 | Success | GET, PUT, DELETE operations |
| 201 | Created | POST operations |
| 400 | Bad Request | Invalid UUID, missing required fields, invalid email, negative numbers |
| 404 | Not Found | Resource ID doesn't exist |
| 409 | Conflict | Duplicate email, already checked in, active membership exists |
| 500 | Internal Server Error | Unexpected server/database errors |

### PostgreSQL Error Codes Handled

| Code | Meaning | Response |
|------|---------|----------|
| `23503` | Foreign key violation | 400 — Cannot delete: referenced by other records |
| `23505` | Unique violation | 409 — Duplicate value |
| `22P02` | Invalid UUID | 400 — Invalid UUID format |

---

## 🧪 Testing the API (Postman / Thunderclient)

### Complete Workflow — Step by Step

**Step 1 — Health Check**
```
GET http://localhost:8000/health
```

**Step 2 — Create a Membership Plan**
```
POST http://localhost:8000/membership-plans
Body (JSON): { "name": "Monthly", "durationDays": 30, "price": 49.99 }
```
→ Save returned `id` as `PLAN_ID`

**Step 3 — Create a Trainer**
```
POST http://localhost:8000/trainers
Body (JSON): { "firstName": "Mike", "lastName": "Tyson", "email": "mike@gym.com" }
```
→ Save returned `id` as `TRAINER_ID`

**Step 4 — Create a Class**
```
POST http://localhost:8000/classes
Body (JSON): {
  "name": "Boxing",
  "trainerId": "{TRAINER_ID}",
  "schedule": "2026-07-01T10:00:00Z",
  "durationMinutes": 60
}
```

**Step 5 — Create a Member**
```
POST http://localhost:8000/members
Body (JSON): { "firstName": "Alice", "lastName": "Smith", "email": "alice@test.com" }
```
→ Save returned `id` as `MEMBER_ID`

**Step 6 — Assign Plan to Member (auto-calculates endDate)**
```
POST http://localhost:8000/members/{MEMBER_ID}/memberships
Body (JSON): { "planId": "{PLAN_ID}" }
```
→ `endDate` will be 30 days from now

**Step 7 — Check-in the Member**
```
POST http://localhost:8000/attendance/check-in
Body (JSON): { "memberId": "{MEMBER_ID}" }
```
→ Save returned `id` as `ATTENDANCE_ID`

**Step 8 — Check-out**
```
PUT http://localhost:8000/attendance/{ATTENDANCE_ID}/check-out
```

**Step 9 — Update Membership Status**
```
PUT http://localhost:8000/members/{MEMBER_ID}/memberships/{MEMBERSHIP_ID}
Body (JSON): { "status": "expired" }
```

---

## 📦 Dependencies

```json
{
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^17.4.2",
    "drizzle-kit": "^0.31.10",
    "drizzle-orm": "^0.45.2",
    "express": "^5.2.1",
    "helmet": "^8.1.0",
    "morgan": "^1.10.0",
    "pg": "^8.21.0"
  }
}
```

---

## 🎯 Future Enhancements

* JWT Authentication
* Role Based Access Control (Admin / Trainer / Member)
* Payment Integration
* Email Notifications
* Membership Expiry Reminders
* Dashboard Analytics
* React Frontend
* Dockerized Full Stack Deployment
* CI/CD Pipeline
* Swagger API Documentation

---

## 👨‍💻 Author

**Ratnesh Mishra**

B.Tech CSE (AI & ML)

Node.js • Express.js • PostgreSQL • Drizzle ORM

GitHub: [https://github.com/Ratnesh899](https://github.com/Ratnesh899)

---

⭐ If you found this project useful, please give it a star.
