# SENTRA / WSF — Database schema

`migrations/0003_canonical_rebuild.sql` is the **single source of truth** shared by
the backend, mobile app, and dashboard. It mirrors the live project and is
self-contained: on a fresh database it installs PostGIS and the signup trigger too.

`migrations_archive/` holds the superseded scripts (`0001_unified_schema.sql`,
`0002_user_domain_hardening.sql`, and the old `mobile-app/sql_migrations.sql`).
They drifted from the live database and are kept for history only — the Supabase
CLI does not run them. (Run in sequence they failed on a fresh database: 0002
referenced `emergency_contacts`, which no migration created, and 0003 re-created
tables 0001 had already made.)

## How to apply
- **Local (Supabase CLI):** `supabase db reset` applies the migration, then `seed.sql`.
- **Fresh hosted project:** paste `migrations/0003_canonical_rebuild.sql` into
  **SQL Editor** and run it once (it is *not* idempotent — it uses plain `create table`).
- In **Authentication → Providers**, enable **Phone** (with an SMS provider such
  as Twilio) for the mobile OTP login to work.
- Seed incidents + DBSCAN zones: `cd backend-ai && python data/seed_all.py`.

## What it creates

| Table / object | Used by | Notes |
|---|---|---|
| `profiles` (+ `on_auth_user_created` trigger) | mobile, dashboard | Auto-filled from OTP signup `full_name` + phone; onboarding fields; `registration_complete` gate |
| `emergency_contacts` | mobile | One per user (`UNIQUE(user_id)`); SOS SMS recipient |
| `trips` | mobile | Escort sessions; `status` drives SOS |
| `trip_pings` | mobile | Location pings (lat/lng doubles) |
| `live_locations` | mobile → dashboard | Latest position per user; also fed by the ping trigger |
| `incidents` | mobile, backend, dashboard | `severity` is `low`/`medium`/`high` text |
| `zones` | dashboard | Manual zones (GeoJSON); dashboard auto-seeds defaults |
| `dynamic_zones` | backend → mobile, dashboard | DBSCAN output; written with the service-role key |
| `heatmap_zones` | backend, mobile | Reference danger areas per city (no seed script — insert rows manually) |

## Live bridges (so mobile data appears on the dashboard)
- **`trip_pings` INSERT → `live_locations` upsert** — moving users show on the map.
- **`trips.status='sos'` → new `incidents` row** — SOS appears in the incident feed.

## ⚠️ Security
The dashboard has no login gate yet, so it queries Supabase as the **anon** role.
`profiles`, `incidents`, `zones` and `live_locations` therefore have **permissive
anon RLS policies** (anon can read every profile's name/phone, and update incidents
and zones) — this is **demo-grade**. Before production, add authority login to the
dashboard and replace those policies with role-scoped ones (see the `HARDENING
NOTES` at the bottom of `migrations_archive/0001_unified_schema.sql`).
