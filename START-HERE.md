# Run Company Connect — today

A standalone web app. Employees sign in with their **work email** — no password.
They receive a one-time sign-in link, and land in the employee portal.

---

## 1. Prerequisites
- **Node 20+**
- **Docker** (for Postgres). Or use any hosted Postgres — Neon, Supabase, RDS.

---

## 2. Start it

```bash
cd company-connect

# install
npm install

# environment
cp .env.example .env
npx auth secret            # fills AUTH_SECRET

# ⚠️ Set your real company domain in .env before seeding:
#    SEED_DOMAIN="yourcompany.com"
#    SEED_ADMIN_EMAIL="you@yourcompany.com"

# database + demo content (one command)
docker compose up -d
npx prisma db push
npx prisma db seed

# go
npm run dev
```

Open **http://localhost:3000**.

---

## 3. Sign in as an employee

1. Enter any email at your seeded domain — e.g. `amara@yourcompany.com`.
2. Click **Email me a sign-in link**.
3. **No SMTP configured?** The link prints in your terminal:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  SIGN-IN LINK for amara@yourcompany.com
  (SMTP not configured — paste this into your browser)

  http://localhost:3000/api/auth/callback/nodemailer?token=...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Paste it into the browser. You're in.

- **First-time employees are auto-provisioned as readers** and land on `/home`.
- **The seeded admin** (`SEED_ADMIN_EMAIL`) lands on `/admin/dashboard`.
- Emails outside your domain are **rejected** — nobody from outside the company
  can create an account.

---

## 4. Send real emails (5 minutes)

Any SMTP provider works. Example with Resend:

```env
SMTP_HOST="smtp.resend.com"
SMTP_PORT="587"
SMTP_USER="resend"
SMTP_PASSWORD="re_your_api_key"
EMAIL_FROM="Company Connect <hello@yourcompany.com>"
```

Restart. Links now arrive by email instead of the terminal.
Gmail, SES, Postmark, Mailgun, SendGrid — all identical, just different hosts.

---

## 5. What employees can do today

| Route | What it is |
|---|---|
| `/login` | Email sign-in (magic link) |
| `/home` | Current issue + past issues |
| `/issues/[slug]` | Issue table of contents |
| `/read/[slug]` | The article reader — serif type, scroll progress, reading time |

And what they **cannot** do: reach `/admin/*` (bounced by middleware), see drafts,
see scheduled issues, or see another company's content.

Admins additionally get `/admin/dashboard` with the sidebar, top nav, stats,
and content pipeline.

---

## 6. Deploy (when ready)

1. **Database** — Neon / Supabase / RDS. Put the URL in `DATABASE_URL`.
2. **Run the RLS migration** — `prisma/sql/001_rls_app_role.sql`,
   then point `DATABASE_URL` at `app_user`, **not** the owner. Without this,
   tenant isolation is not enforced at the database.
3. **SMTP** — required in production; magic links must actually send.
4. **Deploy** — `vercel deploy` (or any Node host). Set all `.env` values.
5. Set `APP_URL` and `AUTH_URL` to your real domain.

---

## Troubleshooting

**"That email isn't registered to a company"**
Your email's domain doesn't match `SEED_DOMAIN`. Update `.env`, then
`npx prisma db seed` again.

**No sign-in link appears**
Look at the terminal running `npm run dev`, not the browser. Without SMTP the
link is printed there by design.

**Database connection refused**
`docker compose up -d`, wait ~5 seconds, retry.

**Changed the schema?**
`npx prisma db push` then restart.

---

## What's built vs. not

**Working today:** email sign-in, auto-provisioning, role routing, employee
portal (home → issue → article with reading progress), admin shell + dashboard,
Issues API (list, create, publish with email/Teams fan-out), media upload
signing, health check.

**Not built yet:** the block editor (admins can't author in the UI yet — content
comes from the seed or the API), reactions, bookmarks, comments, polls, search,
analytics charts, AI assistant. Those are the next increments.
