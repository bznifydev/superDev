# Quick Start Guide - Deploy in 10 Minutes

## 1. Clone & Install (1 min)

```bash
cd your-project
npm install
```

## 2. Create Auth0 App (2 min)

1. Go to [auth0.com](https://auth0.com) → sign up
2. Create new tenant (e.g., "saas-evaluator")
3. Go to **Applications** → Create app → "Regular Web Application"
4. Copy **Domain** and **Client ID**
5. Go to **Settings** tab → scroll to find **Client Secret** → copy

## 3. Create Database (1 min)

Pick one:

**Option A: Supabase (Free)**
- Go to [supabase.com](https://supabase.com) → create project
- In **Settings** → **Database** → copy **Connection String**

**Option B: Neon (Free)**
- Go to [neon.tech](https://neon.tech) → create project
- Copy **Connection String**

**Option C: Local PostgreSQL**
```bash
createdb saas_idea_evaluator
# Connection: postgresql://user:password@localhost:5432/saas_idea_evaluator
```

## 4. Configure Environment (1 min)

Create `.env.local` with your values:

```env
# Auth0
NEXT_PUBLIC_AUTH0_DOMAIN=your-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your_client_id
AUTH0_CLIENT_SECRET=your_client_secret
AUTH0_BASE_URL=http://localhost:3000
AUTH0_SECRET=your_generated_secret_32_chars

# Database
DATABASE_URL=your_connection_string

# Admin Email
ADMIN_EMAILS=your-email@example.com
```

**Generate AUTH0_SECRET:**
```bash
openssl rand -hex 32
```

## 5. Initialize Database (1 min)

```bash
npx prisma migrate dev --name init
```

## 6. Run Dev Server (1 min)

```bash
npm run dev
```

Open **http://localhost:3000** 🎉

## 7. Test It Out (3 min)

1. Click "Get Started" on landing page
2. Sign up with email
3. Submit an idea → should get evaluation
4. Go to `/admin` → see dashboard (if you used your email for ADMIN_EMAILS)
5. Try `/dashboard` → view your evaluations

---

## Deploy to Vercel (Bonus: 1 min)

```bash
npm i -g vercel
vercel
```

During setup:
1. Link GitHub repo
2. Add environment variables (copy from .env.local)
3. Click Deploy

Your site is live! 🚀

---

## Update Auth0 Callbacks (After Deploy)

Once deployed to production URL:

1. Go to Auth0 dashboard
2. **Applications** → Your app → **Settings**
3. Update **Allowed Callback URLs**, **Logout URLs**, and **Web Origins** to your production domain

Example for Vercel:
```
https://your-project.vercel.app/api/auth/callback
```

---

## Important Notes

⚠️ **Never commit .env.local** - it has secrets

✅ **Keep these safe:**
- `AUTH0_CLIENT_SECRET`
- `DATABASE_URL`
- `AUTH0_SECRET`

✅ **Share these (public):**
- `NEXT_PUBLIC_AUTH0_DOMAIN`
- `NEXT_PUBLIC_AUTH0_CLIENT_ID`

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Cannot find module" | Run `npm install` |
| "Database connection error" | Check `DATABASE_URL` is correct |
| "Auth0 redirect failed" | Verify callback URLs match in Auth0 dashboard |
| "Admin access denied" | Check `ADMIN_EMAILS` env var and restart server |
| "Port 3000 already in use" | `npm run dev -- -p 3001` |

---

## Features You Have

✅ **Landing page** - Public marketing site with evaluation form  
✅ **Client dashboard** - Submit ideas, view evaluations  
✅ **Admin dashboard** - Monitor all organizations  
✅ **Evaluation engine** - AI-powered SaaS idea analysis  
✅ **Multi-tenant** - Multiple organizations with data isolation  
✅ **Auth0 integration** - Secure authentication  
✅ **PostgreSQL** - Scalable database  

---

## Next: Customize

- Change colors in `app/page.tsx`, `app/admin/layout.tsx`, `app/dashboard/layout.tsx`
- Update logo text (search for "💡 IdeaEvaluator")
- Add your company name to footer
- Customize evaluation criteria in `lib/evaluationEngine.ts`

---

## Help

- **Setup issues?** Check `SETUP_GUIDE.md`
- **Tech details?** See `BACKEND_ARCHITECTURE.md`
- **Developing?** Read `DEVELOPER_GUIDE.md`
- **Complete overview?** View `PROJECT_COMPLETE.md`

---

**Ready?** Let's build! 🚀
