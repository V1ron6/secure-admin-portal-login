# Secure Admin Starter (React + Express)

Browser -> Cloudflare Access (login, MFA) -> Vercel (proxy.js verifies token)
-> Render (verifies token again, checks ADMIN_EMAILS)

## Deploy
1. Put the site on a custom domain proxied by Cloudflare.
2. Create an Access application covering `/internal-ops-portal` and `/api/admin` in one app (one AUD tag). Require MFA.
3. Set the backend URL in `frontend/vercel.json`.
4. Set the variables from each `.env.example`. On Render use `NODE_ENV=production` and no `DEV_ADMIN_EMAIL`.

## Local development
Copy `backend/.env.example` to `.env`, then `npm install && npm start` in `backend`,
and `npm install && npm run dev` in `frontend`. Run `npm test` in `backend`.

## Before production
Commit lockfiles, run `npm audit` in CI, ship audit logs to a log store,
add a Cloudflare rate-limit rule, and get an independent security review.
