# Mission Agni managed backend — staging deployment

## Purpose and boundary

This Blueprint provisions a **staging** Node.js API and a separate PostgreSQL database for the existing backend in this repository. It does not change the Vercel production project, the existing Supabase project, or any production database.

The API image is built from `backend/Dockerfile` with the repository root as its Docker build context. The API and PostgreSQL database are placed in Singapore. PostgreSQL is configured to reject public-internet connections; the API uses the database's private connection string.

## Estimated monthly cost

Using the currently published Render rates:

- API web service: `0.5c-512mb` — **US$7/month**.
- PostgreSQL: `0.1c-256mb` — **US$6/month** compute.
- PostgreSQL storage: 1 GB — **US$0.30/month**.
- Estimated baseline: **US$13.30/month**, before bandwidth overages, taxes, or optional services.

This is a small starting configuration, not a high-availability production tier. Review the current Render dashboard estimate before clicking **Deploy Blueprint**. The free Postgres plan is intentionally not used because it expires after 30 days.

## Provisioning steps

1. Sign in to Render and create a new Blueprint from this repository.
2. Select branch `feat/frontend-2-responsive-business-first` and Blueprint path `render.yaml`.
3. Review the two resources and their plans. Do not deploy if the displayed monthly estimate or resource names differ from this guide.
4. When prompted for `ALLOWED_ORIGINS`, enter the exact Vercel **preview branch origin**:
   `https://adsbymissionagni-git-feat-frontend-2-respon-cf6563-mission-agni.vercel.app`
   Do not enter a path or trailing slash. Add a separate origin only after its domain is confirmed.
5. Deploy the Blueprint only after approving the displayed charges. Render will provision the API and database; the first API deploy does not apply SQL migrations.
6. After the database is available, and only after explicit approval for the staging database migration, open the API service shell and run:
   `node src/migrate.js`
7. Then run:
   `node src/verify-schema.js`
   Review the output and verify `/health/live` and `/health/ready` on the Render service URL.
8. Keep the API URL in the Render staging environment until the frontend identity integration and end-to-end tests pass.

## Important activation blockers — do not skip

### 1. Frontend/backend identity is not unified yet

The Next.js frontend currently authenticates through Supabase and stores `mission_agni_access` / `mission_agni_refresh` cookies. The self-hosted API currently authenticates with its own `ads_session` cookie and its own `users` table. The existing proxy forwards browser cookies but does not validate or exchange a Supabase identity for a backend session.

Therefore, a healthy Render API is **not yet proof that signed-in Mission Agni users can use campaign endpoints**. Do not set `MISSION_SKY_API_URL` in Vercel production, and do not announce campaigns as live, until a reviewed identity bridge is implemented and tested. The intended next engineering task is a secure Supabase-to-backend identity bridge with immutable user-ID mapping, verified tokens, organization scoping, and tests for cross-tenant denial.

### 2. Ads platform execution is not complete

The backend has real campaign CRUD/overview/metrics endpoints and database foundations for ad accounts, ad groups, creatives, ads, sync jobs and report jobs. The backend README explicitly records that matching API workflows/workers and ad-platform OAuth are still future work. Google Ads and Meta Ads connection, publishing, budget changes, live metrics sync and client reporting must not be labelled Active until provider authorization and end-to-end API tests pass.

### 3. Migration safety

The Blueprint intentionally does not configure an automatic pre-deploy migration. The migration runner is designed to be run as a deliberate operation. Do not apply migrations to the existing Supabase project as a shortcut; this staging database is separate and starts empty. Production migrations require a separate review, verified backup and explicit approval.

### 4. Provider credentials

SMS and Google/Facebook OAuth credentials are not embedded in this repository. Configure provider credentials later in Render's private environment only after the corresponding workflows are implemented and the callback domains are finalized. Never put credentials in GitHub files, frontend environment variables, or chat messages.

## Vercel connection — only after the gates pass

After the API is deployed, schema is verified, identity bridge is complete, and campaign end-to-end tests pass:

- Add `MISSION_SKY_API_URL=https://<your-render-service>.onrender.com` to the Vercel **Preview** environment first.
- Keep the value out of Vercel Production until the staging tests pass and production deployment is separately approved.
- Redeploy the preview and test registration/sign-in, session expiry, organization isolation, campaign create/list/update, and logout.
- Keep the Supabase Hub APIs on their existing path; this backend staging database does not replace the current Supabase Hub database.

## What a successful staging deploy means

It means the Node.js API process can start and reach its PostgreSQL database over the private network. It does **not** by itself mean the frontend is connected, user authentication is unified, the Owner account is enabled, Google/Meta ads can be launched, or the platform is ready for paying clients.
