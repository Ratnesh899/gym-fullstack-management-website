# 🏋️ Gym Management API

A scalable and production-ready **Gym Management System** with a REST API backend and React frontend. Manage members, memberships, trainers, classes, attendance, payments, invoices, billing, exercises, coupons, notifications, and more — with **AI-powered features** (diet planning, fitness chat, exercise info, progress analysis) and **market analysis** via competitor tracking.

Built with **Node.js**, **Express.js**, **PostgreSQL**, **Drizzle ORM**, and a **React (Vite + Tailwind + DaisyUI)** frontend.

---

## 🚀 Features

### 👥 Authentication & Authorization
- JWT-based authentication (access + refresh tokens)
- User registration, login, logout
- Token refresh with rotation
- Role-based access control (super_admin / admin / trainer)
- Forgot / reset password flow
- Email verification support
- Profile management
- Rate limiting (5 req/min on auth endpoints)

### 👤 Member Management
- Create, update, delete, and retrieve members
- Search members by name, email, phone
- Pagination support
- Member profile management

### 💳 Membership Plans
- Create and manage membership plans
- Define pricing and duration
- Assign plans to members
- Auto-calculate end dates from plan duration

### 📋 Member Memberships
- Track member subscriptions
- Assign plans to members with auto/custom end dates
- Update membership status (active, inactive, expired, cancelled)
- Prevent duplicate active memberships (409 conflict)
- View active membership history

### 🏋️ Trainer Management
- Create, update, delete, and retrieve trainers
- Assign classes to trainers
- View trainer schedules
- Search trainers by name, email, specialization, salary

### 📅 Class Management
- Create, update, delete gym classes
- Assign trainers to classes
- Filter classes by trainer
- Track schedule, duration, capacity

### ⏱ Attendance Tracking
- Member check-in / check-out
- Prevents double check-in (same member, same day, no check-out) — 409
- Prevents double check-out — 409
- Server-side check-out timestamp via SQL NOW()
- Attendance history with pagination

### 💰 Payments & UPI
- Create and manage payments
- UPI payment creation with QR code generation
- UPI transaction ID submission and verification
- Admin verification workflow (verify, mark as paid)
- Payment audit logging (status change tracking)
- Payment status tracking (pending, verified, paid, failed)
- Support for multiple payment methods (cash, card, upi, bank transfer)

### 📄 Invoices
- Auto-generate invoice numbers
- Create, update, delete invoices
- Tax, discount, and total amount calculations
- Mark invoices as paid (admin)
- Due date tracking

### 📊 Billing & Reports
- Billing overview dashboard
- Revenue breakdown by membership plan
- Revenue breakdown by payment method
- Recent transactions
- Due and overdue payment tracking

### 📝 Exercise Library
- Exercise database with muscle groups, categories, difficulty levels
- Equipment tracking
- YouTube / video embed URLs
- Calories burned estimation
- Instructions, common mistakes, safety tips
- Filter by muscle group, category, difficulty, equipment

### 🎟 Coupons & Discounts
- Create and manage discount coupons
- Percentage or fixed amount discounts
- Usage limits (max uses, current uses)
- Minimum amount requirements
- Validity period (valid_from / valid_until)
- Coupon validation endpoint

### 🔔 Notifications
- Create and manage in-app notifications
- Mark individual or all notifications as read
- Channel support (in_app, email, sms)
- Real-time notifications via Socket.io

### 📅 Class Bookings
- Members can book classes
- Cancel bookings
- Prevent duplicate bookings
- Track booking status (confirmed, cancelled)

### 🏢 Multi-Gym Management
- Create and manage multiple gyms (super_admin)
- Gyms have their own settings, payment config, owner
- Gym-scoped resources
- GST, website, logo, address support

### 🛡 Audit Logging
- Track user actions across the system
- Record entity, action, details (JSONB), IP address
- Filterable audit log for super_admin / admin

### 🤖 AI Integration (Groq)
- **AI Diet Planner** — personalized Indian diet plans with daily targets, macros, meal schedules, shopping lists, supplements (with offline fallback)
- **AI Fitness Chat** — conversational AI fitness coach with context history
- **AI Exercise Info** — detailed exercise instructions, form tips, modifications
- **AI Progress Analysis** — analyze weight changes, attendance, and get insights
- Smart fallback diet plan generation when AI is unavailable
- In-memory caching (10 min TTL)
- Rate limited (10 req/min)

### 🏪 Market & Competitor Analysis
- Track competitor gyms with pricing (monthly/quarterly/yearly)
- Google Places API integration for auto-searching nearby gyms
- AI-powered pricing analysis and recommendations
- Market summary with min/max/average pricing
- Filter by city, area, source

### 📡 Real-time (Socket.io)
- JWT-authenticated socket connections
- User-scoped rooms (user:<userId>)
- Admin broadcast room
- Real-time event emission
- Auto-reconnection with token refresh

### 📊 Frontend Dashboard
- Member growth chart
- Attendance chart (daily)
- Membership distribution pie chart
- Revenue charts (monthly, by plan, by method)
- Recent transactions
- Due/overdue payment alerts
- Statistics cards

### 🎨 Frontend UI
- React 19 + Vite 8
- Tailwind CSS 4 + DaisyUI 5
- React Hook Form + Zod validation
- Recharts for charts and graphs
- Framer Motion animations
- Lucide React icons
- React Hot Toast notifications
- Data tables with @tanstack/react-table
- QR code generation (qrcode.react)
- Responsive layout with sidebar + navbar
- Light/dark theme
- Loading skeletons & error states

### 🔒 Production Features
- Centralized error handling with PostgreSQL error codes (23503, 23505, 22P02)
- Request validation and sanitization
- Rate limiting (auth: 5/min, API: 100/min, UPI: 10/min, AI: 10/min)
- CORS + Helmet security headers
- Structured logging with levels (debug/info/warn/error)
- Async error wrapper
- Graceful shutdown (SIGTERM/SIGINT)
- Connection pooling (max 20)
- Pagination + search support
- RESTful API design
- JWT token expiry (7d) + refresh token rotation (30d)

---

## 🏗 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js 5 | REST API Framework |
| PostgreSQL 17 | Database |
| Drizzle ORM | Database ORM |
| Docker | PostgreSQL Container |
| JWT (jsonwebtoken) | Authentication |
| bcryptjs | Password hashing |
| Socket.io | Real-time communication |
| Morgan | Request logging |
| Helmet | Security headers |
| express-rate-limit | Rate limiting |
| Groq API | AI features (diet, chat, exercise, progress) |
| Google Gemini API | AI fallback provider |
| Google Places API | Market competitor search |
| Multer | File upload handling |
| PDFKit | PDF generation |
| ExcelJS | Excel export |
| QRCode | UPI QR code generation |
| dotenv | Environment variables |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| Vite 8 | Build tool |
| Tailwind CSS 4 | Styling |
| DaisyUI 5 | UI components |
| React Router 7 | Routing |
| React Hook Form + Zod | Form validation |
| Recharts | Charts |
| Axios | HTTP client with interceptors |
| Socket.io Client | Real-time |
| Framer Motion | Animations |
| React Hot Toast | Notifications |
| @tanstack/react-table | Data tables |
| qrcode.react / react-qr-code | QR codes |
| date-fns / dayjs | Date formatting |
| Lucide React | Icons |

---

## 📂 Project Structure

```
GYM MANAGEMENT
│
├── .env                          # Environment variables
├── docker-compose.yml            # PostgreSQL service
├── package.json                  # Backend dependencies
├── drizzle.config.js             # Drizzle ORM config
├── index.js                      # Entry point — Express server
│
├── db/
│   └── index.js                  # PostgreSQL pool + Drizzle client
│
├── models/                       # Drizzle ORM table schemas (20 files)
│   ├── index.js                  # Central re-export
│   ├── user.model.js
│   ├── refreshToken.model.js
│   ├── member.model.js
│   ├── membershipPlan.model.js
│   ├── memberMembership.model.js
│   ├── trainer.model.js
│   ├── class.model.js
│   ├── attendance.model.js
│   ├── payment.model.js
│   ├── paymentAuditLog.model.js
│   ├── invoice.model.js
│   ├── gym.model.js
│   ├── paymentSettings.model.js
│   ├── exercise.model.js
│   ├── coupon.model.js
│   ├── notification.model.js
│   ├── classBooking.model.js
│   ├── auditLog.model.js
│   └── competitorGym.model.js
│
├── routes/                       # Express route definitions (19 files)
│   ├── auth.routes.js
│   ├── member.routes.js
│   ├── membershipPlan.routes.js
│   ├── memberMembership.routes.js
│   ├── trainer.routes.js
│   ├── class.routes.js
│   ├── attendance.routes.js
│   ├── payment.routes.js
│   ├── invoice.routes.js
│   ├── billing.routes.js
│   ├── gym.routes.js
│   ├── paymentSettings.routes.js
│   ├── exercise.routes.js
│   ├── coupon.routes.js
│   ├── notification.routes.js
│   ├── classBooking.routes.js
│   ├── auditLog.routes.js
│   ├── ai.routes.js
│   └── market.routes.js
│
├── controllers/                  # Business logic (19 files)
│   ├── auth.controller.js
│   ├── member.controller.js
│   ├── membershipPlan.controller.js
│   ├── memberMembership.controller.js
│   ├── trainer.controller.js
│   ├── class.controller.js
│   ├── attendance.controller.js
│   ├── payment.controller.js
│   ├── invoice.controller.js
│   ├── billing.controller.js
│   ├── gym.controller.js
│   ├── paymentSettings.controller.js
│   ├── exercise.controller.js
│   ├── coupon.controller.js
│   ├── notification.controller.js
│   ├── classBooking.controller.js
│   ├── auditLog.controller.js
│   ├── ai.controller.js
│   └── market.controller.js
│
├── middleware/
│   ├── auth.js                   # JWT authentication + optional auth
│   ├── role.js                   # Role-based authorization
│   └── rateLimiter.js            # Rate limiting (auth, API, UPI)
│
├── services/
│   ├── googlePlacesService.js    # Google Places API integration
│   └── pricingAnalysisService.js # AI-powered pricing analysis
│
├── utils/
│   ├── asyncHandler.js           # Express async error wrapper
│   ├── logger.js                 # Structured console logger
│   ├── validation.js             # Email/UUID/pagination/sanitization
│   ├── groq.js                   # Groq API client
│   ├── gemini.js                 # Google Gemini API client
│   ├── socket.js                 # Socket.io server with JWT auth
│   └── formatDateTime.js         # Date formatting helpers
│
├── seed/
│   └── exercise.seed.js          # Exercise library seed data
│
├── drizzle/                      # Drizzle migration files
│
└── gym-frontend/                 # React frontend
    ├── package.json
    ├── vite.config.js
    │
    └── src/
        ├── main.jsx
        ├── App.jsx               # BrowserRouter > ThemeProvider > AuthProvider > Toaster > Routes
        │
        ├── api/                  # Axios instance + API functions
        │   ├── axios.js          # Interceptors, token refresh, error handling
        │   ├── authApi.js
        │   └── index.js
        │
        ├── context/
        │   ├── AuthContext.jsx    # Auth state (login/register/logout/user)
        │   └── ThemeContext.jsx   # Light/dark theme
        │
        ├── routes/
        │   ├── AppRoutes.jsx     # All route definitions (lazy-loaded)
        │   ├── ProtectedRoute.jsx # Auth guard -> /login
        │   └── PublicRoute.jsx   # Redirect to /dashboard if authenticated
        │
        ├── pages/                # 29 page components
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── ForgotPassword.jsx
        │   ├── ResetPassword.jsx
        │   ├── Dashboard.jsx
        │   ├── Members.jsx
        │   ├── MemberDetails.jsx
        │   ├── Trainers.jsx
        │   ├── MembershipPlans.jsx
        │   ├── Classes.jsx
        │   ├── Attendance.jsx
        │   ├── MemberMemberships.jsx
        │   ├── Payments.jsx
        │   ├── UPIPayment.jsx
        │   ├── AdminPaymentVerification.jsx
        │   ├── Invoices.jsx
        │   ├── Billing.jsx
        │   ├── Reports.jsx
        │   ├── Profile.jsx
        │   ├── Settings.jsx
        │   ├── GymSettings.jsx
        │   ├── Exercises.jsx
        │   ├── Coupons.jsx
        │   ├── Notifications.jsx
        │   ├── AIDietPlanner.jsx
        │   ├── AIFitnessChat.jsx
        │   ├── AIProgressAnalysis.jsx
        │   ├── MarketAnalysis.jsx
        │   └── NotFound.jsx
        │
        ├── components/
        │   ├── layout/           # AppLayout, Sidebar, Navbar, MobileSidebar, Layout
        │   ├── ui/               # Button, Modal, Input, Select, Pagination, Loader, etc.
        │   ├── forms/            # MemberForm, PlanForm, ClassForm, TrainerForm, etc.
        │   ├── tables/           # DataTable
        │   ├── charts/           # RevenueChart, AttendanceChart, MemberGrowthChart, etc.
        │   ├── payments/         # RazorpayCheckout, PaymentSuccessModal, PaymentFailureModal
        │   ├── market/           # LocationSearch, CompetitorTable, AIRecommendationCard, etc.
        │   └── ...
        │
        ├── utils/
        │   ├── token.js          # localStorage token management
        │   ├── errorHandler.js   # API error -> toast
        │   ├── validations.js    # Zod schemas
        │   └── formatCurrency.js
        │
        ├── hooks/                # Custom React hooks
        │
        └── services/
            ├── socket.js         # Socket.io client
            └── aiService.js      # AI API calls
```

---

## 🔄 How the Code Works (Step-by-Step Flow)

### Request Lifecycle

```
Client Request (Frontend React App)
      │
      ▼
  Axios Interceptor
      │
      ├── Attach Bearer token to every request
      ├── On 401 → auto-refresh token (with queue)
      │
      ▼
  index.js (Entry Point)
      │
      ├── helmet()          → Security headers
      ├── cors()             → Cross-origin support (CORS_ORIGIN)
      ├── morgan()           → HTTP request logging
      ├── express.json()     → Parse JSON body
      ├── cookieParser()     → Parse cookies
      │
      ▼
  Routes (routes/*.routes.js)
      │
      ├── Match URL pattern
      ├── Apply middleware: rateLimiter → authenticate → authorize
      ├── Call appropriate controller function
      │
      ▼
  Controllers (controllers/*.controller.js)
      │
      ├── Validate input          → utils/validation.js
      ├── Sanitize strings        → utils/validation.js (sanitizeString)
      ├── Query database          → db/index.js + Drizzle ORM
      ├── AI calls                → utils/groq.js or utils/gemini.js
      ├── External services       → services/googlePlacesService.js
      │
      ▼
  Models (models/*.model.js)
      │
      ├── Define table schema (columns, types, constraints)
      ├── Define relationships (foreign keys, cascade deletes)
      │
      ▼
  PostgreSQL Database (Docker)
      │
      ▼
  Response back to Client
      │
      ▼
  Axios Response Interceptor
      ├── 401 → token refresh queue
      ├── 400/403/404/409 → user-friendly error messages
      └── Network/timeout → graceful fallback
```

### How Each Layer Connects

**1. Entry Point (index.js)**
- Loads environment variables via dotenv
- Validates AI API key presence (GROQ_API_KEY or GEMINI_API_KEY) — exits if missing
- Sets up Express with global middleware: helmet, cors, morgan, express.json(), cookieParser()
- Mounts all 19 route files under their base paths
- Defines 404 catch-all and global error handler
- Handles PostgreSQL-specific errors (23503, 23505, 22P02)
- Handles graceful shutdown (SIGTERM/SIGINT) — drains database pool

**2. Routes (routes/*.routes.js)**
- Each resource has its own router file
- Maps HTTP methods + paths to controller functions
- Applies middleware (rate limiter, JWT authentication, role authorization)
- Example: auth.routes.js — POST /auth/login → authLimiter → controller.login

**3. Controllers (controllers/*.controller.js)**
- Contains all business logic
- Validates input using requireFields, isValidUUID, isValidEmail
- Sanitizes strings using sanitizeString
- Queries the database using Drizzle ORM
- Returns JSON responses with proper HTTP status codes
- Wrapped with asyncHandler to catch async errors automatically
- AI controllers use askGroq() with fallback plans, caching, and error handling

**4. Models (models/*.model.js)**
- Defines PostgreSQL table schemas using Drizzle ORM (pgTable)
- Specifies column types, constraints (NOT NULL, UNIQUE), defaults
- Defines foreign key relationships with cascade/restrict/set-null delete behavior
- Exported via models/index.js for centralized access

**5. Database (db/index.js)**
- Creates a pg.Pool for connection pooling (max 20 connections, 5s timeout)
- Initializes Drizzle ORM with the pool
- Exports both db (for queries) and pool (for health check / shutdown)

**6. Middleware**
- auth.js — JWT verification, extracts user from token, attaches req.user
- role.js — Restricts access by role (super_admin, admin, trainer)
- rateLimiter.js — Rate limiting for auth (5/min), API (100/min), UPI (10/min)

**7. Utilities (utils/)**
- asyncHandler.js — Wraps async route handlers to forward errors to Express error handler
- validation.js — Shared validation functions
- logger.js — Structured logging with levels (debug/info/warn/error)
- groq.js — Groq API client with timeout handling and response cleaning
- gemini.js — Google Gemini API client (alternative AI provider)
- socket.js — Socket.io server initialization with JWT handshake auth

**8. Services (services/)**
- googlePlacesService.js — Searches nearby gyms via Google Places Text Search API
- pricingAnalysisService.js — AI-powered competitor pricing analysis using Groq

---

## 🔄 Database Relationships

```
members
   │
   ├──── attendance (onDelete: cascade)
   │
   ├──── payments (onDelete: cascade)
   │
   └──── member_memberships (onDelete: cascade)
                │
                ▼
        membership_plans (onDelete: restrict)

trainers
    │
    ▼
 classes (onDelete: cascade)

classes
    │
    ▼
 class_bookings (onDelete: cascade)

users
    │
    ├──── refresh_tokens (onDelete: cascade)
    ├──── notifications (onDelete: cascade)
    └──── audit_logs (onDelete: set null)

gyms
    │
    ├──── payment_settings (onDelete: cascade)
    ├──── payments (onDelete: cascade)
    ├──── invoices (onDelete: cascade)
    └──── competitor_gyms (onDelete: cascade)

payments
    │
    └──── payment_audit_logs (onDelete: cascade)
```

### Cascade Behavior
| Action | Effect |
|--------|--------|
| Delete member | Deletes attendance, payments, memberships |
| Delete trainer | Deletes their classes |
| Delete plan | Blocked if any membership references it (restrict) |
| Delete user | Deletes refresh tokens, notifications |
| Delete payment | Deletes payment audit logs |
| Delete gym | Deletes payment settings, payments, invoices, competitor gyms |

---

## ⚙️ Installation & Setup

### 1. Clone Repository
```
git clone https://github.com/Ratnesh899/gym-management-api.git
cd gym-management-api
```

### 2. Install Backend Dependencies
```
npm install
```

### 3. Install Frontend Dependencies
```
cd gym-frontend
npm install
cd ..
```

### 4. Configure Environment Variables
Copy `.env.example` to `.env` and configure:
```
DATABASE_URL=postgres://username:password@localhost:5432/gym-management
JWT_SECRET=your-jwt-secret
REFRESH_TOKEN_SECRET=your-refresh-secret
CORS_ORIGIN=http://localhost:5173
GROQ_API_KEY=your-groq-api-key
```

### 5. Start PostgreSQL
```
docker compose up -d
```

### 6. Run Migrations
```
npx drizzle-kit push
```

### 7. Seed Exercise Library (optional)
```
node seed/exercise.seed.js
```

### 8. Start Backend Server
```
npm start
```
Server runs at: http://localhost:8000

### 9. Start Frontend (separate terminal)
```
cd gym-frontend
npm run dev
```
Frontend runs at: http://localhost:5173

---

## 🌐 Complete API Reference

### Health
```
GET /          → { message, version }
GET /health    → { status, database }
```

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /auth/register | No | Register new user |
| POST | /auth/login | No | Login |
| POST | /auth/refresh | No | Refresh access token |
| POST | /auth/logout | No | Logout (invalidate refresh token) |
| POST | /auth/forgot-password | No | Request password reset |
| POST | /auth/reset-password | No | Reset password with token |
| POST | /auth/verify-email | No | Verify email with token |
| GET | /auth/me | No | Get current user from token |
| PUT | /auth/profile | JWT | Update profile |
| GET | /auth/gyms | No | List available gyms |

### Members
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /members?search=&page=&limit= | JWT | List all members |
| GET | /members/:id | JWT | Get member by ID |
| POST | /members | JWT | Create a new member |
| PUT | /members/:id | JWT | Update member |
| DELETE | /members/:id | JWT | Delete member |

### Membership Plans
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /membership-plans?search=&page=&limit= | JWT | List plans |
| GET | /membership-plans/:id | JWT | Get plan by ID |
| POST | /membership-plans | JWT | Create plan |
| PUT | /membership-plans/:id | JWT | Update plan |
| DELETE | /membership-plans/:id | JWT | Delete plan |

### Member Memberships
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /members/:memberId/memberships | JWT | List memberships |
| POST | /members/:memberId/memberships | JWT | Assign plan to member |
| PUT | /members/:memberId/memberships/:id | JWT | Update membership |

### Trainers
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /trainers?search=&page=&limit= | JWT | List trainers |
| GET | /trainers/:id | JWT | Get trainer by ID |
| GET | /trainers/:id/classes | JWT | Get classes for trainer |
| POST | /trainers | JWT | Create trainer |
| PUT | /trainers/:id | JWT | Update trainer |
| DELETE | /trainers/:id | JWT | Delete trainer |

### Classes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /classes?trainerId=&page=&limit= | JWT | List classes |
| GET | /classes/:id | JWT | Get class by ID |
| POST | /classes | JWT | Create class |
| PUT | /classes/:id | JWT | Update class |
| DELETE | /classes/:id | JWT | Delete class |

### Attendance
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /attendance/member/:memberId?page=&limit= | JWT | Attendance history |
| POST | /attendance/check-in | JWT | Check in a member |
| PUT | /attendance/:id/check-out | JWT | Check out a member |

### Payments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /payments | JWT | List all payments |
| GET | /payments/:id | JWT | Get payment by ID |
| GET | /payments/:id/status | JWT | Get payment status |
| POST | /payments | JWT | Create a payment |
| POST | /payments/upi | JWT | Create UPI payment (with QR) |
| POST | /payments/:id/submit-transaction | JWT | Submit UPI transaction ID |
| PUT | /payments/:id/verify | Admin | Verify UPI payment |
| PUT | /payments/:id/admin-update | Admin | Admin update payment |
| POST | /payments/:id/mark-paid | Admin | Mark payment as paid |
| PUT | /payments/:id | JWT | Update payment |
| DELETE | /payments/:id | JWT | Delete payment |

### Invoices
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /invoices | JWT | List invoices |
| GET | /invoices/:id | JWT | Get invoice by ID |
| POST | /invoices | JWT | Create invoice |
| POST | /invoices/:id/mark-paid | Admin | Mark invoice as paid |
| PUT | /invoices/:id | JWT | Update invoice |
| DELETE | /invoices/:id | JWT | Delete invoice |

### Billing & Reports
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /billing/overview | JWT | Billing overview |
| GET | /billing/revenue-by-plan | JWT | Revenue by plan |
| GET | /billing/revenue-by-method | JWT | Revenue by method |
| GET | /billing/transactions | JWT | Recent transactions |
| GET | /billing/due | JWT | Due payments |
| GET | /billing/overdue | JWT | Overdue invoices |

### Gyms
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /gyms | Super Admin | List all gyms |
| GET | /gyms/:id | JWT | Get gym by ID |
| POST | /gyms | Super Admin | Create gym |
| PUT | /gyms/:id | Super Admin/Admin | Update gym |
| DELETE | /gyms/:id | Super Admin | Delete gym |

### Payment Settings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /payment-settings | JWT | Get payment settings |
| GET | /payment-settings/:gymId | JWT | Get by gym |
| PUT | /payment-settings | Super Admin/Admin | Update settings |
| PUT | /payment-settings/:gymId | Super Admin/Admin | Update for gym |

### Exercises
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /exercises | JWT | List exercises (multi-filter) |
| GET | /exercises/:id | JWT | Get exercise by ID |
| GET | /exercises/muscle-groups | JWT | List muscle groups |
| GET | /exercises/categories | JWT | List categories |
| GET | /exercises/difficulties | JWT | List difficulty levels |
| GET | /exercises/equipment | JWT | List equipment types |
| POST | /exercises | Admin | Create exercise |
| PUT | /exercises/:id | Admin | Update exercise |
| DELETE | /exercises/:id | Admin | Delete exercise |

### Coupons
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /coupons | JWT | List coupons |
| GET | /coupons/:id | JWT | Get coupon by ID |
| POST | /coupons/validate | JWT | Validate a coupon code |
| POST | /coupons | Admin | Create coupon |
| PUT | /coupons/:id | Admin | Update coupon |
| DELETE | /coupons/:id | Admin | Delete coupon |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /notifications | JWT | Get user notifications |
| POST | /notifications | JWT | Create notification |
| PUT | /notifications/read-all | JWT | Mark all as read |
| PUT | /notifications/:id/read | JWT | Mark as read |
| DELETE | /notifications/:id | JWT | Delete notification |

### Class Bookings
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /class-bookings | JWT | List class bookings |
| POST | /class-bookings | JWT | Create booking |
| PUT | /class-bookings/:id/cancel | JWT | Cancel booking |
| DELETE | /class-bookings/:id | JWT | Delete booking |

### Audit Logs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /audit-logs | Super Admin/Admin | List audit logs |

### AI Features (JWT + 10/min rate limit)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /ai/diet-plan | Generate personalized diet plan |
| POST | /ai/chat | AI fitness chat |
| POST | /ai/exercise-info | Exercise instructions |
| POST | /ai/progress-analysis | Progress analysis |

### Market & Competitor Analysis (Admin JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /market/gyms | List competitor gyms |
| GET | /market/gyms/:id | Get competitor by ID |
| POST | /market/gyms | Create competitor |
| PUT | /market/gyms/:id | Update competitor |
| DELETE | /market/gyms/:id | Delete competitor |
| POST | /market/search-places | Search via Google Places |
| POST | /market/analyze-pricing | AI pricing analysis |
| GET | /market/summary | Market pricing summary |

---

## 📊 Query Parameters

### Pagination (all list endpoints)
```
GET /members?page=1&limit=20
```

| Param | Default | Max | Description |
|-------|---------|-----|-------------|
| page | 1 | — | Page number |
| limit | 20 | 100 | Items per page |

**Paginated Response:**
```json
{
  "data": [ ... ],
  "pagination": { "page": 1, "limit": 20, "total": 50, "totalPages": 3 }
}
```

### Search
| Endpoint | Fields |
|----------|--------|
| /members | firstName, lastName, email, phone |
| /membership-plans | name |
| /trainers | firstName, lastName, email |
| /exercises | name, muscleGroup, category, equipment |
| /market/gyms | name, city, area, address |

### Filters
| Endpoint | Param | Description |
|----------|-------|-------------|
| /classes | trainerId | Filter by trainer UUID |
| /exercises | muscleGroup, category, difficulty, equipment | Multi-filter |
| /market/gyms | city, area, source | Filter competitors |

---

## 🛡 Error Handling

### Error Response Format
```json
{ "error": "Human-readable error message" }
```

### HTTP Status Codes
| Status | Meaning | When It Occurs |
|--------|---------|----------------|
| 200 | Success | GET, PUT, DELETE operations |
| 201 | Created | POST operations |
| 400 | Bad Request | Invalid UUID, missing fields, invalid email |
| 401 | Unauthorized | Missing/invalid JWT, bad credentials |
| 403 | Forbidden | Insufficient role permissions |
| 404 | Not Found | Resource ID doesn't exist |
| 409 | Conflict | Duplicate email, already checked in |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server/database errors |
| 502 | Bad Gateway | AI API errors |
| 503 | Service Unavailable | AI not configured, DB disconnected |

### PostgreSQL Error Codes Handled
| Code | Meaning | Response |
|------|---------|----------|
| 23503 | Foreign key violation | 400 |
| 23505 | Unique violation | 409 |
| 22P02 | Invalid UUID | 400 |

---

## 🤖 AI Integration Details

The AI system uses **Groq API** (with optional Google Gemini fallback).

### Diet Planner (/ai/diet-plan)
- Accepts: age, gender, heightCm, weightKg, activityLevel, goal, dietType, mealsPerDay, budget, foodPreferences, healthConditions
- Returns: dailyTargets, macroSplit, meals[], hydration, supplements[], shoppingList[], foodsToEat[], foodsToAvoid[]
- Smart fallback: rules-based diet plan when AI unavailable
- Cached in memory for 10 minutes

### Fitness Chat (/ai/chat)
- Conversational AI fitness coach
- Maintains context via last 6 messages
- Indian food/exercise alternatives
- Concise responses (under 150 words)

### Exercise Info (/ai/exercise-info)
- Detailed information for any exercise
- Returns: muscleGroup, category, difficulty, instructions[], commonMistakes[], safetyTips[], modifications, calorie burn

### Progress Analysis (/ai/progress-analysis)
- Analyzes weight changes, attendance patterns
- Returns: summary, improvements[], concerns[], suggestions[], nextSteps[], motivationMessage

---

## 🛡 Rate Limiting

| Limiter | Window | Max Requests | Applied To |
|---------|--------|-------------|------------|
| authLimiter | 1 min | 5 | Login, register, forgot/reset password |
| apiLimiter | 1 min | 100 | General API endpoints |
| upiLimiter | 1 min | 10 | UPI payment creation |
| aiLimiter | 1 min | 10 | AI endpoints |

---

## 🧪 Testing Workflow

**1. Health Check**
```
GET http://localhost:8000/health
```

**2. Register**
```
POST http://localhost:8000/auth/register
Body: { "firstName": "Admin", "lastName": "User", "email": "admin@gym.com", "password": "password123" }
```

**3. Login**
```
POST http://localhost:8000/auth/login
Body: { "email": "admin@gym.com", "password": "password123" }
→ Save accessToken
```

**4. Create Membership Plan**
```
POST http://localhost:8000/membership-plans
Authorization: Bearer {token}
Body: { "name": "Monthly Gold", "durationDays": 30, "price": 49.99 }
```

**5. Create Trainer**
```
POST http://localhost:8000/trainers
Authorization: Bearer {token}
Body: { "firstName": "Mike", "lastName": "Tyson", "email": "mike@gym.com" }
```

**6. Create Class**
```
POST http://localhost:8000/classes
Authorization: Bearer {token}
Body: { "name": "Boxing", "trainerId": "{TRAINER_ID}", "schedule": "2026-07-01T10:00:00Z", "durationMinutes": 60 }
```

**7. Create Member**
```
POST http://localhost:8000/members
Authorization: Bearer {token}
Body: { "firstName": "Alice", "lastName": "Smith", "email": "alice@test.com" }
```

**8. Assign Plan to Member**
```
POST http://localhost:8000/members/{MEMBER_ID}/memberships
Authorization: Bearer {token}
Body: { "planId": "{PLAN_ID}" }
```

**9. Check-in Member**
```
POST http://localhost:8000/attendance/check-in
Authorization: Bearer {token}
Body: { "memberId": "{MEMBER_ID}" }
```

**10. Create Payment**
```
POST http://localhost:8000/payments
Authorization: Bearer {token}
Body: { "memberId": "{MEMBER_ID}", "amount": 49.99, "paymentMethod": "cash" }
```

**11. Generate AI Diet Plan**
```
POST http://localhost:8000/ai/diet-plan
Authorization: Bearer {token}
Body: { "age": 25, "gender": "male", "heightCm": 175, "weightKg": 80, "goal": "fat_loss", "dietType": "vegetarian" }
```

---

## 📦 Dependencies

### Backend
```json
{
  "@google/genai": "^2.8.0",
  "bcryptjs": "^3.0.3",
  "cookie-parser": "^1.4.7",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2",
  "drizzle-kit": "^0.31.10",
  "drizzle-orm": "^0.45.2",
  "exceljs": "^4.4.0",
  "express": "^5.2.1",
  "express-rate-limit": "^8.5.2",
  "helmet": "^8.2.0",
  "jsonwebtoken": "^9.0.3",
  "morgan": "^1.10.0",
  "multer": "^2.2.0",
  "pdfkit": "^0.19.1",
  "pg": "^8.21.0",
  "qrcode": "^1.5.4",
  "socket.io": "^4.8.3",
  "uuid": "^14.0.0"
}
```

### Frontend
```json
{
  "@hookform/resolvers": "^5.4.0",
  "@tanstack/react-table": "^8.21.3",
  "axios": "^1.18.0",
  "date-fns": "^4.4.0",
  "dayjs": "^1.11.21",
  "daisyui": "^5.5.23",
  "framer-motion": "^12.40.0",
  "lucide-react": "^1.21.0",
  "qrcode.react": "^4.2.0",
  "react-hook-form": "^7.79.0",
  "react-hot-toast": "^2.6.0",
  "react-router-dom": "^7.18.0",
  "recharts": "^3.8.1",
  "socket.io-client": "^4.8.3",
  "tailwindcss": "^4.3.1",
  "zod": "^4.4.3"
}
```

---

## 👨‍💻 Author

**Ratnesh Mishra**

B.Tech CSE (AI & ML)

Node.js • Express.js • PostgreSQL • Drizzle ORM • React

GitHub: https://github.com/Ratnesh899

---

⭐ If you found this project useful, please give it a star.
