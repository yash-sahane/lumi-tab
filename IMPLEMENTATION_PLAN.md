# LumiTab - Smart NFC/QR Card + Portfolio Web App

## Implementation Plan

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Database Schema](#database-schema)
4. [Phase Breakdown](#phase-breakdown)
5. [API Structure](#api-structure)
6. [Folder Structure](#folder-structure)
7. [Timeline Estimation](#timeline-estimation)

---

## Project Overview

**Product Name:** LumiTab (Smart NFC/QR Card + Portfolio Web App)

**Vision:** A SaaS platform enabling professionals and companies to create smart NFC/QR cards linked to dynamic, customizable portfolio websites with tiered subscription plans.

**Core Value Propositions:**

- Instant shareable digital business card + portfolio
- No-code card creation: choose template → fill form → publish
- Real-time updates to portfolio content
- Analytics on card scans/taps
- Single dashboard for cards, templates, and billing

---

## Tech Stack

### Frontend (Client)

| Technology                   | Purpose                      |
| ---------------------------- | ---------------------------- |
| Next.js 16 (App Router)      | React framework with SSR/SSG |
| React 19                     | UI library                   |
| TypeScript                   | Type safety                  |
| Tailwind CSS 4               | Styling                      |
| Zustand                      | State management             |
| React Query (TanStack Query) | Server state & caching       |
| React Hook Form + Zod        | Form handling & validation   |
| Framer Motion                | Animations                   |
| Shadcn/ui                    | UI component library         |
| Lucide Icons                 | Icon library                 |

### Backend (Server)

| Technology            | Purpose                |
| --------------------- | ---------------------- |
| Express.js 5          | API framework          |
| TypeScript            | Type safety            |
| Prisma                | ORM & database toolkit |
| PostgreSQL            | Primary database       |
| Redis                 | Caching & sessions     |
| JWT + Refresh Tokens  | Authentication         |
| Stripe                | Payment processing     |
| Nodemailer + SendGrid | Email notifications    |
| Multer + Cloudinary   | File uploads           |
| QRCode                | QR generation          |
| Winston               | Logging                |

### Infrastructure

| Technology     | Purpose             |
| -------------- | ------------------- |
| Vercel         | Frontend hosting    |
| Railway/Render | Backend hosting     |
| Supabase/Neon  | PostgreSQL hosting  |
| Upstash        | Redis hosting       |
| Cloudinary     | Image CDN & storage |
| GitHub Actions | CI/CD               |

---

## Database Schema

### Core Entities

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== ENUMS ====================

enum UserRole {
  USER
  ADMIN
}

enum PlanType {
  BASIC
  PRO
  CUSTOM
}

enum SubscriptionStatus {
  ACTIVE
  PAUSED
  CANCELLED
  PAST_DUE
}

enum CardStatus {
  DRAFT
  PUBLISHED
  UNPUBLISHED
}

enum CustomRequestStatus {
  PENDING
  ACCEPTED
  IN_PROGRESS
  COMPLETED
  REJECTED
}

enum NotificationType {
  SYSTEM
  PAYMENT
  CUSTOM_REQUEST
  SUPPORT
}

// ==================== USER & AUTH ====================

model User {
  id                String   @id @default(cuid())
  email             String   @unique
  passwordHash      String?
  name              String?
  avatarUrl         String?
  role              UserRole @default(USER)
  emailVerified     Boolean  @default(false)
  emailVerifiedAt   DateTime?

  // OAuth
  googleId          String?  @unique

  // Subscription
  planType          PlanType @default(BASIC)
  stripeCustomerId  String?  @unique

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  deletedAt         DateTime?

  // Relations
  cards             Card[]
  subscription      Subscription?
  customRequests    CustomRequest[]
  notifications     Notification[]
  sessions          Session[]
  auditLogs         AuditLog[]       @relation("AuditTarget")
  adminAuditLogs    AuditLog[]       @relation("AuditActor")

  @@index([email])
  @@index([stripeCustomerId])
}

model Session {
  id           String   @id @default(cuid())
  userId       String
  refreshToken String   @unique
  userAgent    String?
  ipAddress    String?
  expiresAt    DateTime
  createdAt    DateTime @default(now())

  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([refreshToken])
}

// ==================== SUBSCRIPTION & BILLING ====================

model Subscription {
  id                     String             @id @default(cuid())
  userId                 String             @unique
  stripeSubscriptionId   String?            @unique
  stripePriceId          String?
  status                 SubscriptionStatus @default(ACTIVE)
  currentPeriodStart     DateTime?
  currentPeriodEnd       DateTime?
  cancelAtPeriodEnd      Boolean            @default(false)
  failedPaymentAttempts  Int                @default(0)

  createdAt              DateTime           @default(now())
  updatedAt              DateTime           @updatedAt

  user                   User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  payments               Payment[]

  @@index([stripeSubscriptionId])
}

model Payment {
  id                   String   @id @default(cuid())
  subscriptionId       String
  stripePaymentIntentId String?  @unique
  amount               Int      // in smallest currency unit (paisa for INR)
  currency             String   @default("INR")
  status               String
  receiptUrl           String?

  createdAt            DateTime @default(now())

  subscription         Subscription @relation(fields: [subscriptionId], references: [id], onDelete: Cascade)

  @@index([subscriptionId])
}

// ==================== CARDS & PORTFOLIO ====================

model Card {
  id              String     @id @default(cuid())
  userId          String
  templateId      String
  slug            String     @unique
  status          CardStatus @default(DRAFT)

  // Profile Data (JSON for flexibility)
  profileData     Json
  // Structure:
  // {
  //   displayName: string
  //   title: string
  //   bio: string
  //   email: string
  //   phone?: string
  //   website?: string
  //   location?: string
  //   company?: string
  //   profileImage?: string
  //   socialLinks: { platform: string, url: string }[]
  //   portfolioItems: { title: string, description: string, url?: string, image?: string }[]
  // }

  // Style Customizations (JSON)
  styleData       Json?
  // Structure depends on plan:
  // Basic: { colorPalette: string, fontFamily: string, spacingPreset: string }
  // Pro: { ...basic, layout: string, sections: [], backgroundImage?: string, customCSS?: string }

  publishedAt     DateTime?
  qrCodeUrl       String?

  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt

  user            User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  template        Template   @relation(fields: [templateId], references: [id])
  analytics       CardAnalytics[]

  @@index([userId])
  @@index([slug])
  @@index([status])
}

model CardAnalytics {
  id          String   @id @default(cuid())
  cardId      String
  eventType   String   // 'scan', 'view', 'click_email', 'click_phone', 'click_social', 'click_portfolio'
  eventData   Json?    // { linkType?: string, referrer?: string }
  ipAddress   String?
  userAgent   String?
  country     String?
  city        String?

  createdAt   DateTime @default(now())

  card        Card     @relation(fields: [cardId], references: [id], onDelete: Cascade)

  @@index([cardId])
  @@index([eventType])
  @@index([createdAt])
}

// ==================== TEMPLATES ====================

model Template {
  id              String   @id @default(cuid())
  name            String
  slug            String   @unique
  description     String?
  thumbnailUrl    String
  previewUrl      String?

  // Template definition
  templateData    Json     // Layout structure, default styles, sections

  // Access control
  planRequired    PlanType @default(BASIC)
  isActive        Boolean  @default(true)
  isFeatured      Boolean  @default(false)

  // Ordering
  sortOrder       Int      @default(0)

  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  cards           Card[]

  @@index([planRequired])
  @@index([isActive])
}

// ==================== CUSTOM REQUESTS ====================

model CustomRequest {
  id              String              @id @default(cuid())
  userId          String

  // Request details
  description     String
  attachments     Json?               // Array of { url: string, filename: string }
  desiredDueDate  DateTime?
  budget          String?
  notes           String?

  // Status tracking
  status          CustomRequestStatus @default(PENDING)
  adminNotes      String?
  assignedAdminId String?

  // Deliverable
  deliveredTemplateId String?

  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt
  completedAt     DateTime?

  user            User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
}

// ==================== NOTIFICATIONS ====================

model Notification {
  id          String           @id @default(cuid())
  userId      String
  type        NotificationType
  title       String
  message     String
  data        Json?            // Additional context
  isRead      Boolean          @default(false)
  readAt      DateTime?

  createdAt   DateTime         @default(now())

  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
  @@index([createdAt])
}

// ==================== AUDIT & ADMIN ====================

model AuditLog {
  id          String   @id @default(cuid())
  actorId     String
  targetId    String?
  action      String   // 'impersonate', 'update_template', 'fulfill_request', etc.
  entityType  String   // 'user', 'template', 'request', etc.
  entityId    String?
  metadata    Json?
  ipAddress   String?

  createdAt   DateTime @default(now())

  actor       User     @relation("AuditActor", fields: [actorId], references: [id])
  target      User?    @relation("AuditTarget", fields: [targetId], references: [id])

  @@index([actorId])
  @@index([targetId])
  @@index([action])
  @@index([createdAt])
}

// ==================== MISC ====================

model WaitlistEntry {
  id        String   @id @default(cuid())
  email     String   @unique
  source    String?
  createdAt DateTime @default(now())
}
```

---

## Phase Breakdown

---

### Phase 1: Foundation & Core Infrastructure

**Duration:** 2-3 weeks  
**Priority:** Critical  
**Goal:** Set up the development environment, database, authentication, and basic project structure.

#### 1.1 Project Setup & Configuration

**Server Setup:**

- [ ] Initialize Express.js with TypeScript configuration
- [ ] Set up folder structure (routes, controllers, services, middleware, utils)
- [ ] Configure environment variables (.env.local, .env.production)
- [ ] Set up Prisma ORM with PostgreSQL
- [ ] Configure CORS, helmet, rate limiting
- [ ] Set up Winston logging
- [ ] Create error handling middleware
- [ ] Set up API versioning (/api/v1/)

**Client Setup:**

- [ ] Configure Next.js project structure (app router)
- [ ] Set up Tailwind CSS with custom theme (colors, fonts, spacing)
- [ ] Install and configure Shadcn/ui components
- [ ] Set up Zustand for global state
- [ ] Configure React Query for data fetching
- [ ] Set up React Hook Form with Zod schemas
- [ ] Create base layout components (Header, Footer, Sidebar)
- [ ] Configure environment variables

**Files to Create (Server):**

```
server/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── env.ts
│   │   └── cors.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   ├── rateLimiter.ts
│   │   └── validator.ts
│   ├── routes/
│   │   └── index.ts
│   ├── controllers/
│   ├── services/
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── apiResponse.ts
│   │   └── asyncHandler.ts
│   ├── types/
│   │   └── index.ts
│   └── app.ts
├── prisma/
│   └── schema.prisma
└── package.json
```

**Files to Create (Client):**

```
client/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── templates/
│   │   ├── pricing/
│   │   └── about/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── signup/
│   │   └── forgot-password/
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   └── dashboard/
│   ├── (admin)/
│   │   ├── layout.tsx
│   │   └── admin/
│   ├── p/[slug]/
│   │   └── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/
│   ├── layout/
│   ├── forms/
│   └── shared/
├── lib/
│   ├── api.ts
│   ├── utils.ts
│   └── validations.ts
├── hooks/
├── stores/
├── types/
└── styles/
```

#### 1.2 Authentication System

**Backend Tasks:**

- [ ] Implement JWT access token + refresh token flow
- [ ] Create auth routes: POST /auth/register, POST /auth/login, POST /auth/logout
- [ ] Create POST /auth/refresh-token endpoint
- [ ] Implement password hashing with bcrypt
- [ ] Create email verification flow
- [ ] Implement forgot password / reset password
- [ ] Add Google OAuth integration
- [ ] Create auth middleware for protected routes
- [ ] Implement session management with Redis

**Frontend Tasks:**

- [ ] Create signup page with form validation
- [ ] Create login page with remember me option
- [ ] Create forgot password page
- [ ] Create reset password page
- [ ] Implement auth context/store with Zustand
- [ ] Create protected route wrapper component
- [ ] Add Google OAuth button
- [ ] Create email verification page
- [ ] Handle auth redirects and error states

**API Endpoints:**

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh-token
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
POST   /api/v1/auth/verify-email
GET    /api/v1/auth/google
GET    /api/v1/auth/google/callback
GET    /api/v1/auth/me
```

#### 1.3 Database & Migrations

- [ ] Create Prisma schema with all models
- [ ] Run initial migration
- [ ] Create seed script for demo data
- [ ] Set up database backup strategy

**Deliverables:**

- Working development environment
- Authenticated user can sign up, log in, log out
- Database with all core tables
- Protected API routes working

---

### Phase 2: Template System & Gallery

**Duration:** 2 weeks  
**Priority:** High  
**Goal:** Create the template management system and public template gallery.

#### 2.1 Template Management (Backend)

- [ ] Create Template CRUD service
- [ ] Implement template seeding (6-10 starter templates)
- [ ] Create template retrieval with plan filtering
- [ ] Add template preview endpoint
- [ ] Implement template sorting and filtering

**API Endpoints:**

```
GET    /api/v1/templates                  # List all templates (public, filtered by plan)
GET    /api/v1/templates/:slug            # Get single template
GET    /api/v1/templates/:slug/preview    # Preview template with sample data

# Admin only
POST   /api/v1/admin/templates            # Create template
PUT    /api/v1/admin/templates/:id        # Update template
DELETE /api/v1/admin/templates/:id        # Delete template
PATCH  /api/v1/admin/templates/:id/toggle # Toggle active status
```

#### 2.2 Template Gallery (Frontend)

- [ ] Create public templates page with grid layout
- [ ] Implement template card component (thumbnail, name, plan badge)
- [ ] Add template preview modal (live preview with sample data)
- [ ] Create plan-based locking UI (Pro badge, lock icon)
- [ ] Add “Use Template” CTA (redirects to auth if not logged in)
- [ ] Implement filtering by plan type
- [ ] Add search functionality
- [ ] Create template detail page

#### 2.3 Template Structure Definition

Define the template data structure:

```typescript
interface TemplateDefinition {
  id: string;
  name: string;
  layout: "single-column" | "two-column" | "hero-centered" | "minimal";
  sections: TemplateSection[];
  defaultStyles: {
    colorPalette: string;
    fontFamily: string;
    spacing: string;
    borderRadius: string;
  };
  features: {
    allowImageUpload: boolean;
    allowSectionReorder: boolean;
    allowCustomColors: boolean;
    maxPortfolioItems: number;
  };
}

interface TemplateSection {
  id: string;
  type: "hero" | "about" | "contact" | "portfolio" | "social" | "cta";
  required: boolean;
  order: number;
  config: Record<string, any>;
}
```

**Deliverables:**

- 6-10 seeded templates (3-4 Basic, 4-6 Pro)
- Public template gallery with previews
- Template preview modal with live sample data
- Plan-based access control on templates

---

### Phase 3: Card Creation & Management

**Duration:** 3 weeks  
**Priority:** Critical  
**Goal:** Enable users to create, edit, and manage their portfolio cards.

#### 3.1 Card CRUD Operations (Backend)

- [ ] Create Card service with CRUD operations
- [ ] Implement unique slug generation and validation
- [ ] Add slug collision detection and suggestions
- [ ] Create card limit enforcement per plan
- [ ] Implement card draft/publish/unpublish workflow
- [ ] Add profile data validation with Zod
- [ ] Create QR code generation service
- [ ] Implement card cloning functionality

**API Endpoints:**

```
GET    /api/v1/cards                    # List user's cards
POST   /api/v1/cards                    # Create new card
GET    /api/v1/cards/:id                # Get card details
PUT    /api/v1/cards/:id                # Update card
DELETE /api/v1/cards/:id                # Delete card
POST   /api/v1/cards/:id/publish        # Publish card
POST   /api/v1/cards/:id/unpublish      # Unpublish card
GET    /api/v1/cards/:id/qr             # Get QR code
POST   /api/v1/cards/:id/clone          # Clone card
GET    /api/v1/cards/check-slug/:slug   # Check slug availability
```

#### 3.2 Dashboard UI (Frontend)

- [ ] Create dashboard layout with sidebar navigation
- [ ] Build cards list view (grid/list toggle)
- [ ] Create card item component (thumbnail, status badge, actions)
- [ ] Add empty state for no cards
- [ ] Implement card actions dropdown (Edit, Preview, Share, Delete)
- [ ] Create welcome modal for first-time users
- [ ] Add quick stats section (total cards, total views)

#### 3.3 Card Creation Flow (Frontend)

**Step 1: Template Selection**

- [ ] Template gallery grid within modal/page
- [ ] Plan-based filtering and locking
- [ ] “Select Template” action

**Step 2: Profile Form**

- [ ] Create multi-step form wizard
- [ ] Build form sections:
  - Basic Info (name, title, bio) - required
  - Contact (email, phone, website)
  - Social Links (dynamic add/remove)
  - Portfolio Items (repeatable with drag-drop reorder)
  - Profile Image upload
- [ ] Implement auto-save draft functionality
- [ ] Add form validation with error messages

**Step 3: Style Customization**

- [ ] Create style panel component
- [ ] Basic plan controls:
  - Color palette picker (predefined palettes)
  - Font family selector
  - Spacing preset selector
- [ ] Pro plan controls (locked for Basic):
  - Layout switcher
  - Section reorder (drag-drop)
  - Add/remove sections
  - Custom background image
  - Individual color overrides

**Step 4: Preview & Publish**

- [ ] Create live preview component
- [ ] Mobile/desktop preview toggle
- [ ] Slug input with availability check
- [ ] Publish button with confirmation
- [ ] Post-publish share modal (copy link, download QR)

#### 3.4 Card Editor (Frontend)

- [ ] Create full editor page for existing cards
- [ ] Load existing card data into form
- [ ] Show publish status and last updated
- [ ] Add slug change warning modal
- [ ] Implement version comparison (optional)

**Deliverables:**

- Users can create cards through step-by-step flow
- Cards can be saved as draft or published
- Unique slugs with collision detection
- QR codes generated for published cards
- Cards list with management actions

---

### Phase 4: Public Portfolio Pages

**Duration:** 2 weeks  
**Priority:** Critical  
**Goal:** Create the public-facing portfolio pages that load from card data.

#### 4.1 Portfolio Page Backend

- [ ] Create public portfolio endpoint GET /p/:slug
- [ ] Implement SSR data fetching for SEO
- [ ] Add analytics tracking middleware
- [ ] Create vCard download endpoint
- [ ] Implement lead capture endpoint (optional)

**API Endpoints:**

```
GET    /api/v1/portfolio/:slug          # Get public portfolio data
POST   /api/v1/portfolio/:slug/track    # Track analytics event
GET    /api/v1/portfolio/:slug/vcard    # Download vCard
POST   /api/v1/portfolio/:slug/contact  # Submit contact form (optional)
```

#### 4.2 Portfolio Page Frontend

- [ ] Create dynamic route /p/[slug]/page.tsx
- [ ] Build portfolio layout components for each template
- [ ] Implement template-specific rendering logic
- [ ] Add meta tags for SEO (title, description, og:image)
- [ ] Create social sharing meta tags
- [ ] Add action buttons (call, email, social links)
- [ ] Implement vCard download button
- [ ] Create 404 page for invalid slugs
- [ ] Add “Powered by LumiTab” footer badge
- [ ] Implement analytics event tracking

#### 4.3 Template Rendering System

- [ ] Create template registry mapping template IDs to components
- [ ] Build reusable portfolio section components:
  - HeroSection
  - AboutSection
  - ContactSection
  - PortfolioGallerySection
  - SocialLinksSection
  - CTASection
- [ ] Implement dynamic styling based on card’s styleData
- [ ] Add smooth scroll navigation
- [ ] Implement responsive design for all templates

**Deliverables:**

- Public portfolio pages at /p/[slug]
- SEO-optimized with proper meta tags
- Template-based dynamic rendering
- vCard download functionality
- Analytics event tracking

---

### Phase 5: Payment & Subscription System

**Duration:** 2-3 weeks  
**Priority:** Critical  
**Goal:** Implement Stripe integration for plan upgrades and subscription management.

#### 5.1 Stripe Integration (Backend)

- [ ] Set up Stripe SDK with India configuration
- [ ] Create Stripe products and prices for Basic/Pro plans
- [ ] Implement checkout session creation
- [ ] Create webhook handler for Stripe events:
  - checkout.session.completed
  - invoice.paid
  - invoice.payment_failed
  - customer.subscription.updated
  - customer.subscription.deleted
- [ ] Implement subscription status sync
- [ ] Create customer portal session
- [ ] Handle payment failure logic (pause after 2 failures)
- [ ] Generate payment receipts

**API Endpoints:**

```
POST   /api/v1/billing/checkout          # Create checkout session
POST   /api/v1/billing/portal            # Create customer portal session
GET    /api/v1/billing/subscription      # Get current subscription
POST   /api/v1/billing/webhook           # Stripe webhook handler
GET    /api/v1/billing/invoices          # List payment history
```

#### 5.2 Upgrade Flow (Frontend)

- [ ] Create pricing page with plan comparison
- [ ] Build upgrade modal (appears on Pro feature access)
- [ ] Create checkout redirect flow
- [ ] Handle post-checkout success/cancel pages
- [ ] Create billing settings page:
  - Current plan display
  - Upgrade/downgrade options
  - Payment method management (via Stripe portal)
  - Invoice history
- [ ] Add subscription status indicators throughout app

#### 5.3 Plan Gating Logic

- [ ] Implement plan check middleware (backend)
- [ ] Create plan gate hook (frontend)
- [ ] Add feature availability checks:
  - Template access by plan
  - Card limit enforcement
  - Editor feature restrictions
- [ ] Create upgrade prompt components

**Deliverables:**

- Stripe checkout flow working
- Subscription status synced to database
- Plan-based feature gating
- Customer portal for payment management
- Payment failure handling

---

### Phase 6: File Upload & Media Management

**Duration:** 1-2 weeks  
**Priority:** High  
**Goal:** Enable image uploads for profile pictures, portfolio items, and custom requests.

#### 6.1 Upload System (Backend)

- [ ] Configure Multer for multipart uploads
- [ ] Set up Cloudinary integration
- [ ] Create upload validation (file type, size limits)
- [ ] Implement image optimization pipeline
- [ ] Create upload endpoints with plan-based limits
- [ ] Add cleanup service for orphaned uploads

**API Endpoints:**

```
POST   /api/v1/uploads/image           # Upload single image
POST   /api/v1/uploads/images          # Upload multiple images
DELETE /api/v1/uploads/:publicId       # Delete uploaded image
```

**Upload Limits:**
| Plan | Max File Size | Max Images per Card |
|------|---------------|---------------------|
| Basic | 2MB | 5 |
| Pro | 10MB | 20 |
| Custom | 20MB | Unlimited |

#### 6.2 Upload UI (Frontend)

- [ ] Create image upload component with drag-drop
- [ ] Add upload progress indicator
- [ ] Implement image preview before upload
- [ ] Create image cropper component (for profile photos)
- [ ] Add file type/size validation with error messages
- [ ] Implement gallery manager for portfolio images

**Deliverables:**

- Profile image upload with cropping
- Portfolio item image uploads
- Custom request attachment uploads
- Image optimization and CDN delivery

---

### Phase 7: Analytics & Tracking

**Duration:** 1-2 weeks  
**Priority:** Medium  
**Goal:** Implement card scan tracking and analytics dashboard.

#### 7.1 Analytics Backend

- [ ] Create analytics event ingestion endpoint
- [ ] Implement IP-based geolocation (using free service)
- [ ] Build analytics aggregation queries
- [ ] Create caching for analytics data
- [ ] Implement rate limiting for tracking endpoint

**API Endpoints:**

```
POST   /api/v1/analytics/track         # Track event
GET    /api/v1/analytics/cards/:id     # Get card analytics
GET    /api/v1/analytics/overview      # Get user overview stats
```

**Events to Track:**

- `scan` - QR/NFC scan (page load from external)
- `view` - Portfolio page view
- `click_email` - Email button click
- `click_phone` - Phone button click
- `click_social` - Social link click
- `click_portfolio` - Portfolio item click
- `download_vcard` - vCard download

#### 7.2 Analytics Dashboard (Frontend)

- [ ] Create analytics overview component
- [ ] Build charts for:
  - Scans over time (line chart)
  - Clicks by type (pie chart)
  - Top performing cards (bar chart)
- [ ] Add date range selector
- [ ] Create per-card analytics view
- [ ] Implement export to CSV (Pro feature)

**Deliverables:**

- Analytics event tracking on portfolio pages
- Dashboard with visual charts
- Per-card analytics breakdown
- Date range filtering

---

### Phase 8: Custom Design Requests

**Duration:** 1-2 weeks  
**Priority:** Medium  
**Goal:** Enable users to submit custom design requests and admins to manage them.

#### 8.1 Custom Requests Backend

- [ ] Create custom request CRUD operations
- [ ] Implement request status workflow
- [ ] Add file attachment handling
- [ ] Create admin assignment logic
- [ ] Implement notification triggers

**API Endpoints:**

```
# User endpoints
POST   /api/v1/requests                 # Submit new request
GET    /api/v1/requests                 # List user's requests
GET    /api/v1/requests/:id             # Get request details

# Admin endpoints
GET    /api/v1/admin/requests           # List all requests
PUT    /api/v1/admin/requests/:id       # Update request status
POST   /api/v1/admin/requests/:id/assign # Assign to admin
POST   /api/v1/admin/requests/:id/deliver # Deliver template
```

#### 8.2 Custom Request UI (Frontend)

**User Side:**

- [ ] Create request submission form
- [ ] Add file attachment uploader
- [ ] Build request status tracker
- [ ] Create request history list

**Admin Side:**

- [ ] Build requests queue page
- [ ] Create request detail view
- [ ] Add status update controls
- [ ] Implement admin notes field
- [ ] Create template delivery workflow

**Deliverables:**

- Users can submit custom design requests
- Admins can view and manage requests
- Status updates trigger notifications
- Delivered templates assigned to users

---

### Phase 9: Notification System

**Duration:** 1-2 weeks  
**Priority:** Medium  
**Goal:** Implement in-app and email notifications.

#### 9.1 Notification Backend

- [ ] Create notification service
- [ ] Implement notification types enum
- [ ] Build email template system (Handlebars/EJS)
- [ ] Set up SendGrid integration
- [ ] Create notification preferences model
- [ ] Implement batch notification sending

**API Endpoints:**

```
GET    /api/v1/notifications            # List user notifications
PATCH  /api/v1/notifications/:id/read   # Mark as read
PATCH  /api/v1/notifications/read-all   # Mark all as read
DELETE /api/v1/notifications/:id        # Delete notification
GET    /api/v1/notifications/preferences # Get preferences
PUT    /api/v1/notifications/preferences # Update preferences
```

**Email Templates:**

- Welcome email
- Email verification
- Password reset
- Payment receipt
- Payment failed
- Custom request received
- Custom request status update
- Subscription renewal reminder
- Subscription cancelled

#### 9.2 Notification UI (Frontend)

- [ ] Create notification bell icon with unread count
- [ ] Build notification dropdown/panel
- [ ] Implement real-time updates (polling or WebSocket)
- [ ] Add notification preferences page
- [ ] Create notification toast component

**Deliverables:**

- In-app notification center
- Email notifications for key events
- User notification preferences
- Real-time notification updates

---

### Phase 10: Admin Panel

**Duration:** 2-3 weeks  
**Priority:** High  
**Goal:** Create comprehensive admin tools for managing the platform.

#### 10.1 Admin Backend

- [ ] Create admin middleware for authorization
- [ ] Implement user management endpoints
- [ ] Build template management endpoints
- [ ] Create impersonation logic with audit logging
- [ ] Implement admin dashboard statistics
- [ ] Add system health checks

**API Endpoints:**

```
# Dashboard
GET    /api/v1/admin/stats              # Admin dashboard stats

# Users
GET    /api/v1/admin/users              # List all users
GET    /api/v1/admin/users/:id          # Get user details
PATCH  /api/v1/admin/users/:id          # Update user
DELETE /api/v1/admin/users/:id          # Delete user
POST   /api/v1/admin/users/:id/impersonate # Start impersonation
POST   /api/v1/admin/impersonate/end    # End impersonation

# Templates (covered in Phase 2)
# Requests (covered in Phase 8)

# Audit
GET    /api/v1/admin/audit-logs         # List audit logs
```

#### 10.2 Admin UI (Frontend)

- [ ] Create admin layout with separate navigation
- [ ] Build admin dashboard with key metrics:
  - Total users, active subscriptions
  - MRR, churn rate
  - Recent signups, published cards
  - Pending custom requests
- [ ] Create user management page:
  - User list with search/filter
  - User detail view
  - Plan override controls
  - Impersonation button
- [ ] Build template management page:
  - Template list
  - Create/edit template form
  - Toggle active/featured status
- [ ] Create requests management (from Phase 8)
- [ ] Add impersonation banner component
- [ ] Build audit log viewer

#### 10.3 Impersonation System

- [ ] Create impersonation start/end logic
- [ ] Implement impersonation token handling
- [ ] Add impersonation banner UI
- [ ] Create audit log entries for all impersonation events
- [ ] Implement impersonation restrictions (admin cannot impersonate other admins)

**Deliverables:**

- Admin dashboard with key metrics
- User management with impersonation
- Template management CRUD
- Audit logging for admin actions

---

### Phase 11: Public Pages & Marketing

**Duration:** 1-2 weeks  
**Priority:** High  
**Goal:** Create the public marketing pages.

#### 11.1 Landing Page

- [ ] Build hero section with value props
- [ ] Create feature highlights section
- [ ] Add template preview carousel
- [ ] Build pricing section with plan comparison
- [ ] Create FAQ accordion
- [ ] Add testimonials section
- [ ] Create footer with links
- [ ] Implement smooth scroll navigation
- [ ] Add animations with Framer Motion

#### 11.2 Other Public Pages

- [ ] Create About page (company info)
- [ ] Build Pricing page (standalone)
- [ ] Create FAQ page (expanded)
- [ ] Add Terms of Service page
- [ ] Add Privacy Policy page
- [ ] Create Contact page
- [ ] Build 404 page

#### 11.3 SEO Optimization

- [ ] Add meta tags to all pages
- [ ] Create sitemap.xml
- [ ] Add robots.txt
- [ ] Implement structured data (JSON-LD)
- [ ] Add Open Graph tags
- [ ] Create Twitter Card tags

**Deliverables:**

- Complete marketing homepage
- All legal/info pages
- SEO optimization

---

### Phase 12: QR Code & NFC Support

**Duration:** 1 week  
**Priority:** High  
**Goal:** Generate QR codes and provide NFC documentation.

#### 12.1 QR Code System

- [ ] Create QR code generation service (backend)
- [ ] Generate QR with logo/branding option
- [ ] Store QR code in Cloudinary
- [ ] Create QR download endpoint (PNG, SVG)
- [ ] Build QR preview component
- [ ] Add QR customization options (color, size)

#### 12.2 NFC Documentation

- [ ] Create NFC programming guide
- [ ] Add instructions for popular NFC tools/apps
- [ ] Document URL payload structure
- [ ] Create help article for physical card ordering

**Deliverables:**

- QR codes auto-generated for published cards
- Multiple download formats
- NFC programming documentation

---

### Phase 13: Settings & Account Management

**Duration:** 1 week  
**Priority:** Medium  
**Goal:** User profile and account settings.

#### 13.1 Settings Backend

- [ ] Create profile update endpoint
- [ ] Implement password change
- [ ] Add account deletion with data export
- [ ] Create data export endpoints (JSON, vCard)

**API Endpoints:**

```
GET    /api/v1/users/me                 # Get current user
PUT    /api/v1/users/me                 # Update profile
POST   /api/v1/users/me/change-password # Change password
POST   /api/v1/users/me/export          # Export data
DELETE /api/v1/users/me                 # Delete account
```

#### 13.2 Settings UI (Frontend)

- [ ] Create settings layout with tabs
- [ ] Build profile settings form
- [ ] Add password change form
- [ ] Create notification preferences
- [ ] Build billing settings (link to Phase 5)
- [ ] Add data export buttons
- [ ] Create account deletion flow with confirmation

**Deliverables:**

- Complete user settings page
- Password management
- Data export functionality
- Account deletion

---

### Phase 14: Testing & Quality Assurance

**Duration:** 2 weeks  
**Priority:** Critical  
**Goal:** Comprehensive testing of all features.

#### 14.1 Backend Testing

- [ ] Set up Jest for unit testing
- [ ] Write unit tests for services
- [ ] Create integration tests for API endpoints
- [ ] Test payment webhook handling
- [ ] Test authentication flows
- [ ] Test rate limiting

#### 14.2 Frontend Testing

- [ ] Set up Vitest/Jest for component testing
- [ ] Write component tests for critical UI
- [ ] Set up Playwright for E2E testing
- [ ] Write E2E tests for user flows:
  - Sign up flow
  - Card creation flow
  - Upgrade flow
  - Admin flows
- [ ] Test portfolio page rendering

#### 14.3 Manual QA Checklist

- [ ] Test all acceptance criteria from requirements
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsive testing
- [ ] Performance testing (Lighthouse scores)
- [ ] Security testing (OWASP basics)
- [ ] Accessibility testing (WCAG 2.1 AA)

**Deliverables:**

- > 80% test coverage on critical paths
- All acceptance criteria verified
- Performance benchmarks met

---

### Phase 15: Deployment & Launch Prep

**Duration:** 1-2 weeks  
**Priority:** Critical  
**Goal:** Production deployment and launch readiness.

#### 15.1 Infrastructure Setup

- [ ] Set up production database (PostgreSQL)
- [ ] Configure production Redis
- [ ] Set up Cloudinary production account
- [ ] Configure production Stripe keys
- [ ] Set up SendGrid production
- [ ] Configure domain and SSL
- [ ] Set up CDN for static assets

#### 15.2 Deployment Pipeline

- [ ] Set up GitHub Actions for CI/CD
- [ ] Configure Vercel for frontend
- [ ] Configure Railway/Render for backend
- [ ] Set up environment variables
- [ ] Create deployment scripts
- [ ] Set up monitoring (Sentry, LogRocket)
- [ ] Configure uptime monitoring

#### 15.3 Launch Checklist

- [ ] Seed production templates (6-10)
- [ ] Create demo user and portfolio
- [ ] Verify Stripe webhooks working
- [ ] Test payment flows in production
- [ ] Verify email delivery
- [ ] Check all environment variables
- [ ] Test QR code generation
- [ ] Verify SEO meta tags
- [ ] Test social sharing
- [ ] Final security review
- [ ] Backup strategy verified
- [ ] Rollback procedure documented

**Deliverables:**

- Production environment live
- CI/CD pipeline working
- Monitoring in place
- Launch checklist complete

---

## API Structure

### Base URL

```
Production: https://api.lumitab.in/api/v1
Development: http://localhost:5000/api/v1
```

### Authentication Headers

```
Authorization: Bearer <access_token>
X-Refresh-Token: <refresh_token>
```

### Response Format

```typescript
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": [...]
  }
}
```

### API Routes Summary

| Module        | Routes             | Description             |
| ------------- | ------------------ | ----------------------- |
| Auth          | `/auth/*`          | Authentication flows    |
| Users         | `/users/*`         | User profile management |
| Cards         | `/cards/*`         | Card CRUD operations    |
| Templates     | `/templates/*`     | Template gallery        |
| Portfolio     | `/portfolio/*`     | Public portfolio pages  |
| Billing       | `/billing/*`       | Stripe integration      |
| Analytics     | `/analytics/*`     | Tracking & stats        |
| Requests      | `/requests/*`      | Custom design requests  |
| Notifications | `/notifications/*` | Notification management |
| Uploads       | `/uploads/*`       | File uploads            |
| Admin         | `/admin/*`         | Admin operations        |

---

## Folder Structure

### Server (Final)

```
server/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── env.ts
│   │   ├── cors.ts
│   │   ├── stripe.ts
│   │   └── cloudinary.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── admin.ts
│   │   ├── rateLimiter.ts
│   │   ├── validator.ts
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── users.routes.ts
│   │   ├── cards.routes.ts
│   │   ├── templates.routes.ts
│   │   ├── portfolio.routes.ts
│   │   ├── billing.routes.ts
│   │   ├── analytics.routes.ts
│   │   ├── requests.routes.ts
│   │   ├── notifications.routes.ts
│   │   ├── uploads.routes.ts
│   │   └── admin.routes.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── users.controller.ts
│   │   ├── cards.controller.ts
│   │   ├── templates.controller.ts
│   │   ├── portfolio.controller.ts
│   │   ├── billing.controller.ts
│   │   ├── analytics.controller.ts
│   │   ├── requests.controller.ts
│   │   ├── notifications.controller.ts
│   │   ├── uploads.controller.ts
│   │   └── admin.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── users.service.ts
│   │   ├── cards.service.ts
│   │   ├── templates.service.ts
│   │   ├── portfolio.service.ts
│   │   ├── stripe.service.ts
│   │   ├── analytics.service.ts
│   │   ├── requests.service.ts
│   │   ├── notifications.service.ts
│   │   ├── email.service.ts
│   │   ├── upload.service.ts
│   │   ├── qr.service.ts
│   │   └── admin.service.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── apiResponse.ts
│   │   ├── asyncHandler.ts
│   │   ├── slug.ts
│   │   └── validators.ts
│   ├── types/
│   │   ├── index.ts
│   │   ├── auth.types.ts
│   │   ├── card.types.ts
│   │   └── express.d.ts
│   ├── templates/
│   │   └── emails/
│   │       ├── welcome.hbs
│   │       ├── verify-email.hbs
│   │       ├── password-reset.hbs
│   │       └── payment-receipt.hbs
│   └── app.ts
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .env.local
├── package.json
└── tsconfig.json
```

### Client (Final)

```
client/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Landing page
│   │   ├── templates/
│   │   │   └── page.tsx               # Template gallery
│   │   ├── pricing/
│   │   │   └── page.tsx               # Pricing page
│   │   ├── about/
│   │   │   └── page.tsx               # About page
│   │   ├── faq/
│   │   │   └── page.tsx               # FAQ page
│   │   ├── terms/
│   │   │   └── page.tsx               # Terms of Service
│   │   └── privacy/
│   │       └── page.tsx               # Privacy Policy
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   └── verify-email/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx               # Dashboard home
│   │   ├── cards/
│   │   │   ├── page.tsx               # Cards list
│   │   │   ├── new/
│   │   │   │   └── page.tsx           # Create card
│   │   │   └── [id]/
│   │   │       ├── page.tsx           # View card
│   │   │       └── edit/
│   │   │           └── page.tsx       # Edit card
│   │   ├── requests/
│   │   │   ├── page.tsx               # Requests list
│   │   │   └── new/
│   │   │       └── page.tsx           # New request
│   │   ├── analytics/
│   │   │   └── page.tsx               # Analytics dashboard
│   │   ├── billing/
│   │   │   └── page.tsx               # Billing & plans
│   │   └── settings/
│   │       └── page.tsx               # User settings
│   ├── (admin)/
│   │   ├── layout.tsx
│   │   └── admin/
│   │       ├── page.tsx               # Admin dashboard
│   │       ├── users/
│   │       │   ├── page.tsx           # User management
│   │       │   └── [id]/
│   │       │       └── page.tsx       # User detail
│   │       ├── templates/
│   │       │   ├── page.tsx           # Template management
│   │       │   └── [id]/
│   │       │       └── page.tsx       # Edit template
│   │       ├── requests/
│   │       │   ├── page.tsx           # Requests queue
│   │       │   └── [id]/
│   │       │       └── page.tsx       # Request detail
│   │       └── audit/
│   │           └── page.tsx           # Audit logs
│   ├── p/
│   │   └── [slug]/
│   │       └── page.tsx               # Public portfolio
│   ├── api/
│   │   └── [...path]/
│   │       └── route.ts               # API proxy (optional)
│   ├── layout.tsx
│   ├── globals.css
│   ├── not-found.tsx
│   └── error.tsx
├── components/
│   ├── ui/                            # Shadcn components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── tabs.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   ├── DashboardLayout.tsx
│   │   ├── AdminLayout.tsx
│   │   └── PublicLayout.tsx
│   ├── forms/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── ProfileForm.tsx
│   │   ├── CardForm.tsx
│   │   ├── CustomRequestForm.tsx
│   │   └── StyleEditor.tsx
│   ├── cards/
│   │   ├── CardList.tsx
│   │   ├── CardItem.tsx
│   │   ├── CardActions.tsx
│   │   ├── CardPreview.tsx
│   │   └── ShareModal.tsx
│   ├── templates/
│   │   ├── TemplateGallery.tsx
│   │   ├── TemplateCard.tsx
│   │   ├── TemplatePreview.tsx
│   │   └── TemplatePicker.tsx
│   ├── portfolio/
│   │   ├── PortfolioRenderer.tsx
│   │   ├── sections/
│   │   │   ├── HeroSection.tsx
│   │   │   ├── AboutSection.tsx
│   │   │   ├── ContactSection.tsx
│   │   │   ├── PortfolioSection.tsx
│   │   │   └── SocialSection.tsx
│   │   └── templates/
│   │       ├── MinimalTemplate.tsx
│   │       ├── ModernTemplate.tsx
│   │       └── ...
│   ├── analytics/
│   │   ├── AnalyticsOverview.tsx
│   │   ├── ScanChart.tsx
│   │   └── ClicksChart.tsx
│   ├── billing/
│   │   ├── PlanCard.tsx
│   │   ├── UpgradeModal.tsx
│   │   └── InvoiceList.tsx
│   ├── admin/
│   │   ├── UserTable.tsx
│   │   ├── RequestsQueue.tsx
│   │   ├── ImpersonationBanner.tsx
│   │   └── AuditLogTable.tsx
│   ├── notifications/
│   │   ├── NotificationBell.tsx
│   │   ├── NotificationPanel.tsx
│   │   └── NotificationItem.tsx
│   └── shared/
│       ├── Logo.tsx
│       ├── Avatar.tsx
│       ├── FileUpload.tsx
│       ├── ImageCropper.tsx
│       ├── LoadingSpinner.tsx
│       ├── EmptyState.tsx
│       ├── ConfirmDialog.tsx
│       └── QRPreview.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCards.ts
│   ├── useTemplates.ts
│   ├── useAnalytics.ts
│   ├── useBilling.ts
│   ├── useNotifications.ts
│   └── usePlan.ts
├── stores/
│   ├── authStore.ts
│   ├── cardStore.ts
│   └── uiStore.ts
├── lib/
│   ├── api.ts                         # API client (axios instance)
│   ├── utils.ts                       # Utility functions
│   ├── validations.ts                 # Zod schemas
│   └── constants.ts                   # App constants
├── types/
│   ├── index.ts
│   ├── user.ts
│   ├── card.ts
│   ├── template.ts
│   └── api.ts
├── styles/
│   └── themes/
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── tests/
│   ├── components/
│   └── e2e/
├── .env.example
├── .env.local
├── next.config.ts
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

---

## Timeline Estimation

| Phase                    | Duration  | Dependencies | Priority |
| ------------------------ | --------- | ------------ | -------- |
| Phase 1: Foundation      | 2-3 weeks | None         | Critical |
| Phase 2: Templates       | 2 weeks   | Phase 1      | High     |
| Phase 3: Card Creation   | 3 weeks   | Phase 1, 2   | Critical |
| Phase 4: Portfolio Pages | 2 weeks   | Phase 3      | Critical |
| Phase 5: Payments        | 2-3 weeks | Phase 1      | Critical |
| Phase 6: File Uploads    | 1-2 weeks | Phase 1      | High     |
| Phase 7: Analytics       | 1-2 weeks | Phase 4      | Medium   |
| Phase 8: Custom Requests | 1-2 weeks | Phase 1, 6   | Medium   |
| Phase 9: Notifications   | 1-2 weeks | Phase 1      | Medium   |
| Phase 10: Admin Panel    | 2-3 weeks | Phase 1-9    | High     |
| Phase 11: Public Pages   | 1-2 weeks | Phase 2      | High     |
| Phase 12: QR/NFC         | 1 week    | Phase 3      | High     |
| Phase 13: Settings       | 1 week    | Phase 1      | Medium   |
| Phase 14: Testing        | 2 weeks   | All phases   | Critical |
| Phase 15: Deployment     | 1-2 weeks | All phases   | Critical |

**Total Estimated Duration: 20-28 weeks (5-7 months)**

### Parallel Execution Opportunities

Some phases can be executed in parallel with proper team allocation:

```
Week 1-3:   Phase 1 (Foundation)
Week 3-5:   Phase 2 (Templates) + Phase 6 (Uploads) [parallel]
Week 4-7:   Phase 3 (Card Creation)
Week 6-8:   Phase 5 (Payments) [parallel with Phase 3]
Week 7-9:   Phase 4 (Portfolio Pages)
Week 8-10:  Phase 11 (Public Pages) + Phase 12 (QR/NFC) [parallel]
Week 9-11:  Phase 7 (Analytics) + Phase 8 (Custom Requests) [parallel]
Week 10-12: Phase 9 (Notifications) + Phase 13 (Settings) [parallel]
Week 11-14: Phase 10 (Admin Panel)
Week 14-16: Phase 14 (Testing)
Week 16-18: Phase 15 (Deployment)

**Optimized Duration: 16-18 weeks (4-4.5 months)**
```

---

## MVP Definition

### MVP Scope (First Release)

Focus on core functionality to validate the product:

**Include:**

- [x] Phase 1: Foundation & Auth
- [x] Phase 2: Template System (3-4 Basic templates)
- [x] Phase 3: Card Creation (simplified)
- [x] Phase 4: Portfolio Pages
- [x] Phase 5: Basic Payment (Pro upgrade only)
- [x] Phase 6: File Uploads
- [x] Phase 11: Landing Page
- [x] Phase 12: QR Codes
- [x] Phase 15: Deployment

**Defer to V2:**

- [ ] Phase 7: Analytics (basic scan counts only in MVP)
- [ ] Phase 8: Custom Requests
- [ ] Phase 9: Advanced Notifications
- [ ] Phase 10: Full Admin Panel (minimal admin in MVP)

**MVP Timeline: 10-12 weeks**

---

## Success Criteria

### Launch KPIs

- [ ] 100+ signups in first month
- [ ] 50% of signups create at least one card
- [ ] 10% Basic → Pro conversion rate
- [ ] <500ms portfolio page load time
- [ ] 99% uptime

### Technical Success Criteria

- [ ] All acceptance criteria from requirements pass
- [ ] Lighthouse score >90 for portfolio pages
- [ ] Zero critical security vulnerabilities
- [ ] <200ms API response times (p95)

---

## Risk Mitigation

| Risk                    | Impact | Mitigation                                       |
| ----------------------- | ------ | ------------------------------------------------ |
| Stripe India compliance | High   | Early Stripe account setup, RBI compliance check |
| Template complexity     | Medium | Start with simpler templates, iterate            |
| NFC hardware complexity | Medium | Focus on QR first, NFC as documentation          |
| Scaling issues          | Medium | Implement caching early, use CDN                 |
| Payment failures        | High   | Robust webhook handling, retry logic             |

---

## Next Steps

1. **Review this plan** and confirm priorities
2. **Set up development environment** (Phase 1.1)
3. **Create database schema** and run migrations
4. **Begin authentication implementation**

Ready to proceed with Phase 1 when confirmed!
