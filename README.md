# Hotel Management App (Django + React)

A full-stack hotel management system: room inventory, guest records, and
booking lifecycle (book → check-in → check-out) with a live dashboard.

## Stack
- **Backend:** Django 5 + Django REST Framework, JWT auth (simplejwt), SQLite (swap for Postgres in production)
- **Frontend:** React 18 + Vite, react-router, axios

## Features
- Room & room-type management (with per-type pricing)
- Guest directory (contact + ID proof info)
- Bookings: create, check-in, check-out — room status updates automatically
  (available → occupied → cleaning → available)
- Dashboard with live occupancy stats
- JWT-based login, auto token refresh on the frontend
- Self-service staff registration (no `createsuperuser` needed to log in)

## Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # venv\Scripts\activate on Windows
pip install -r requirements.txt

python manage.py migrate
python manage.py runserver
```

You don't need `createsuperuser` to use the app — staff can create their own
login from the frontend's "Create one" link on the login page, which hits
`/api/auth/register/` and logs them straight in. (`createsuperuser` is still
useful if you want `/admin/` access to seed data quickly.)

API runs at `http://localhost:8000`. Key endpoints:

| Endpoint | Description |
|---|---|
| `POST /api/auth/register/` | Create a staff account → access/refresh tokens |
| `POST /api/token/` | Login (username, password) → access/refresh tokens |
| `GET/POST /api/rooms/` | List / create rooms |
| `GET /api/rooms/available/` | Rooms currently available |
| `GET/POST /api/rooms/types/` | Room types & pricing |
| `GET/POST /api/guests/` | Guest directory |
| `GET/POST /api/bookings/` | Bookings |
| `POST /api/bookings/{id}/check_in/` | Check a guest in |
| `POST /api/bookings/{id}/check_out/` | Check a guest out |
| `GET /api/bookings/dashboard_stats/` | Occupancy stats for dashboard |

Django admin is available at `/admin/` (superuser login only, via
`createsuperuser`) if you want to
seed room types/rooms quickly instead of via the UI.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env   # adjust VITE_API_BASE_URL if backend isn't on :8000
npm run dev
```

Frontend runs at `http://localhost:5173`. Log in with the Django superuser
credentials you created above.

## Room photos
Rooms support an optional photo upload (`image` field), stored under
`backend/media/rooms/` and served at `/media/rooms/...` in development
(configured via `MEDIA_URL`/`MEDIA_ROOT` in `settings.py` — Django serves it
automatically in `DEBUG` mode). In production, serve `MEDIA_ROOT` via your
web server or an object store (S3, etc.) instead of Django. Requires
`Pillow`, already in `requirements.txt`.

## Suggested first run
1. Start the backend (`python manage.py runserver`).
2. Start the frontend, click "Create one" on the login page to register a
   staff account — you're logged in immediately, no admin step required.
3. Optionally, run `createsuperuser` and use `/admin/` to quickly add a
   couple of Room Types (e.g. "Deluxe", ₹3000) and Rooms instead of the UI.
4. Back in the app, add a Guest, then create a Booking against an available room.
4. Use Check In / Check Out on the Bookings page to see room status change live.

## Notes / next steps
- Passwords/secrets in `settings.py` are dev-only — set `SECRET_KEY`, `DEBUG`,
  `ALLOWED_HOSTS` via environment variables before deploying.
- Add a public signup page or self-service guest portal if needed — current
  auth model is staff-only (hotel employees log in as Django users).
- Consider adding payments/invoicing, room-image uploads, and email
  confirmations as the next iteration.
