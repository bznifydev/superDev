# SaaS Idea Evaluator - Backend Architecture

## Overview

This is a multi-tenant SaaS application built with **Next.js 14**, **Prisma ORM**, and **Auth0** for authentication and organization management. The backend provides APIs for:

- **Idea Evaluation Engine**: Analyzes service/SaaS ideas for US/EU markets
- **Multi-Tenant Organization Management**: Supports multiple client organizations with role-based access
- **Admin Dashboard APIs**: Platform owner can monitor KPIs, organizations, and evaluations
- **Client Dashboard APIs**: Each customer can manage their evaluations, team, and analytics

---

## Architecture Components

### 1. **Authentication & Authorization (Auth0)**

**Multi-Tenant Organization Model:**
- Each client company is an Auth0 organization
- Users are assigned roles: `owner`, `admin`, or `member`
- Role-based access control (RBAC) enforced at the API level

**Session Management:**
- JWT tokens from Auth0 include role and organization claims
- Backend middleware validates these on every protected request
- Sessions expire after 24 hours (configurable)

**Admin Access:**
- Platform owner has a separate Auth0 application
- Admin email addresses listed in `ADMIN_EMAILS` env variable
- Separate API routes (`/api/admin/*`) for admin-only access

---

### 2. **Database Schema (Prisma PostgreSQL)**

**Core Models:**

#### `Organization`
- Multi-tenant container for each customer
- Fields: `id`, `auth0Id`, `name`, `region` (US/EU), `plan`, `status`
- Relations: `users[]`, `evaluations[]`
- Used to isolate data across tenants

#### `User`
- Represents a person with access to the app
- Fields: `id`, `auth0Id`, `email`, `organizationId`, `role`, `createdAt`
- Relations: belongs to one `Organization`
- Role hierarchy: `owner` > `admin` > `member`

#### `Evaluation`
- Stores submitted SaaS ideas and their complete evaluation results
- Input fields: `ideaDescription`, `targetCustomers`, `targetRegion`, `businessModel`, `currentStage`, `existingResults`
- Output fields: 6 dimension scores (Market Validation, Customer Acceptance, Service Strength, Demand Viability, Regulatory Fit, Operational Health)
- Analysis fields: `mainStrengths[]`, `mainRisks[]`, `recommendedNextSteps[]` (stored as JSON)
- UI/Design specifications: `landingPageStructure`, `uiCopy`, `designNotes` (stored as JSON)
- Dashboard specifications: `adminDashboardStructure`, `clientDashboardStructure`, `authNotes` (stored as JSON)
- Relations: belongs to one `Organization`

#### `ActivityLog`
- Audit trail for admin dashboard and compliance
- Fields: `id`, `organizationId`, `userId`, `action`, `description`, `metadata`, `createdAt`
- Actions: `login`, `evaluation_created`, `user_added`, `org_updated`, etc.

---

### 3. **Evaluation Engine** (`lib/evaluationEngine.ts`)

**Purpose:** Analyzes user-submitted SaaS ideas using structured criteria for US/EU service markets.

**Evaluation Dimensions (0-100 scoring):**

1. **Market Validation** (30% weight)
   - Checks: problem intensity, frequency, demand signals, workarounds, TAM/SAM
   - Scores based on keywords (pain points, high-frequency problems, service business relevance)

2. **Customer Acceptance** (15% weight)
   - Checks: ICP clarity, early metrics, time-to-value, willingness to pay
   - Boosts score for product maturity (MVP > prototype > idea only)

3. **Service Strength** (15% weight)
   - Checks: value proposition clarity, niche focus, ROI, competitive differentiation
   - Penalizes generic AI solutions; rewards specialization

4. **Demand Viability** (25% weight)
   - Checks: willingness/ability to pay, acquisition channels, LTV/CAC, recurring revenue, usage frequency
   - Favors subscription/recurring models; rewards expansion potential

5. **Regulatory Fit** (8% weight)
   - Checks: GDPR, data privacy, TCPA, communication rules, cultural norms
   - Default high score; penalties for health, financial, or minor-related concerns

6. **Operational Health** (7% weight)
   - Checks: technical feasibility, integrations, margins, onboarding burden
   - Scores integration mentions, automation potential, cloud-native signals

**Output:** Complete JSON evaluation with scores, labels, commentary, strengths, risks, and next steps.

---

### 4. **API Endpoints**

#### **Public / Landing Page**
- `GET /` - Landing page (public)
- `POST /api/auth/login` - Auth0 login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/callback` - Auth0 callback

#### **Idea Evaluations** (Client)
- `POST /api/evaluations` - Submit new idea for evaluation
  - Input: `ideaDescription`, `targetCustomers`, `targetRegion`, `businessModel`, `currentStage`, `existingResults?`
  - Output: Full evaluation JSON
  - Auth: Required
  - Organization: Data isolated to authenticated user's organization

- `GET /api/evaluations` - Fetch all evaluations for user's organization
  - Supports pagination (limit 50)
  - Returns parsed evaluation objects with all JSON fields

#### **Client Dashboard - Organization** (Client)
- `GET /api/client/organization` - Fetch org details, users, subscription info
- `PATCH /api/client/organization` - Update org name/region (owner/admin only)

#### **Client Dashboard - Analytics** (Client)
- `GET /api/client/analytics` - Fetch trends, score distribution, dimension averages, regional breakdown
  - Used for charts: line chart (trends), pie chart (score distribution), radar chart (dimensions), bar chart (regions)

#### **Admin Dashboard** (Admin Only)
- `GET /api/admin/dashboard` - Overview KPIs, recent evaluations, organization plan breakdown, activity feed
- `GET /api/admin/organizations` - List all organizations with user/evaluation counts
- `PATCH /api/admin/organizations/:id` - Update org status or plan (admin only)

---

### 5. **Middleware & Security**

**`middleware.ts`**
- Validates authentication on all protected routes
- Allows public routes (landing page, auth callbacks)
- Integrates with `@auth0/nextjs-auth0` for session management

**Per-Route Security:**
- All data endpoints verify authenticated session exists
- Organization endpoints verify user belongs to that organization
- Admin endpoints verify email is in `ADMIN_EMAILS` list
- Database queries filter by `organizationId` to ensure data isolation

---

### 6. **Environment Variables**

**Required for deployment:**

```env
# Auth0
NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your_client_id
AUTH0_CLIENT_SECRET=your_client_secret
AUTH0_BASE_URL=https://yourdomain.com
AUTH0_SECRET=generated_secret_key

# Database
DATABASE_URL=postgresql://user:pass@host:port/dbname

# Admin Access
ADMIN_EMAILS=admin@company.com,another@admin.com

# Optional: Stripe (for billing)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

### 7. **Error Handling**

- **401 Unauthorized**: Missing or invalid Auth0 session
- **403 Forbidden**: User lacks required role or organization access
- **404 Not Found**: Resource doesn't exist
- **400 Bad Request**: Missing or invalid input fields
- **500 Internal Server Error**: Server-side failures (logged to console)

All errors return JSON: `{ error: "message" }`

---

### 8. **Scalability Considerations**

**Current Design:**
- Multi-tenant with strict organization isolation (row-level security via `organizationId`)
- Prisma client handles connection pooling
- JSON fields for flexible, extensible evaluation output

**Future Optimizations:**
- Add database indexes on `organizationId` and `createdAt` (already defined in schema)
- Implement caching layer (Redis) for admin KPIs and analytics
- Archive old evaluations to separate table for performance
- Horizontal scaling: stateless API design allows load balancing
- Database replication and read replicas for high traffic

---

### 9. **Testing Strategy**

**Unit Tests:**
- `lib/evaluationEngine.ts`: Test scoring logic, edge cases, keyword matching

**Integration Tests:**
- API endpoints: Verify auth, RBAC, data isolation
- Database: Verify constraints, relationships

**E2E Tests:**
- Auth0 login/logout flow
- Evaluation submission and retrieval
- Admin dashboard access and organization management

---

### 10. **Deployment Checklist**

- [ ] Set up PostgreSQL database (Supabase, Neon, Railway, etc.)
- [ ] Create Auth0 tenant and applications (client + admin)
- [ ] Generate `AUTH0_SECRET` and configure callback URLs
- [ ] Set `ADMIN_EMAILS` environment variable
- [ ] Run `prisma migrate deploy` to apply schema
- [ ] Deploy Next.js app (Vercel, Netlify, or self-hosted)
- [ ] Configure Auth0 organization feature (optional but recommended for multi-tenant)
- [ ] Set up monitoring/logging (Sentry, LogRocket, etc.)
- [ ] Configure custom domain and SSL

---

## Next Steps

1. **Frontend Implementation**: Create landing page, client dashboard, and admin dashboard UI (React components)
2. **Billing Integration**: Add Stripe for subscription management
3. **Email Notifications**: Send evaluation results and onboarding emails (SendGrid)
4. **Analytics**: Track usage patterns, evaluation trends, and adoption metrics
5. **Improvements**: Refine evaluation engine based on real user feedback
