# Developer Quick Reference

## Command Cheatsheet

```bash
# Installation & Setup
npm install                           # Install dependencies
cp .env.example .env.local           # Copy env template
npx prisma migrate dev --name init   # Create initial migration

# Development
npm run dev                           # Start dev server (localhost:3000)
npx prisma studio                    # Open database browser (localhost:5555)
npm run lint                          # Run ESLint

# Build & Deployment
npm run build                         # Build for production
npm start                             # Run production build

# Database
npx prisma migrate dev --name name    # Create new migration
npx prisma migrate reset              # Reset database (deletes all data)
npx prisma generate                   # Regenerate Prisma client
npx prisma db push                    # Push schema changes (development only)
```

---

## Directory Structure Explained

```
app/
├── api/                     # Next.js API routes (backend)
│   ├── auth/               # Auth0 login/logout/callback handlers
│   ├── evaluations/        # POST new evaluation, GET user's evals
│   ├── admin/
│   │   ├── dashboard/      # Admin overview & KPIs
│   │   └── organizations/  # Admin org management
│   └── client/
│       ├── organization/   # Client org settings
│       └── analytics/      # Client analytics data
├── dashboard/              # Client dashboard page (TSX)
├── admin/                  # Admin dashboard page (TSX)
└── page.tsx               # Landing page (home)

lib/
├── evaluationEngine.ts     # Core evaluation logic (6 dimensions)
├── auth0-config.ts         # Auth0 setup & helpers
└── utils.ts               # Shared utility functions

prisma/
└── schema.prisma          # Database schema (Postgres)
```

---

## File Purposes

| File | Purpose |
|------|---------|
| `app/api/evaluations/route.ts` | POST evaluation, GET user's evaluations |
| `app/api/admin/dashboard/route.ts` | Admin KPIs and overview |
| `app/api/client/analytics/route.ts` | Client analytics (charts data) |
| `lib/evaluationEngine.ts` | Core scoring logic (6 dimensions) |
| `middleware.ts` | Auth validation on all requests |
| `prisma/schema.prisma` | Database schema (6 models) |

---

## Making API Changes

### Add New Endpoint

1. **Create route file** in `app/api/`:
   ```typescript
   // app/api/new-endpoint/route.ts
   import { getSession } from '@auth0/nextjs-auth0';
   import { NextRequest, NextResponse } from 'next/server';
   
   export async function GET(request: NextRequest) {
     const session = await getSession();
     if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
     
     // Your logic here
     return NextResponse.json({ data: ... });
   }
   ```

2. **Test with cURL:**
   ```bash
   curl -X GET http://localhost:3000/api/new-endpoint \
     -H "Cookie: appSession=<your-token>"
   ```

### Modify Evaluation Logic

1. **Edit** `lib/evaluationEngine.ts`
2. **Update the scoring** in the relevant `evaluate*` function
3. **Test** by submitting an idea and checking the response

---

## Database Changes

### Add New Field

1. **Update** `prisma/schema.prisma`:
   ```prisma
   model Evaluation {
     // existing fields...
     newField String?  // optional
     // or
     newField String   // required
   }
   ```

2. **Create migration:**
   ```bash
   npx prisma migrate dev --name add_new_field
   ```

3. **Use in API:**
   ```typescript
   const eval = await prisma.evaluation.create({
     data: {
       // ...existing fields...
       newField: "value"
     }
   });
   ```

### Add New Table/Model

1. **Add model** in `prisma/schema.prisma`:
   ```prisma
   model MyNewModel {
     id        String  @id @default(cuid())
     name      String
     createdAt DateTime @default(now())
   }
   ```

2. **Create migration:**
   ```bash
   npx prisma migrate dev --name create_my_new_model
   ```

3. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

---

## Authentication Flow

```
User visits app
    ↓
Not authenticated → Redirected to Auth0 login page
    ↓
User enters credentials
    ↓
Auth0 validates & redirects to /api/auth/callback
    ↓
@auth0/nextjs-auth0 creates session (appSession cookie)
    ↓
Redirected to dashboard
    ↓
All API calls include appSession cookie
    ↓
Backend validates session with Auth0
    ↓
User can access their organization's data only
```

---

## Organization Isolation (Data Security)

All database queries filter by `organizationId`:

```typescript
// Only fetch evaluations from user's organization
const evals = await prisma.evaluation.findMany({
  where: { organizationId: dbUser.organizationId }
});

// User can only see their org's data
const users = await prisma.user.findMany({
  where: { organizationId: dbUser.organizationId }
});
```

**Key:** User → Organization → Data

---

## Evaluation Engine Walkthrough

```typescript
// Input from user
const idea = {
  ideaDescription: "...",
  targetCustomers: "...",
  targetRegion: "US" | "EU" | "Both",
  businessModel: "...",
  currentStage: "idea_only" | "prototype" | "mvp_users" | "live_paying",
  existingResults?: "..."
}

// Engine scores 6 dimensions
evaluateMarketValidation(idea)      // 0-100
evaluateCustomerAcceptance(idea)    // 0-100
evaluateServiceStrength(idea)       // 0-100
evaluateDemandViability(idea)       // 0-100
evaluateRegulatoryFit(idea)         // 0-100
evaluateOperationalHealth(idea)     // 0-100

// Weighted average
overallScore = 
  0.30 * marketValidation +
  0.15 * customerAcceptance +
  0.15 * serviceStrength +
  0.25 * demandViability +
  0.08 * regulatoryFit +
  0.07 * operationalHealth

// Output
{
  score: 0-100,
  label: "Strong" | "Medium" | "Weak",
  comment: "Explanation...",
  ...more fields
}
```

---

## Common Bugs & Fixes

### "Unauthorized" on API call
- **Cause:** Missing or invalid Auth0 session
- **Fix:** Log out, clear cookies, log back in

### "User not found"
- **Cause:** User in Auth0 but not in database
- **Fix:** First API call auto-creates user in database

### Database migration fails
- **Cause:** Schema conflicts or permission issues
- **Fix:** `npx prisma migrate resolve --rolled-back` then retry

### Prisma out of sync
- **Cause:** Manual database changes without migration
- **Fix:** `npx prisma db push` (dev only) or `npx prisma migrate reset`

---

## Environment Variables Explained

```env
# Public (exposed to browser)
NEXT_PUBLIC_AUTH0_DOMAIN=...        # Auth0 domain for redirects
NEXT_PUBLIC_AUTH0_CLIENT_ID=...     # Auth0 client ID for login

# Private (server-side only)
AUTH0_CLIENT_SECRET=...             # Auth0 secret (never expose!)
AUTH0_BASE_URL=...                  # Your app's URL (used for callbacks)
AUTH0_SECRET=...                    # Session encryption key
DATABASE_URL=...                    # PostgreSQL connection

# Admin
ADMIN_EMAILS=...                    # Comma-separated admin emails
```

---

## Testing an API Endpoint

### Step 1: Get Authentication Token

After logging in, open browser DevTools:
1. Go to **Application** tab
2. Click **Cookies** > `localhost:3000`
3. Find `appSession` cookie
4. Copy the value

### Step 2: Make API Call

```bash
# Replace <TOKEN> with the appSession value from step 1
curl -X GET http://localhost:3000/api/evaluations \
  -H "Cookie: appSession=<TOKEN>"
```

---

## Performance Tips

1. **Database Queries**
   - Use `include` and `select` to fetch only needed fields
   - Add indexes on frequently queried fields (already in schema)

2. **API Responses**
   - Paginate large datasets
   - Compress JSON responses
   - Cache analytics data (use Redis in production)

3. **Frontend** (when building)
   - Use React.memo for expensive components
   - Implement lazy loading for lists
   - Optimize images (use .webp format)

---

## Debugging Tips

### Enable Debug Logs

```typescript
// Add to any file
import debug from 'debug';
const log = debug('app:mymodule');

log('This will print when DEBUG=app:* env var is set');
```

Run with:
```bash
DEBUG=app:* npm run dev
```

### Check Database State

```bash
# Open Prisma Studio
npx prisma studio
```

Then browse tables, check data, run queries.

---

## Useful Resources

- **Prisma Docs:** https://www.prisma.io/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Auth0 Docs:** https://auth0.com/docs
- **TypeScript Docs:** https://www.typescriptlang.org/docs
- **PostgreSQL Docs:** https://www.postgresql.org/docs

---

## Questions?

1. Check `BACKEND_ARCHITECTURE.md` for detailed architecture
2. Check `SETUP_GUIDE.md` for setup troubleshooting
3. Look at existing API routes for patterns to follow
4. Check Prisma schema for database structure

---

Happy coding! 🚀
