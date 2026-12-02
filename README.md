# Housing Scheme Management System – Authentication (Full Stack)

```
React (Vite)  ──/api──▶  Node.js + Express backend  ──▶  Supabase Auth
 frontend/                 backend/
```

The browser never talks to Supabase directly. The React app calls the Express API, and the
backend talks to Supabase. Login sessions are stored in **httpOnly cookies** set by the backend, so
tokens are never exposed to JavaScript in the browser.

## API endpoints (backend)

| Method | Route                       | Purpose |
| ------ | --------------------------- | ------- |
| GET    | `/api/health`               | Health check |
| POST   | `/api/auth/signup`          | Register (`fullName`, `email`, `password`) |
| POST   | `/api/auth/login`           | Log in (`email`, `password`), sets cookies |
| POST   | `/api/auth/logout`          | Revoke session, clears cookies |
| GET    | `/api/auth/me`              | Current user (needs login cookie) |
| POST   | `/api/auth/forgot-password` | Send reset email (`email`) |
| POST   | `/api/auth/reset-password`  | Set new password (`accessToken`, `refreshToken`, `password`) |

The backend validates all input again (email, name, password rules), rate-limits the sensitive
routes, and uses helmet, CORS and cookie-parser.

## Frontend routes

`/login` · `/signup` · `/forgot-password` · `/reset-password` · `/dashboard` (protected)

## 1. Supabase setup (one time)

1. Create a project at https://supabase.com
2. **Project Settings → API**: copy the *Project URL* and the *anon public key*.
3. **Authentication → URL Configuration**
   - Site URL: `http://localhost:5173`
   - Redirect URLs: add `http://localhost:5173/login` and `http://localhost:5173/reset-password`
4. **Authentication → Providers → Email**: enabled.
   - "Confirm email" OFF → signup logs the user in immediately (easiest for a demo)
   - "Confirm email" ON  → signup shows a "check your email" screen

## 2. Run the backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
# edit .env: SUPABASE_URL and SUPABASE_ANON_KEY
npm run dev
```

You should see `Backend running on http://localhost:5000`.
Check it: http://localhost:5000/api/health

## 3. Run the frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards every `/api/...` request to the backend on port 5000
(see `frontend/vite.config.js`), so no CORS or cookie problems in development.

## 4. Testing the reset-password flow

1. **Forgot password** → enter a registered email.
2. Open the email and click the link. It opens `/reset-password` in the React app.
3. Enter and confirm the new password. The frontend sends it to the backend, which updates it in Supabase.
4. You are redirected to Login.

> Supabase limits how many auth emails a free project can send per hour. If you see a rate-limit
> message, wait a bit.

## 5. Background image

`frontend/src/styles/auth.css` (`.auth-bg`) layers a housing photo from Unsplash (needs internet)
over a bundled illustration, `frontend/public/images/housing-bg.svg`, which always loads. To use your own
photo, put it in `frontend/public/images/` and point `.auth-bg` at it.

## Project structure

```
backend/
  src/
    server.js            starts the server, checks .env
    app.js               express app, middleware, error handling
    config.js            environment variables
    supabase.js          per-request Supabase client
    cookies.js           httpOnly cookie helpers
    errors.js            Supabase error -> friendly message
    validation.js        server-side validation
    middleware/requireAuth.js
    routes/auth.js       all auth endpoints
frontend/
  src/
    lib/api.js           fetch wrapper for the backend
    lib/validation.js    client-side validation
    components/ pages/ styles/
  public/images/
```
