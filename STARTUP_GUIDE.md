# LumiTab - Full Stack Application Startup Guide

## ✅ Pre-Startup Checklist

### Phase 1 Status
- [x] Backend setup complete
- [x] Frontend setup complete  
- [x] Database schema created
- [x] Authentication system implemented
- [x] Seed data created

### Phase 2 Status
- [x] Template service & controller created
- [x] Template routes configured
- [x] Template gallery page created
- [x] Template card & preview components created
- [x] Admin template management endpoints created

## 🚀 Startup Instructions

### 1. Database Setup

```bash
# Navigate to server directory
cd server

# Generate Prisma Client
pnpm exec prisma generate

# Run migrations (creates tables)
pnpm exec prisma migrate deploy

# Seed the database (creates 2 users + 6 templates + 1 demo card)
pnpm db:seed
```

### 2. Start Backend Server

```bash
# In server directory
cd server

# Start development server
pnpm dev
```

**Expected Output:**
```
🚀 Server is running on port 5000
📡 API available at http://localhost:5000/api/v1
🌍 Environment: development
✅ Database connected successfully
```

**Test Backend:**
```bash
# Health check
curl http://localhost:5000/api/v1/health

# Get templates
curl http://localhost:5000/api/v1/templates
```

### 3. Start Frontend Client

```bash
# In new terminal, navigate to client directory
cd client

# Start development server
pnpm dev
```

**Expected Output:**
```
▲ Next.js 16.1.6
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000
```

## 🧪 Testing Communication

### 1. Test Template Gallery (Phase 2)

1. Open browser: `http://localhost:3000/templates`
2. Should see 6 templates (3 Basic + 3 Pro)
3. Search functionality should work
4. Filter by plan should work
5. Click "Preview" on any template to see modal with sample data

### 2. Test Authentication (Phase 1)

**Demo Accounts:**
- **Admin:** admin@lumitab.in / admin123456
- **Demo User:** demo@lumitab.in / demo123456

#### Login Test:
1. Go to `http://localhost:3000/login`
2. Login with demo credentials
3. Should redirect to `/dashboard`
4. Check browser console for auth token

#### Signup Test:
1. Go to `http://localhost:3000/signup`
2. Create new account
3. Should auto-login and redirect to dashboard

#### Password Reset Test:
1. Go to `http://localhost:3000/forgot-password`
2. Enter email (check server logs for reset link)
3. Use link to reset password

### 3. Test Template API (Backend)

```bash
# Get all templates
curl http://localhost:5000/api/v1/templates

# Get featured templates
curl http://localhost:5000/api/v1/templates/featured

# Get template by slug
curl http://localhost:5000/api/v1/templates/minimal-portfolio

# Get template preview
curl http://localhost:5000/api/v1/templates/minimal-portfolio/preview
```

### 4. Test Protected Routes

```bash
# Try to access admin route without auth (should be 401)
curl http://localhost:5000/api/v1/admin/templates

# Login first
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lumitab.in","password":"admin123456"}'

# Use the accessToken from response
curl http://localhost:5000/api/v1/admin/templates \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 📊 Verification Checklist

### Backend (Port 5000)

- [ ] `/api/v1/health` returns success
- [ ] `/api/v1/templates` returns array of 6 templates
- [ ] `/api/v1/templates/featured` returns featured templates
- [ ] `/api/v1/templates/:slug` returns single template
- [ ] `/api/v1/templates/:slug/preview` returns preview data
- [ ] `POST /api/v1/auth/register` creates new user
- [ ] `POST /api/v1/auth/login` returns tokens
- [ ] `POST /api/v1/auth/logout` clears session
- [ ] `GET /api/v1/auth/me` returns user (when authenticated)
- [ ] CORS allows requests from `http://localhost:3000`

### Frontend (Port 3000)

- [ ] Landing page loads (`/`)
- [ ] Templates gallery loads (`/templates`)
- [ ] Template cards display thumbnails
- [ ] Plan badges show correctly
- [ ] Search filters templates
- [ ] Plan filter works (All/Basic/Pro/Custom)
- [ ] Preview modal shows sample data
- [ ] Login page works (`/login`)
- [ ] Signup page works (`/signup`)
- [ ] Forgot password page works (`/forgot-password`)
- [ ] Reset password page works (`/reset-password?token=xxx`)
- [ ] Email verification page works (`/verify-email?token=xxx`)
- [ ] Dashboard loads (`/dashboard`) when logged in
- [ ] Protected routes redirect to login when not authenticated

### Integration Tests

- [ ] Frontend can fetch templates from backend
- [ ] Login flow works end-to-end
- [ ] Auth token persists in localStorage
- [ ] Token refresh works automatically
- [ ] CORS headers present in API responses
- [ ] Error messages display correctly
- [ ] Loading states work properly

## 🐛 Troubleshooting

### Backend won't start

**Error: "Cannot find module '@prisma/client'"**
```bash
cd server
pnpm exec prisma generate
```

**Error: "Database connection failed"**
- Check PostgreSQL is running
- Verify DATABASE_URL in `.env.local`
- Test connection: `pnpm exec prisma db pull`

**Error: "Port 5000 already in use"**
```bash
# Kill process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env.local
```

### Frontend won't start

**Error: "Module not found"**
```bash
cd client
pnpm install
```

**Error: "API requests failing"**
- Check `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1`
- Verify backend is running
- Check browser Network tab for CORS errors

### Database Issues

**"Migration failed"**
```bash
# Reset database
cd server
pnpm exec prisma migrate reset
pnpm db:seed
```

**"Seed script fails"**
- Check database is empty first
- Verify all .env variables are set
- Run migrations before seeding

## 📝 Environment Variables

### Server (.env.local)
```env
NODE_ENV=development
PORT=5000
API_VERSION=v1
DATABASE_URL="postgresql://postgres:root@localhost:5432/lumitab?schema=public"
JWT_ACCESS_SECRET=dev-access-secret-change-in-production
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### Client (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🎯 Next Steps After Verification

Once both servers are running and communicating:

1. **Test the full user flow:**
   - Sign up → Login → View Templates → Preview Template
   
2. **Test admin features:**
   - Login as admin → Access admin routes (Phase 10)
   
3. **Prepare for Phase 3:**
   - Card creation flow
   - Card CRUD operations
   - Card editor

## 📞 Support

If issues persist:
1. Check server logs in terminal
2. Check browser console for errors
3. Verify all dependencies installed
4. Ensure database is running and migrated
5. Confirm environment variables are correct
