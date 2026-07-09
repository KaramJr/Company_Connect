-- =============================================================================
-- CRITICAL: RLS enforcement prerequisite (fixes S1-1)
-- =============================================================================
-- Row-Level Security is BYPASSED for the table owner and for any role with the
-- BYPASSRLS attribute. If the application connects as the owner (the default in
-- most setups), every RLS policy we wrote is decorative and the tenant boundary
-- does not exist.
--
-- Run this once, then point DATABASE_URL at `app_user` — NOT at the owner.
-- Verify with:  SELECT rolbypassrls FROM pg_roles WHERE rolname = 'app_user';
--               -- must return false
-- =============================================================================

-- 1. A dedicated, RLS-constrained application role.
CREATE ROLE app_user LOGIN PASSWORD 'change-me-in-production' NOBYPASSRLS;

-- 2. Least privilege: DML only. No DDL, no superuser.
GRANT CONNECT ON DATABASE company_connect TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- Future tables/sequences inherit the same grants.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO app_user;

-- 3. The outbox table also needs tenant isolation.
ALTER TABLE outbox_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox_jobs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON outbox_jobs
  USING (organization_id = current_org_id())
  WITH CHECK (organization_id = current_org_id());

-- NOTE: the outbox WORKER legitimately processes jobs across all tenants.
-- It must connect as a separate role that can read the queue, e.g.:
--   CREATE ROLE worker_user LOGIN PASSWORD '...' NOBYPASSRLS;
--   CREATE POLICY worker_read ON outbox_jobs FOR ALL TO worker_user USING (true);
-- Keep worker credentials distinct from the app's, and never expose them to
-- request-serving code.

-- 4. Optimistic concurrency columns (S2-12), if migrating an existing database.
ALTER TABLE issues   ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;

-- 5. Scalability (S2-16): engagement_events is the highest-volume table and
--    must be partitioned by month before real traffic. Sketch:
--
--    CREATE TABLE engagement_events_new (LIKE engagement_events INCLUDING ALL)
--      PARTITION BY RANGE (occurred_at);
--    CREATE TABLE engagement_events_2026_07 PARTITION OF engagement_events_new
--      FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
--    -- backfill, swap, then automate monthly partition creation via pg_cron.
--
--    Dashboards must read the *_analytics_daily rollups, never this table.
