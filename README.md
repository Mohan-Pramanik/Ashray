# Ashray

Ashray (Hindi/Sanskrit for *shelter*) is a full-stack home-stay platform. Guests browse homes, save favourites and book stays. Hosts list and manage their homes.

```
ashray/
├── backend/    Express 5 + MongoDB (Mongoose) JSON API, session auth, file uploads
└── frontend/   React 19 + Vite + Tailwind CSS 4 + React Router
```

## Run it

You need Node 20+.

```bash
npm run install:all     # installs root, backend and frontend dependencies
npm run dev             # API on :3004, website on http://localhost:5173
```

Or run them separately: `cd backend && npm run dev` and `cd frontend && npm run dev`.

`backend/.env` already contains your original MongoDB connection (same database, so your existing homes and users still work). See `backend/.env.example` for every setting.

In development Vite proxies `/api` and `/Image` to the backend, so the login cookie is same-origin and no CORS setup is needed.

## What changed from the EJS project

| Before | Now |
| --- | --- |
| EJS views rendered by Express | React pages in `frontend/src/pages` |
| Tailwind 3 + `output.css` build step | Tailwind 4 via `@tailwindcss/vite` (no config file, theme lives in `src/index.css`) |
| Form posts + redirects | JSON API under `/api`, called through `frontend/src/api/client.js` |
| Everything called "airbnb" | Ashray (app, UI, package names, copy) |
| DB URL and session secret hard-coded in `app.js` | `backend/.env` |

The models (`User`, `Home`), password hashing, validation rules, session store (`connect-mongodb-session`), and Multer uploads are the same as before.

### API

| Method | Route | Who |
| --- | --- | --- |
| GET | `/api/auth/me` | anyone (returns `{ user: null }` if logged out) |
| POST | `/api/auth/signup`, `/login`, `/logout` | anyone |
| GET | `/api/homes`, `/api/homes/:id` | anyone |
| GET / POST | `/api/favourites` | logged in |
| DELETE | `/api/favourites/:homeId` | logged in |
| GET / POST | `/api/bookings` | logged in |
| DELETE | `/api/bookings/:id` | owner |
| GET | `/api/host/homes` | host |
| POST | `/api/host/homes` (multipart: `photo`, `rulesPDF`) | host |
| PUT / DELETE | `/api/host/homes/:id` | host |

Errors always look like `{ "errors": ["message", ...] }`.

### Frontend structure

- `src/api/client.js`: the only place that calls `fetch`; sends cookies with every request.
- `src/context/`: `AuthContext` (current user, login, signup, logout), `HomesContext` (shared home list), `FavouritesContext` (saved homes, optimistic toggle), `ToastContext` (notifications).
- `src/pages/`: Home, Stays, StayDetail, Favourites, Bookings, HostHomes, HostHomeForm, Login, Signup, NotFound.
- `src/components/`: Navbar, Footer, HomeCard, ConfirmDialog, ProtectedRoute and friends.

## Deploying

1. Build the frontend: `npm run build` (output in `frontend/dist`).
2. Host the API anywhere that runs Node. Set `NODE_ENV=production`, `MONGODB_URI`, `SESSION_SECRET` and `CLIENT_URL` (your site's origin).
3. If the site and API are on different domains, also set `COOKIE_SAME_SITE=none` on the API (HTTPS required) and `VITE_API_URL=https://your-api` when building the frontend.

Uploaded photos and PDFs are stored in `backend/Image`. On hosts with ephemeral disks, move them to object storage first.
