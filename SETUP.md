# LumiTab - Setup Guide

## Phase 1: Complete ✅

### Server Setup

1. **Install Dependencies**
   ```bash
   cd server
   pnpm install
   ```

2. **Configure Environment**
   Create `.env` file in the `server` directory:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/lumitab?schema=public"
   
   # Server
   NODE_ENV=development
   PORT=5000
   API_VERSION=v1
   
   # JWT Secrets (generate with: openssl rand -base64 64)
   JWT_ACCESS_SECRET=your-access-secret-here
   JWT_REFRESH_SECRET=your-refresh-secret-here
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   
   # Client URL
   CLIENT_URL=http://localhost:3000
   
   # Logging
   LOG_LEVEL=debug
   ```

3. **Setup Database**
   ```bash
   # Generate Prisma Client
   pnpm db:generate
   
   # Create database migration
   pnpm db:migrate
   
   # Seed database with demo data
   pnpm db:seed
   ```

4. **Start Server**
   ```bash
   pnpm dev
   ```
   Server will run at `http://localhost:5000`

### Client Setup

1. **Install Dependencies**
   ```bash
   cd client
   pnpm install
   ```

2. **Start Development Server**
   ```bash
   pnpm dev
   ```
   Client will run at `http://localhost:3000`

### Demo Accounts

After seeding, you can use these accounts:

**Admin Account:**
- Email: `admin@lumitab.in`
- Password: `admin123456`

**Demo User:**
- Email: `demo@lumitab.in`
- Password: `demo123456`

### Available Routes

**Public:**
- `/` - Landing page
- `/templates` - Template gallery
- `/login` - Login page
- `/signup` - Signup page
- `/forgot-password` - Password reset request
- `/reset-password?token=...` - Password reset
- `/verify-email?token=...` - Email verification
- `/p/john-doe` - Demo portfolio page

**Protected (Dashboard):**
- `/dashboard` - Dashboard home
- `/dashboard/cards` - My cards
- `/dashboard/analytics` - Analytics
- `/dashboard/requests` - Custom requests
- `/dashboard/settings` - Settings
- `/dashboard/billing` - Billing

### API Endpoints

Base URL: `http://localhost:5000/api/v1`

**Auth:**
- `POST /auth/register` - Create account
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password
- `GET /auth/me` - Get current user

### Tech Stack

**Server:**
- Express.js 5 + TypeScript
- Prisma ORM + PostgreSQL
- JWT Authentication
- Winston Logging
- Rate Limiting

**Client:**
- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- Shadcn/ui Components
- Zustand State Management
- React Query
- React Hook Form + Zod

### Database Schema

The database includes:
- Users (with roles and plans)
- Sessions (refresh token storage)
- Cards (portfolio cards)
- Templates (pre-designed layouts)
- Subscriptions & Payments
- Analytics
- Custom Requests
- Notifications
- Audit Logs

### Next Steps

Phase 1 is complete! Ready to proceed with:
- **Phase 2:** Template System & Gallery
- **Phase 3:** Card Creation & Management
- **Phase 4:** Public Portfolio Pages

See `IMPLEMENTATION_PLAN.md` for full roadmap.
