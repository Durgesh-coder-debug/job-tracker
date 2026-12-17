# Job Tracker

A job application tracker with accounts. Sign up, log in, and manage your applications on a Kanban board (Wishlist, Applied, Interview, Offer, Rejected) that syncs across devices. Built with React, Vite and Supabase.

**Live demo:** [Vercel](https://job-tracker-green-five.vercel.app) | [Netlify](https://durgesh-job-tracker.netlify.app)

## Features

- Email and password **sign-up and login** (Supabase Auth), with protected routes
- **Per-user data** in Postgres, secured with row-level security so users can only access their own jobs
- Drag-and-drop Kanban board, plus a keyboard-accessible "move to" dropdown on every card
- Add, edit and delete jobs (company, role, location, salary, link, notes, date applied)
- Optimistic updates: the UI responds instantly and re-syncs from the database if a save fails
- Live search, pipeline stats (response rate, offer rate), JSON export and import
- Light and dark theme
- Unit tests (Vitest) and CI on every push (GitHub Actions)

## Tech stack

React 18, React Router, Vite 5, Supabase (Auth + Postgres), Vitest, plain CSS.

## Setup

### 1. Create the Supabase project (free)

1. Sign up at [supabase.com](https://supabase.com) and click **New project**. Pick a name, a database password and the region closest to you.
2. Open **SQL Editor**, click **New query**, paste the contents of `supabase/schema.sql`, and click **Run**. This creates the `jobs` table and the security policies.
3. Open **Project Settings, API Keys** (called **API** in older dashboards). Copy the **Project URL** and the **anon / publishable key**.
4. Optional but recommended for a demo: **Authentication, Sign In / Providers, Email**, and turn off **Confirm email**. With it on, every new user must click an email link before logging in, which is friction for recruiters trying your demo.

### 2. Run locally

```bash
npm install
cp .env.example .env.local     # then fill in the two values from step 1.3
npm run dev                    # http://localhost:5173
npm test
npm run build
```

Without the two variables the app shows a setup screen instead of crashing.

### 3. Deploy

The repo already contains `vercel.json` and `netlify.toml` (build settings and single-page-app routing).

1. Push to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/job-tracker.git
   git push -u origin main
   ```
2. **Vercel:** Add New, Project, import the repo. **Before clicking Deploy**, open _Environment Variables_ and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Then Deploy.
3. **Netlify:** Add new site, Import an existing project, pick the repo. Under _Environment variables_ add the same two values, then Deploy.
4. In Supabase, open **Authentication, URL Configuration**. Set **Site URL** to your main live URL and add every live URL plus `http://localhost:5173` under **Redirect URLs**. This makes email confirmation links return to the right place.

Vite bakes environment variables into the build, so if you add or change them after deploying you must **redeploy** for the change to take effect.

## How it is secured

- The anon key in the browser is public by design. It can only do what the database policies allow.
- Row-level security is enabled on `jobs`. Each policy checks `auth.uid() = user_id`, and `user_id` defaults to the signed-in user on insert, so the client never chooses whose row it writes.
- No secret or service-role key is used anywhere in this repo. Never put one in a `VITE_` variable.

## Project structure

```
supabase/schema.sql       table, constraints, row-level security policies
src/
  App.jsx                 routes: / (protected), /login, /signup
  pages/Tracker.jsx       the board, wired to the database with optimistic updates
  components/             AuthForm, RouteGuards, Board, JobModal, Stats
  lib/AuthContext.jsx     session state, signIn / signUp / signOut
  lib/api.js              database calls
  lib/mappers.js          app object <-> database row conversion
  lib/store.js            reducer, stats, filtering (pure, unit tested)
```

## Design decisions

- **Pure state logic.** `store.js` has no React or network code, so every transition is trivially unit tested.
- **Optimistic UI.** Changes appear instantly. If a write fails, an error banner shows and the board re-loads from the database so the screen never drifts from the truth.
- **Security in the database, not the client.** Row-level security means that even a modified frontend cannot read another user's data.
- **Imports get fresh ids.** An exported file is safe to import into any account without primary-key collisions.

## Ideas to extend it

- Password reset and "continue with Google" login
- Interview reminders and follow-up dates
- Per-job timeline of status changes
- Charts of applications per week
