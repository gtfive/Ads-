# Mission Sky same-origin backend API proxy

The Next.js application exposes `/api/v1/*` and forwards supported requests to the owner-operated backend at `MISSION_SKY_API_URL`. The browser never receives the database connection string or backend infrastructure secrets.

## Required server environment

Set `MISSION_SKY_API_URL` in the hosting platform's server-side environment, for example:

```text
MISSION_SKY_API_URL=https://api.example.com
```

Use only an HTTPS origin in production (no credentials, path, query string or fragment). HTTP is accepted only for localhost development. Do not use a browser-visible `NEXT_PUBLIC_*` variable.

The backend must allow the exact public web origin in its `ALLOWED_ORIGINS` setting. Keep the PostgreSQL port private; expose only the HTTPS API endpoint to the web host. Configure secure session cookies in production.

## Proxy safeguards

- Only GET, POST, PUT, PATCH and DELETE are forwarded.
- Only the configured backend origin is used; request paths cannot select a host.
- Path segments are validated and request bodies are limited to 64 KiB.
- Browser cookies and the original Origin header are forwarded for the existing server-side session and same-origin write checks.
- Responses are not cached; upstream redirects and session cookies are preserved.
- When the backend origin is absent, the route returns a clear 503 response instead of pretending the account API is active.

This proxy does not provision a server, configure OAuth/SMS credentials, migrate a production database, or deploy the backend. Real sign-in requires a reachable API and its provider configuration.
