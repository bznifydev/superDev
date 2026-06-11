# SaaS Idea Evaluator - Complete Setup Guide

## Prerequisites

- Node.js 18+ (with npm or yarn)
- PostgreSQL database (local or cloud: Supabase, Neon, Railway)
- Auth0 account (free tier available at auth0.com)
- Git for version control

---

## Step 1: Clone & Install Dependencies

```bash
# Clone repository
git clone <your-repo-url>
cd saas-idea-evaluator

# Install dependencies
npm install
# or
yarn install
```

---

## Step 2: Set Up Auth0

### 2.1 Create Auth0 Tenant

1. Sign up at [auth0.com](https://auth0.com)
2. Create a new tenant (e.g., `saas-idea-evaluator`)
3. Go to **Settings** > copy your **Domain** and **Client ID**

### 2.2 Create Auth0 Application

1. Navigate to **Applications** > **Applications** (left sidebar)
2. Click **Create Application** > select "Regular Web Application"
3. Name it "SaaS Idea Evaluator"
4. Go to **Settings** tab and configure:

   **Allowed Callback URLs:**
   ```
   http://localhost:3000/api/auth/callback
   https://yourdomain.com/api/auth/callback
   ```

   **Allowed Logout URLs:**
   ```
   http://localhost:3000
   https://yourdomain.com
   ```

   **Allowed Web Origins:**
   ```
   http://localhost:3000
   https://yourdomain.com
   ```

5. Scroll down and copy **Client ID** and **Client Secret**

### 2.3 Create Auth0 Management API Access

1. Go to **APIs** > **Auth0 Management API**
2. Click **Machine to Machine Applications** tab
3. Create a new app (or use existing)
4. In **Permissions**, grant: `read:organizations`, `create:organizations`, `update:organizations`

### 2.4 (Optional) Enable Organizations Feature

1. Go to **Settings** > **Organizations** tab
2. Toggle **Enable Organizations**
3. This enables multi-tenant organization management at the Auth0 level

---

## Step 3: Set Up PostgreSQL Database

### Option A: Local PostgreSQL

```bash
# Install PostgreSQL (macOS with Homebrew)
brew install postgresql

# Start PostgreSQL
brew services start postgresql

# Create database
createdb saas_idea_evaluator

# Get connection string
echo "postgresql://$(whoami):@localhost:5432/saas_idea_evaluator"
```

### Option B: Cloud Database (Recommended)

**Using Supabase (Free tier):**
1. Sign up at [supabase.com](https://supabase.com)
2. Create new project
3. Go to **Settings** > **Database** > copy **Connection String** (URI)
4. Use the URI in your `.env.local`

**Using Neon (Free tier):**
1. Sign up at [neon.tech](https://neon.tech)
2. Create new project
3. Copy the **Connection String** from the dashboard
4. Use in `.env.local`

---

## Step 4: Configure Environment Variables

1. Copy the `.env.example` file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` with your values:

   ```env
   # Auth0 Configuration
   NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain.auth0.com
   NEXT_PUBLIC_AUTH0_CLIENT_ID=your_auth0_client_id
   AUTH0_CLIENT_SECRET=your_auth0_client_secret
   AUTH0_BASE_URL=http://localhost:3000
   AUTH0_SECRET=$(openssl rand -hex 32)  # Generate with: openssl rand -hex 32
   
   # Database
   DATABASE_URL=postgresql://user:password@localhost:5432/saas_idea_evaluator
   
   # Admin Email(s) - comma separated
   ADMIN_EMAILS=your-email@example.com,another-admin@example.com
   
   # Optional: Stripe Integration
   # STRIPE_SECRET_KEY=sk_test_...
   # STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. Generate `AUTH0_SECRET`:
   ```bash
   openssl rand -hex 32
   ```
   Copy the output and paste into `.env.local`

---

## Step 5: Initialize Database

### 5.1 Run Prisma Migrations

```bash
# Create initial migration
npm run prisma:migrate dev --name init

# This will:
# 1. Create all tables
# 2. Set up indexes
# 3. Configure relationships
```

### 5.2 Verify Schema

```bash
# Open Prisma Studio to inspect your database
npm run prisma:studio
```

This opens a web UI at `http://localhost:5555` where you can view and manage data.

---

## Step 6: Install & Run Dev Server

### 6.1 Install Dependencies (if not done yet)

```bash
npm install @auth0/nextjs-auth0 @prisma/client prisma axios zustand recharts date-fns tailwindcss
```

### 6.2 Start Development Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

### 6.3 Verify Setup

1. Visit `http://localhost:3000` - should see landing page (TBD)
2. Click **Login** - should redirect to Auth0
3. Complete signup with test credentials
4. After login, should redirect back to dashboard

---

## Step 7: Test API Endpoints

### 7.1 Using cURL or Postman

**Get your authentication token:**
1. After logging in, open browser DevTools > **Application** tab
2. Look for cookie named `appSession`
3. Copy the value (or use Auth0 token from session storage)

**Test Evaluation Submission:**
```bash
curl -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -H "Cookie: appSession=<your-token>" \
  -d '{
    "ideaDescription": "An AI receptionist for HVAC contractors in the US",
    "targetCustomers": "Small HVAC service companies (5-50 employees)",
    "targetRegion": "US",
    "businessModel": "$99/month subscription per company",
    "currentStage": "prototype",
    "existingResults": "10 signups on landing page"
  }'
```

**Test Get Evaluations:**
```bash
curl -X GET http://localhost:3000/api/evaluations \
  -H "Cookie: appSession=<your-token>"
```

**Test Admin Dashboard (admin only):**
```bash
curl -X GET http://localhost:3000/api/admin/dashboard \
  -H "Cookie: appSession=<your-token>"
```

---

## Step 8: Deployment

### Option A: Vercel (Recommended for Next.js)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

During setup:
1. Connect GitHub repository
2. Vercel auto-detects Next.js
3. Add environment variables from `.env.local`
4. Deploy automatically on git push

### Option B: Self-Hosted (Docker)

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t saas-evaluator .
docker run -p 3000:3000 \
  -e DATABASE_URL=... \
  -e AUTH0_DOMAIN=... \
  -e AUTH0_CLIENT_ID=... \
  saas-evaluator
```

### Option C: Other Platforms

- **Netlify**: Supports Next.js with serverless functions
- **Railway**: Full-stack deployment with PostgreSQL
- **Render**: Simple PaaS for Node.js apps
- **Heroku**: (legacy but still available)

---

## Step 9: Post-Deployment

### 9.1 Update Auth0 Callbacks

Once deployed, update Auth0 application settings:

1. Go to Auth0 dashboard
2. **Applications** > Your app > **Settings**
3. Update callback URLs to production domain:
   ```
   https://yourdomain.com/api/auth/callback
   ```

### 9.2 Enable HTTPS

All modern platforms (Vercel, Netlify, Railway) provide free SSL certificates.

### 9.3 Set Up Custom Domain

1. Verify domain ownership (DNS records)
2. Configure DNS provider with platform's nameservers
3. Enable SSL/TLS

---

## Troubleshooting

### "Unauthorized" when calling API

**Cause:** Auth0 session expired or missing
**Solution:**
- Clear browser cache and cookies
- Log out and back in
- Check Auth0 configuration in `.env.local`

### Database connection error

**Cause:** `DATABASE_URL` is invalid or database is down
**Solution:**
```bash
# Test connection
psql $DATABASE_URL -c "SELECT version();"
```

### Migration fails

**Cause:** Schema mismatch or permission issue
**Solution:**
```bash
# Reset database (WARNING: DELETES ALL DATA)
npm run prisma:migrate reset

# Or manually drop and recreate
dropdb saas_idea_evaluator
createdb saas_idea_evaluator
npm run prisma:migrate deploy
```

### Auth0 login redirect fails

**Cause:** Callback URLs not configured
**Solution:**
1. Go to Auth0 dashboard
2. **Applications** > Your app > **Settings**
3. Verify all three callback URLs are listed (Callback, Logout, Web Origins)
4. Restart dev server: `npm run dev`

---

## Next: Frontend Development

After backend is running:

1. **Landing Page** - Hero, form, examples, FAQ sections
2. **Client Dashboard** - View evaluations, submit new ideas, analytics
3. **Admin Dashboard** - KPIs, organization management, activity logs
4. **Design System** - Tailwind CSS, component library, animations

See `BACKEND_ARCHITECTURE.md` for API details.

---

## Support & Resources

- **Auth0 Docs**: https://auth0.com/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js Docs**: https://nextjs.org/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **Supabase Docs**: https://supabase.com/docs

Good luck building! 🚀
