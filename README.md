# SafeSpace deployment

## Production setup

The production layout uses Vercel for the frontend and Render for the Flask API
and PostgreSQL database. The Vercel API function proxies `/api/*` requests to
Render so browser sessions stay same-origin.

1. Create a Render Blueprint from this repository and approve the web service
   and PostgreSQL plan. The blueprint is defined in `render.yaml`.
2. Set `GEMINI_API_KEY` on the Render API service. Render generates
   `SESSION_SECRET_KEY` and connects `DATABASE_URL` to the provisioned database.
3. Create a Vercel project with the repository's `frontend` directory as its
   root and use the Vercel Vite preset.
4. Before deploying, set `BACKEND_URL` in the Vercel project's Production
   environment to the HTTPS base URL of the Render API service, for example
   `https://safespace-api.onrender.com`. Do not include an `/api` path.
5. Deploy the frontend. Do not set `VITE_API_URL` in Vercel; leaving it unset
   routes browser API requests through the same-origin proxy.

The Render blueprint uses paid service and database plans. Review their current
pricing and select appropriate capacity before approving deployment. Keep
`SESSION_COOKIE_SECURE=true` in production and use HTTPS. The API health check
is available at `/health`.

## Local development

Copy `backend/.env.example` to `backend/.env` and set the database URL,
Gemini key, and a random `SESSION_SECRET_KEY` of at least 32 characters. For
HTTP-only local development, set `SESSION_COOKIE_SECURE=false` in that local
file. Copy `frontend/.env.example` to `frontend/.env` to point the Vite app at
the local API.

Run the API from `backend` with `python app.py`, and run the frontend from
`frontend` with `npm run dev`. The example files contain placeholders only;
never commit real credentials.
