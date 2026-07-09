# Company Connect

An interactive internal communications platform — the magazine that replaces the PDF newsletter.
This repository is being built **one feature at a time**. Increment 1 delivers the foundation:
folder structure, routing, authentication, the admin shell (sidebar + top nav), and the Overview dashboard.

## Stack
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Framer Motion ·
Lucide · React Hook Form · Zod · TanStack Query · Auth.js v5.

## Getting started

**→ [LAUNCH.md](./LAUNCH.md) — step-by-step to your first published newsletter.**
**→ [RUN.md](./RUN.md) — run it locally (email sign-in, Docker Postgres, seeding).**

### Quick version
```bash
npm install
cp .env.example .env && npx auth secret
# set SEED_DOMAIN to your company domain in .env
docker compose up -d
npx prisma db push && npx prisma db seed
npm run dev
```
Open http://localhost:3000.

**Sign-in is passwordless.** Employees enter their work email and receive a
one-time link. Without SMTP configured, the link prints to your terminal.
Emails outside the seeded company domain are rejected.

## Architecture
```
src/
  app/
    (auth)/login            # sign-in (split brand panel)
    admin/                  # /admin/* — role-gated admin dashboard (D25)
      layout.tsx            #   shell: sidebar + top nav, requireAdmin()
      dashboard/            #   Overview
    api/auth/[...nextauth]  # Auth.js handlers
    layout.tsx              # root: fonts, providers
    globals.css             # Editorial design tokens (light/dark) → Tailwind v4
    page.tsx                # role-based landing redirect
  components/
    ui/                     # shadcn primitives (Editorial-themed)
    layout/                 # sidebar, top nav, user menu, theme toggle
    providers/              # TanStack Query, theme, session
  config/
    rbac.ts                 # roles, permissions, admin-class gating (mirrors DB)
    nav.ts                  # grouped, permission-gated navigation
  features/
    auth/                   # login schema + form
    dashboard/              # types, api (mock), hooks, components
  lib/
    session.ts              # getCurrentUser / requireAdmin
    utils.ts                # cn()
  middleware.ts             # protects /admin/* (readers redirected home)
```

### Conventions
- **Server Components by default**; `"use client"` only where interaction/state needs it.
- **Feature-first** modules under `src/features/*` (co-located types, api, hooks, components).
- **Data fetching** via TanStack Query; each feature owns its query keys + fetchers. Mock fetchers
  return the real response shape, so swapping to live endpoints doesn't touch components.
- **Design tokens** live in `globals.css` as CSS variables (the Editorial system). Components never
  hardcode colors; only the accent is intended for per-tenant Brand Kit override.
- **Accessibility**: visible focus rings, keyboard paths, `prefers-reduced-motion` honored globally.

## Roadmap (next increments)
Analytics · Newsletter Builder (block editor) · Media Library · Templates · Employee Submissions ·
Users · Notifications · AI Assistant · Settings · Activity Log · Employee Portal (reader).
