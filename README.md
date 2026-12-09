# SafeSpace deployment

## Production on Vercel

The root `vercel.json` deploys the Vite frontend and Flask API as two Vercel
Services in one project. Requests to `/api/*` go to Flask; all other paths go
to the frontend. Browser requests and session cookies stay on the same domain.

1. Import this repository into Vercel with the repository root as the project
root. Keep the framework and build settings defined by `vercel.json`.
2. In the Vercel project's Production environment variables, add:
   - `DATABASE_URL`: the PostgreSQL connection string from Supabase. For a
     serverless deployment, use Supabase's Session Pooler or Transaction
     Pooler connection string and keep its `sslmode=require` parameter.
   - `SESSION_SECRET_KEY`: a random secret with at least 32 characters.
   - `GEMINI_API_KEY`: your Gemini API key.
   - `GEMINI_MODEL`: for example, `gemini-3.7-flash`.
   - `SESSION_COOKIE_SECURE`: `true`.
   - `SESSION_COOKIE_SAMESITE`: `Lax`.
3. Add the same variables to Preview if you want preview deployments to use the
   API and database. Do not set `VITE_API_URL` in Vercel; the frontend uses
   same-origin `/api/*` requests.
4. Deploy. Check the API at `/health` on the deployment domain.

The Supabase database must allow the Vercel Function to connect. Use the pooler
credentials from Supabase rather than exposing the database password in source
control. The first API startup creates the application's tables and applies the
existing conversation schema check.

## Local development

Copy `backend/.env.example` to `backend/.env` and set the database URL,
Gemini key, and a random `SESSION_SECRET_KEY` of at least 32 characters. For
HTTP-only local development, set `SESSION_COOKIE_SECURE=false` in that local
file. Copy `frontend/.env.example` to `frontend/.env` to point Vite at the local
Flask API.

Run the API from `backend` with `python app.py`, and run the frontend from
`frontend` with `npm run dev`. The example files contain placeholders only;
never commit real credentials.
