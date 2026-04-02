# Employee Leave Management System

A RESTful API for managing employee leave requests, built with **AdonisJS v5**, **PostgreSQL**, **Google OAuth**, and **Cloudinary** for file uploads. This system follows **Clean Architecture** principles with clear separation of concerns between domain, application, infrastructure, and interface layers.

## Tech Stack

- **Framework:** AdonisJS v5 with TypeScript
- **Database:** PostgreSQL with Lucid ORM
- **Authentication:** OAT tokens (opaque access tokens) + Google OAuth via Ally
- **File Uploads:** Cloudinary
- **Architecture:** Clean Architecture (Domain → Application → Infrastructure → Interface)
- **Testing:** Japa test runner

## Prerequisites

- **Node.js** >= 16 (recommended: 18 LTS)
- **PostgreSQL** >= 12
- **Cloudinary** account (free tier available at https://cloudinary.com)
- **Google OAuth credentials** (optional, for third-party login)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd seal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in all required values:

```env
APP_KEY=bcejBBaBQ7cGWMjiHI3XTbmh_AChNP3Hzi7De0bN5p8

DB_CONNECTION=pg
PG_HOST=127.0.0.1
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_password
PG_DB_NAME=seal_db

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

### 4. Generate Application Key

If the `APP_KEY` is not already set in `.env`:

```bash
node ace generate:key
```

### 5. Create Database

Ensure PostgreSQL is running, then create the database:

```bash
createdb seal_db
```

### 6. Run Migrations

```bash
node ace migration:run
```

This creates the `users` and `leave_requests` tables.

### 7. Seed Admin User

```bash
node ace db:seed
```

This creates an admin user with credentials from `.env` (default: `admin@example.com` / `Admin1234!`).

### 8. Start Development Server

```bash
npm run dev
```

or

```bash
node ace serve --watch
```

The server starts at `http://localhost:3333`.

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3333` | Server port |
| `HOST` | No | `0.0.0.0` | Server host binding |
| `NODE_ENV` | No | `development` | Environment (development/production/test) |
| `APP_KEY` | Yes | — | Application encryption key (generate with `node ace generate:key`) |
| `APP_NAME` | No | `seal` | Application name |
| `DRIVE_DISK` | No | `local` | File storage driver |
| `DB_CONNECTION` | Yes | `pg` | Database type (PostgreSQL only) |
| `PG_HOST` | Yes | `127.0.0.1` | PostgreSQL host |
| `PG_PORT` | Yes | `5432` | PostgreSQL port |
| `PG_USER` | Yes | `postgres` | PostgreSQL username |
| `PG_PASSWORD` | No | — | PostgreSQL password |
| `PG_DB_NAME` | Yes | `seal_db` | PostgreSQL database name |
| `GOOGLE_CLIENT_ID` | No | — | Google OAuth client ID (leave blank to disable) |
| `GOOGLE_CLIENT_SECRET` | No | — | Google OAuth client secret |
| `GOOGLE_CALLBACK_URL` | No | — | Google OAuth callback URL |
| `CLOUDINARY_CLOUD_NAME` | Yes | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | — | Cloudinary API secret |
| `ADMIN_EMAIL` | No | `admin@example.com` | Admin seeder email |
| `ADMIN_PASSWORD` | No | `Admin1234!` | Admin seeder password |
| `ADMIN_NAME` | No | `System Admin` | Admin seeder display name |

## API Endpoints

### Authentication Routes (Public)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register a new employee account |
| POST | `/api/auth/login` | Login with email + password, returns token |
| GET | `/api/auth/google` | Redirect to Google OAuth consent screen |
| GET | `/api/auth/google/callback` | Google OAuth callback handler |

**Request Examples:**

```bash
# Register
curl -X POST http://localhost:3333/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!"
  }'

# Login
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123!"
  }'
```

### Employee Leave Routes (Protected - Role: Employee)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/leaves` | List own leave requests (with pagination & filters) |
| POST | `/api/leaves` | Submit a new leave request with optional attachment |
| GET | `/api/leaves/:id` | Get details of a specific leave request |

**Request Examples:**

```bash
# List own leave requests
curl -X GET http://localhost:3333/api/leaves \
  -H "Authorization: Bearer <token>"

# Submit leave request
curl -X POST http://localhost:3333/api/leaves \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "start_date": "2026-05-01",
    "end_date": "2026-05-05",
    "reason": "Personal leave"
  }'

# Get leave request details
curl -X GET http://localhost:3333/api/leaves/uuid-here \
  -H "Authorization: Bearer <token>"
```

### Admin Leave Management Routes (Protected - Role: Admin)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/leaves` | List all leave requests (with filters: status, user_id) |
| GET | `/api/admin/leaves/:id` | Get any leave request by ID |
| PATCH | `/api/admin/leaves/:id` | Approve or reject a leave request |

**Request Examples:**

```bash
# List all leave requests
curl -X GET "http://localhost:3333/api/admin/leaves?status=pending" \
  -H "Authorization: Bearer <token>"

# Approve a leave request
curl -X PATCH http://localhost:3333/api/admin/leaves/uuid-here \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "approved" }'

# Reject a leave request
curl -X PATCH http://localhost:3333/api/admin/leaves/uuid-here \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "rejected" }'
```

## Authentication Details

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### Obtaining a Token

#### Conventional Login (Email + Password)

```bash
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "Password123!"
}

Response:
{
  "token": "eyJ0eXAi...",
  "type": "bearer",
  "user": {
    "id": "uuid",
    "name": "User Name",
    "email": "user@example.com",
    "role": "employee"
  }
}
```

#### Google OAuth

1. Redirect user to `/api/auth/google`
2. User consents on Google's screen
3. Google redirects back to `/api/auth/google/callback?code=...`
4. System creates or updates user and returns token

## Business Rules

- **Leave Quota:** Maximum **12 working days per calendar year** per employee (Monday–Friday only)
  - Both pending and approved requests count against the quota
  - Rejected requests do not count
- **Leave Status Workflow:**
  - `pending` → `approved` | `rejected`
  - Only admins can change status
  - Employees can only submit and view requests
- **File Attachments:**
  - Allowed formats: JPG, JPEG, PNG, PDF
  - Maximum size: 5 MB
  - Uploaded to Cloudinary
- **Role Access:**
  - `employee` — submit and view own leave requests
  - `admin` — view all requests, approve/reject any request

## Database Schema

### users Table

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() |
| `name` | String | Not Null |
| `email` | String | Not Null, Unique |
| `password` | String | Nullable (for OAuth users) |
| `role` | Enum | 'admin' \| 'employee', Default: 'employee' |
| `oauth_provider` | String | Nullable (e.g., 'google') |
| `oauth_id` | String | Nullable (OAuth provider ID) |
| `created_at` | Timestamp | Timezone-aware |
| `updated_at` | Timestamp | Timezone-aware |

### leave_requests Table

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary Key, Default: gen_random_uuid() |
| `user_id` | UUID | Foreign Key → users.id, Cascade Delete |
| `start_date` | Date | Not Null |
| `end_date` | Date | Not Null |
| `reason` | Text | Not Null |
| `attachment_url` | String | Nullable (Cloudinary URL) |
| `status` | Enum | 'pending' \| 'approved' \| 'rejected', Default: 'pending' |
| `created_at` | Timestamp | Timezone-aware |
| `updated_at` | Timestamp | Timezone-aware |

## Project Architecture

The project follows **Clean Architecture** with distinct layers:

```
app/
├── domain/                      # Core business logic (no framework deps)
│   ├── entities/                # Leave, User entities
│   └── repositories/            # Repository interfaces
│
├── application/                 # Use cases and business orchestration
│   ├── use_cases/               # Register, Login, SubmitLeave, ApproveLeave, etc.
│   ├── dtos/                    # Data Transfer Objects
│   └── helpers/                 # Business logic helpers
│
├── infrastructure/              # External services & adapters
│   ├── repositories/            # Lucid ORM implementations
│   └── services/                # CloudinaryService, OAuth adapters
│
├── interface/                   # HTTP layer
│   ├── controllers/             # AuthController, LeaveController, AdminLeaveController
│   └── validators/              # Request validation schemas
│
├── Models/                      # Lucid ORM Models (User, LeaveRequest)
│
└── Middleware/                  # Express/Adonis middleware (auth, role-based access)

config/
├── auth.ts                      # Authentication config
├── database.ts                  # Database config
└── ally.ts                      # Google OAuth config

database/
├── migrations/                  # Schema migrations
└── seeders/                     # Database seeders (AdminSeeder)

start/
├── routes.ts                    # Route definitions
└── kernel.ts                    # Global middleware & middleware registration
```

### Layer Responsibilities

- **Domain:** Defines `User` and `Leave` entities with business rules (leave quota, status workflow)
- **Application:** Implements use cases (RegisterUser, LoginUser, SubmitLeaveRequest, ApproveLeave, RejectLeave, etc.) coordinating between layers
- **Infrastructure:** Adapts Lucid ORM models to repository interfaces; handles Cloudinary uploads and OAuth provider communication
- **Interface:** HTTP handlers (controllers) that call use cases and return responses; request validation

## Common Commands

```bash
# Development
npm run dev                         # Start dev server with hot reload

# Database
node ace migration:run              # Run pending migrations
node ace migration:rollback         # Rollback last migration batch
node ace db:seed                    # Run seeders (AdminSeeder)

# Code Generation
node ace make:migration <name>      # Create a new migration
node ace make:model <name>          # Create a new Lucid model
node ace make:controller <name>     # Create a new controller
node ace make:middleware <name>     # Create a new middleware

# Testing
npm test                            # Run all tests
node ace test unit                  # Run unit tests only
node ace test functional            # Run functional tests only

# Production Build
npm run build                       # Compile TypeScript to JS
npm start                           # Run production server
```

## Running Tests

The project uses **Japa** as the test runner. Tests are organized into unit and functional folders.

```bash
# Run all tests
npm test

# Run only unit tests
node ace test tests/unit

# Run a specific test file
node ace test tests/unit/AuthController.spec.ts

# Run functional tests
node ace test tests/functional
```

### Test Structure

- **Unit Tests:** Test use cases, validators, and helpers in isolation (no DB)
- **Functional Tests:** Test HTTP endpoints and database interactions (requires running server and test DB)

## Deployment

### 1. Build Production Bundle

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `build/` directory.

### 2. Set Production Environment

```bash
export NODE_ENV=production
```

### 3. Run Migrations on Production Database

```bash
node build/ace migration:run
```

### 4. Start Production Server

```bash
npm start
```

### Environment Variables for Production

Ensure these are set on your server:

- `NODE_ENV=production`
- `APP_KEY` (strong, unique key)
- `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DB_NAME` (production database)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if using OAuth)

## Postman Collection

<!-- TODO: Add Postman collection public link here -->

A Postman collection with all API endpoints and example requests will be provided separately.

## License

MIT

## Support

For issues, questions, or contributions, please open an issue or pull request on GitHub.
