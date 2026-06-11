# SaaS Idea Evaluator

A full-stack SaaS platform for evaluating service/SaaS ideas targeting US and EU markets. The app analyzes ideas using structured criteria (Market Validation, Customer Acceptance, Service Strength, etc.) and returns detailed scores, insights, and recommendations.

**Built with:** Next.js 14 | TypeScript | Prisma | PostgreSQL | Auth0 | Tailwind CSS

---

## Features

### Core Functionality

✅ **AI-Powered Idea Evaluation Engine**
- 6-dimension analysis framework (Market Validation, Customer Acceptance, Service Strength, Demand Viability, Regulatory Fit, Operational Health)
- Scoring 0-100 with labels (Strong / Medium / Weak)
- Detailed commentary for each dimension
- Strengths, risks, and actionable next steps

✅ **Multi-Tenant Architecture**
- Each customer is a separate organization with data isolation
- Users can have roles: owner, admin, member
- Role-based access control (RBAC)

✅ **Client Dashboard**
- View history of all submitted ideas
- Filter and sort by date, score, or label
- Analytics: trends over time, score distribution, dimension breakdowns
- Submit new ideas for evaluation
- Team management and account settings

✅ **SaaS Admin Dashboard** (Platform Owner)
- Overview KPIs: total organizations, active users, evaluations
- Organization management: status, plan, user counts
- Analytics on idea evaluations (distribution, trends by region)
- Activity audit log
- Billing overview (if integrated with Stripe)

✅ **Secure Authentication**
- Auth0 integration for email/password and social login (Google, etc.)
- JWT-based session management
- Multi-tenant organization support

✅ **Modern Landing Page** (In Progress)
- Hero section with call-to-action
- How-it-works section
- Sample evaluation results
- FAQ section
- Modern, non-traditional design with creamy background and vibrant accents

---

## Project Structure

```
saas-idea-evaluator/
├── app/
│   ├── api/
│   │   ├── auth/                    # Auth0 login/logout/callback
│   │   ├── evaluations/             # POST new evaluation, GET user's evaluations
│   │   ├── admin/
│   │   │   ├── dashboard/           # Admin KPIs and overview
│   │   │   └── organizations/       # Admin manage organizations
│   │   └── client/
│   │       ├── organization/        # Client org settings
│   │       └── analytics/           # Client analytics data
│   ├── dashboard/                   # Client dashboard page
│   ├── admin/                       # Admin dashboard page
│   └── page.tsx                     # Landing page (home)
├── lib/
│   ├── evaluationEngine.ts          # Core evaluation logic
│   ├── auth0-config.ts              # Auth0 configuration
│   └── utils.ts                     # Utility functions
├── prisma/
│   └── schema.prisma                # Database schema (6 models)
├── middleware.ts                    # Request auth verification
├── next.config.js                   # Next.js configuration
├── tsconfig.json                    # TypeScript configuration
├── package.json                     # Dependencies
├── .env.example                     # Environment template
├── BACKEND_ARCHITECTURE.md          # Detailed architecture docs
└── SETUP_GUIDE.md                   # Complete setup instructions
```

---

## Architecture Overview

### Backend Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | Next.js 14 | Full-stack React framework with API routes |
| **Language** | TypeScript | Type-safe development |
| **Database** | PostgreSQL | Multi-tenant data storage |
| **ORM** | Prisma | Type-safe database access |
| **Auth** | Auth0 | Authentication & organization management |
| **Charts** | Recharts | Data visualization for analytics |
| **Styling** | Tailwind CSS | Utility-first CSS framework |

### Database Schema

**6 Core Models:**
1. **Organization** - Multi-tenant container for each customer
2. **User** - Individual users with roles (owner/admin/member)
3. **Evaluation** - Submitted ideas with complete evaluation results
4. **ActivityLog** - Audit trail for compliance

See `BACKEND_ARCHITECTURE.md` for detailed schema documentation.

### API Routes

**Authentication:** `/api/auth/*` (Auth0 integration)

**Client APIs:**
- `POST /api/evaluations` - Submit idea for evaluation
- `GET /api/evaluations` - Fetch user's evaluations
- `GET /api/client/organization` - Org settings & users
- `PATCH /api/client/organization` - Update org settings
- `GET /api/client/analytics` - Analytics data for charts

**Admin APIs (Platform Owner):**
- `GET /api/admin/dashboard` - KPIs and overview
- `GET /api/admin/organizations` - List all organizations
- `PATCH /api/admin/organizations/:id` - Update org status/plan

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud: Supabase, Neon, Railway)
- Auth0 account (free at auth0.com)

### Quick Start (5 minutes)

1. **Clone repository:**
   ```bash
   git clone <your-repo>
   cd saas-idea-evaluator
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your Auth0 & database credentials
   ```

4. **Initialize database:**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Run dev server:**
   ```bash
   npm run dev
   ```

6. **Open browser:** Visit `http://localhost:3000`

For detailed setup instructions, see `SETUP_GUIDE.md`.

---

## API Usage Examples

### Submit Idea for Evaluation

```bash
curl -X POST http://localhost:3000/api/evaluations \
  -H "Content-Type: application/json" \
  -d '{
    "ideaDescription": "An AI receptionist for HVAC contractors",
    "targetCustomers": "Small HVAC service companies in the US",
    "targetRegion": "US",
    "businessModel": "$99/month subscription per company",
    "currentStage": "prototype",
    "existingResults": "10 signups on landing page"
  }'
```

**Response:**
```json
{
  "idea_summary": "An AI receptionist solution targeting small HVAC contractors...",
  "market_validation": {
    "score": 82,
    "label": "Strong",
    "comment": "Strong market demand signals identified..."
  },
  "customer_acceptance": { ... },
  "service_strength": { ... },
  "demand_viability": { ... },
  "regulatory_fit": { ... },
  "operational_health": { ... },
  "overall": {
    "score": 76,
    "label": "Strong Idea with Good Potential",
    "verdict_comment": "A solid SaaS concept with real market demand..."
  },
  "main_strengths": [ ... ],
  "main_risks": [ ... ],
  "recommended_next_steps": [ ... ],
  "landing_page_structure": [ ... ],
  "ui_copy": { ... },
  "design_notes": [ ... ],
  "admin_dashboard_structure": [ ... ],
  "client_dashboard_structure": [ ... ],
  "auth_notes": [ ... ]
}
```

---

## Evaluation Criteria

The evaluation engine scores ideas across 6 dimensions:

### 1. Market Validation (30% weight)
- Problem intensity and frequency
- Search/demand signals
- Existing workarounds
- TAM/SAM potential

### 2. Customer Acceptance (15% weight)
- ICP clarity
- Product-market fit signals
- Time-to-first-value
- Willingness to pay

### 3. Service Strength (15% weight)
- Value proposition clarity
- Niche focus
- ROI clarity
- Competitive differentiation

### 4. Demand Viability (25% weight)
- Willingness/ability to pay
- Acquisition channels
- LTV/CAC dynamics
- Recurring revenue potential

### 5. Regulatory Fit (8% weight)
- GDPR & data privacy compliance
- TCPA & communication rules
- Cultural norms for US/EU

### 6. Operational Health (7% weight)
- Technical feasibility
- Integration potential
- Gross margins
- Onboarding scalability

---

## Deployment

### Vercel (Recommended)

```bash
vercel
```

During setup, add environment variables from `.env.local`.

### Other Platforms

- **Netlify**: Full-stack deployment with serverless
- **Railway**: PaaS with PostgreSQL included
- **Render**: Simple Node.js deployment
- **Docker**: Self-hosted containerization

See `SETUP_GUIDE.md` > Step 8 for detailed deployment instructions.

---

## Environment Variables

**Required:**
- `NEXT_PUBLIC_AUTH0_DOMAIN` - Auth0 domain
- `NEXT_PUBLIC_AUTH0_CLIENT_ID` - Auth0 client ID
- `AUTH0_CLIENT_SECRET` - Auth0 secret (keep private!)
- `AUTH0_BASE_URL` - Your app's base URL
- `AUTH0_SECRET` - Session encryption key
- `DATABASE_URL` - PostgreSQL connection string
- `ADMIN_EMAILS` - Comma-separated admin email addresses

**Optional (for future features):**
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- SendGrid: `SENDGRID_API_KEY`
- Analytics: `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_POSTHOG_KEY`

See `.env.example` for full list.

---

## Development

### Scripts

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm start             # Run production build
npm run lint          # Run ESLint
npm run prisma:studio # Open Prisma Studio (database UI)
npm run prisma:migrate # Create new migration
```

### Database Management

```bash
# Open Prisma Studio (database browser)
npx prisma studio

# Create migration
npx prisma migrate dev --name your_migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Generate Prisma client
npx prisma generate
```

---

## Testing

Currently, the project includes:
- ✅ Evaluation engine logic (heuristic-based)
- ✅ API endpoints (Auth0 protected)
- ✅ Database schema (Prisma)

**TODO:**
- Unit tests for evaluation engine edge cases
- Integration tests for API endpoints
- E2E tests for auth flow and dashboard features

---

## Documentation

- **BACKEND_ARCHITECTURE.md** - Technical architecture, schemas, endpoints
- **SETUP_GUIDE.md** - Step-by-step setup with Auth0, database, deployment
- **This README.md** - Project overview and quick start

---

## Roadmap

### Phase 1: Backend ✅ (Current)
- [x] Evaluation engine logic
- [x] Database schema (Prisma + PostgreSQL)
- [x] API endpoints (evaluations, analytics)
- [x] Auth0 integration
- [x] Admin dashboard APIs

### Phase 2: Frontend (In Progress)
- [ ] Landing page (hero, form, FAQ, testimonials)
- [ ] Client dashboard (evaluations list, analytics, submit form)
- [ ] Admin dashboard (KPIs, org management)
- [ ] Modern design system (Tailwind + custom components)
- [ ] Mobile responsive design

### Phase 3: Features
- [ ] Stripe billing integration
- [ ] Email notifications (SendGrid)
- [ ] Advanced analytics (PostHog, Mixpanel)
- [ ] Bulk evaluation import
- [ ] PDF report export
- [ ] Team collaboration features
- [ ] Integrations (CRM, calendar, Slack)

### Phase 4: Growth
- [ ] Marketing website
- [ ] SEO optimization
- [ ] Content marketing (blog, guides)
- [ ] Partner integrations
- [ ] Enterprise features

---

## Support

### Troubleshooting

**Auth0 login not working?**
- Verify callback URLs in Auth0 dashboard match your app URL
- Check `.env.local` has correct `AUTH0_DOMAIN` and `AUTH0_CLIENT_ID`

**Database connection error?**
- Verify `DATABASE_URL` is correct
- Test connection: `psql $DATABASE_URL -c "SELECT 1"`
- Check PostgreSQL is running

**API returns 401 Unauthorized?**
- Log out and back in to refresh session
- Clear cookies/cache
- Check Auth0 session is valid

See `SETUP_GUIDE.md` > Troubleshooting for more.

---

## License

MIT License - See LICENSE file for details.

---

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Authors

- **Built by:** [Your Name / Team]
- **Designed for:** Service business founders & SaaS entrepreneurs in US/EU markets

---

## Questions?

- 📖 Read the docs: `BACKEND_ARCHITECTURE.md`, `SETUP_GUIDE.md`
- 💬 Open an issue on GitHub
- 📧 Email: support@your-domain.com

---

**Happy building! 🚀**
