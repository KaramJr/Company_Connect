# Launch Runbook — from zero to your first published newsletter

Nine steps. Steps 1–3 take about 20 minutes and prove it works on your laptop.
Steps 4–7 put it on the internet. Steps 8–9 are launch day.

Don't skip step 6. It's the one that matters.

---

## STEP 1 — Get it running locally (10 min)

You need **Node 20+** and **Docker**.

```bash
cd company-connect
npm install
cp .env.example .env
npx auth secret            # writes AUTH_SECRET into .env
```

Now open `.env` and set your real company domain:

```env
SEED_DOMAIN="yourcompany.com"
SEED_ADMIN_EMAIL="you@yourcompany.com"
```

This domain is the front door. Anyone with an email at it can sign in; anyone
else is refused.

```bash
docker compose up -d                      # Postgres
npx prisma db push        # create tables
npx prisma db seed                        # your org + you as admin
npm run dev
```

**Checkpoint:** http://localhost:3000 shows a sign-in screen.

---

## STEP 2 — Sign in as yourself (2 min)

1. Enter `you@yourcompany.com`.
2. Look at the **terminal** running `npm run dev` — not your inbox. A boxed
   sign-in link is printed there. (No SMTP configured yet; this is by design.)
3. Paste it into your browser.

You land on `/admin/dashboard` because the seed made you an Owner.

**Now test the boundary.** Sign out, sign in as `someone-else@yourcompany.com`.
They're auto-created as a **reader** and land on `/home`. Try visiting
`/admin/dashboard` — you'll be bounced. That's the consume-only rule working.

---

## STEP 3 — Write and preview your first issue (20 min)

Open **`content/issue.ts`**. This is your newsletter. Edit the title, subtitle,
slug, and articles. Available blocks: `heading`, `text`, `quote`, `callout`,
`image`, `divider`.

```bash
npm run issue:preview     # saves it as a DRAFT — nobody is notified
```

Visit `http://localhost:3000/issues/your-slug` while signed in as admin.
Read it on your phone too (`http://<your-laptop-ip>:3000`). Iterate until it
reads well.

> **Why a file and not a UI?** The visual Block Editor is the next increment.
> This file is the stand-in — same database, same blocks, same reader output.
> When the editor ships, this content is already in the right shape.

---

## STEP 4 — Turn on real email (10 min)

Magic links must actually arrive. Pick any SMTP provider — Resend is fastest:

1. Sign up, verify your sending domain (a couple of DNS records).
2. Add to `.env`:

```env
SMTP_HOST="smtp.resend.com"
SMTP_PORT="587"
SMTP_USER="resend"
SMTP_PASSWORD="re_your_api_key"
EMAIL_FROM="Company Connect <hello@yourcompany.com>"
```

Restart `npm run dev`. Sign in again — the link now arrives by **email**.

**Checkpoint:** you received a sign-in email and it didn't land in spam. If it
did, your sending domain isn't verified. Fix that now, not on launch day.

---

## STEP 5 — Move the database to the cloud (15 min)

Local Docker won't survive deployment. Use **Neon** (free tier is fine to start):

1. Create a project → copy the connection string.
2. Put it in `.env` as `DATABASE_URL`.
3. `npx prisma db push`
4. `npx prisma db seed`

---

## STEP 6 — Lock down tenant isolation ⚠️ (10 min — do not skip)

Postgres **bypasses row-level security for the database owner**. Your app is
currently connecting as the owner, which means every RLS policy we wrote is
doing nothing. Right now, only application code stands between one company's
data and another's.

Run this against your cloud database:

```bash
psql "$DATABASE_URL" -f prisma/sql/001_rls_app_role.sql
```

Then **change `DATABASE_URL` to connect as `app_user`**, not the owner. Verify:

```sql
SELECT rolbypassrls FROM pg_roles WHERE rolname = 'app_user';
-- must return: false
```

If you run one multi-company deployment, this is the difference between a secure
product and a breach waiting to happen. If it's a single internal instance for
your company only, it's still the right default.

---

## STEP 7 — Deploy (15 min)

Vercel is the path of least resistance:

```bash
npx vercel
```

Then in the Vercel dashboard → Settings → Environment Variables, add **all** of
these from your `.env`:

```
DATABASE_URL   AUTH_SECRET   AUTH_URL   APP_URL
SMTP_HOST   SMTP_PORT   SMTP_USER   SMTP_PASSWORD   EMAIL_FROM
```

Set `AUTH_URL` and `APP_URL` to your real domain (`https://connect.yourcompany.com`).
Add the custom domain in Vercel → Domains.

**Set up the notification worker.** Create `vercel.json`:

```json
{ "crons": [{ "path": "/api/jobs/drain", "schedule": "*/5 * * * *" }] }
```

This drains the outbox every 5 minutes, so notifications send reliably and retry
on failure. Without it, queued emails sit unsent.

Vercel authenticates its cron with a bearer token, so add one more environment
variable — set **`CRON_SECRET` to the same value as `AUTH_SECRET`**. Otherwise
the endpoint returns 401 and nothing sends.

**Checkpoint:** visit your domain, sign in with your work email, land on the
admin dashboard.

---

## STEP 8 — Tell employees it exists (the day before)

There is **nothing to install and no account to create**. Send one message:

> **Something new for company updates**
> From Thursday, our newsletter lives at **connect.yourcompany.com**.
> No password — enter your work email, click the link we send you, and you're in.
> First issue lands Thursday morning.

That's the whole onboarding. Employees are auto-provisioned on first sign-in.

---

## STEP 9 — Launch (10 min)

Final read-through of `content/issue.ts`. Then:

```bash
npm run issue:publish
```

This publishes the issue **and** emails every active employee (and posts to
Teams if you set `TEAMS_WEBHOOK_URL`). You'll see:

```
🚀 Published: "July at Acme"
   2 articles → 143 employees
   Sending notifications…
   Live at: https://connect.yourcompany.com/issues/july-2026
```

**In the first hour:** open it on your own phone. Ask two colleagues to confirm
they got the email and can read it. Watch `/api/health` return 200.

---

## Pre-launch checklist

- [ ] Sign-in email arrives, not in spam
- [ ] A non-admin colleague signed in and reached `/home`
- [ ] That colleague **cannot** reach `/admin/dashboard`
- [ ] Issue reads well on a phone
- [ ] `DATABASE_URL` connects as `app_user`, not the owner (Step 6)
- [ ] Cron is draining `/api/jobs/drain`
- [ ] `AUTH_URL` and `APP_URL` point at the real domain
- [ ] You've read the issue out loud once. Typos hide from silent reading.

---

## After launch

**Next issue:** edit `content/issue.ts`, change the `slug`, run
`npm run issue:preview`, then `npm run issue:publish`. That's the loop.

**What to build next, in order:**
1. **Block editor** — so you stop editing TypeScript to write a newsletter.
2. **Reactions + reading analytics** — proof anyone read it. This is what earns
   budget and makes the case for everything else.
3. **Tests + CI** — before the surface area grows further.

**What to watch:** how many employees opened it within 72 hours. Below 40% and
the problem is distribution or timing, not content. Above 60% on issue one and
you have something worth investing in.

---

## If something breaks

| Symptom | Cause | Fix |
|---|---|---|
| "Email isn't registered to a company" | Domain ≠ `SEED_DOMAIN` | Update `.env`, re-seed |
| No sign-in link | SMTP unset | Check the terminal; it prints there |
| Emails not sending in prod | Cron not set up | Add `vercel.json` crons, or `npm run jobs:drain` |
| `connection refused` | Postgres down | `docker compose up -d` |
| Employees see no content | Issue is a draft | `npm run issue:publish` |
| Publish says "no organization" | Not seeded | `npx prisma db seed` |
