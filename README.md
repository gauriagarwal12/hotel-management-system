# 🏨 Hotel Management System

A full-stack Hotel Management System built to simplify hotel operations, including room inventory management, guest records, reservations, check-in/check-out operations, and dashboard statistics.

The application features a React frontend, Django REST Framework backend, JWT-based authentication, and PostgreSQL database integration.

## 🚀 Live Demo

**Frontend:** [Hotel Management System](https://hotel-management-frontend-v2w8.onrender.com/)

**Backend API:** [Django REST API](https://hotel-management-api-qylu.onrender.com/)

**Deployment Platform:** Render

> Note: The backend API root URL may return a 404 response because the application does not define a homepage route. Use the API endpoints listed below.

---

## ✨ Features

### 🔐 Authentication & Authorization
- Staff registration and login.
- JWT-based authentication.
- Access and refresh token management.
- Automatic access token refresh on the frontend.
- Protected API endpoints.

### 🛏️ Room Management
- View and manage hotel rooms.
- Create and update room details.
- Manage room types and pricing.
- Check room availability.
- Optional room image uploads.

### 👥 Guest Management
- Maintain guest records.
- Store guest contact information.
- Manage guest identification details.
- View and manage guest information.

### 📅 Booking Management
- Create and manage hotel bookings.
- Associate guests with available rooms.
- Check-in and check-out functionality.
- Automatic room status updates during the booking lifecycle.

### 📊 Dashboard
- View hotel occupancy statistics.
- Monitor room availability.
- Access booking-related statistics.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, JavaScript |
| Build Tool | Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, Django 5 |
| API Framework | Django REST Framework |
| Authentication | JWT, Simple JWT |
| Database (Production) | PostgreSQL |
| Database (Local Development) | SQLite |
| CORS Handling | django-cors-headers |
| Static File Handling | WhiteNoise |
| Deployment | Render |
| Version Control | Git & GitHub |

---

## 🏗️ Project Structure

```text
hotel-management-system/
│
├── backend/
│   ├── accounts/
│   ├── bookings/
│   ├── guests/
│   ├── rooms/
│   ├── hotel_management/
│   ├── media/
│   ├── .python-version
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Python 3.12 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/gauriagarwal12/hotel-management-system.git

cd hotel-management-system
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment.

**Windows:**

```bash
python -m venv venv
venv\Scripts\activate
```

**Linux / macOS:**

```bash
python -m venv venv
source venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend will be available at:

```text
http://127.0.0.1:8000/
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory and configure the backend API URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Start the React development server:

```bash
npm run dev
```

Frontend will be available at:

```text
http://localhost:5173/
```

---

## 🔑 Authentication Flow

The application uses JSON Web Tokens (JWT) for authentication.

- Staff members can register through the frontend registration page.
- Registered users can log in using their credentials.
- The backend generates access and refresh tokens.
- The frontend attaches the access token to authenticated API requests.
- When an access token expires, the frontend attempts to refresh it using the refresh token.

A Django superuser can optionally be created for administrative access:

```bash
python manage.py createsuperuser
```

Django Admin is available locally at:

```text
http://127.0.0.1:8000/admin/
```

---

## 🔗 API Endpoints

The backend exposes RESTful API endpoints for authentication, room management, guest management, and booking operations using Django REST Framework.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register a staff account |
| POST | `/api/auth/guest-login/` | Guest login |
| POST | `/api/token/` | Obtain JWT access and refresh tokens |
| POST | `/api/token/refresh/` | Refresh JWT access token |

### Room Management

| Method | Endpoint | Description |
|---|---|---|
| GET, POST | `/api/rooms/` | List and create rooms |
| GET, PUT, PATCH, DELETE | `/api/rooms/{id}/` | Retrieve, update, or delete a room |
| GET, POST | `/api/rooms/types/` | List and create room types |
| GET, PUT, PATCH, DELETE | `/api/rooms/types/{id}/` | Retrieve, update, or delete a room type |

### Guest Management

| Method | Endpoint | Description |
|---|---|---|
| GET, POST | `/api/guests/` | List and create guest records |
| GET, PUT, PATCH, DELETE | `/api/guests/{id}/` | Retrieve, update, or delete a guest |

### Booking Management

| Method | Endpoint | Description |
|---|---|---|
| GET, POST | `/api/bookings/` | List and create bookings |
| GET, PUT, PATCH, DELETE | `/api/bookings/{id}/` | Retrieve, update, or delete a booking |

**Note:** Replace `{id}` with the relevant resource ID. Protected endpoints require valid authentication credentials. Additional custom ViewSet actions are documented only after verification of their implementation.

## 🗄️ Database Configuration

The project supports different database configurations for local development and production.

**Local Development:**
- SQLite is used by default.
- Database migrations are managed through Django.

**Production:**
- PostgreSQL is configured through the `DATABASE_URL` environment variable.
- The database is hosted on Render.
- Django database configuration uses `dj-database-url` and `psycopg`.

---

## ☁️ Deployment

The application is deployed on **Render** using separate frontend, backend, and database services.

| Component | Deployment |
|---|---|
| React Frontend | Render Static Site |
| Django Backend | Render Web Service |
| PostgreSQL | Render PostgreSQL |

### Frontend Environment Variable

```env
VITE_API_BASE_URL=https://hotel-management-api-qylu.onrender.com/api
```

### Backend Environment Variables

Configure the following variables in the Render dashboard:

```env
SECRET_KEY=your-secure-secret-key
DEBUG=False
ALLOWED_HOSTS=.onrender.com,localhost,127.0.0.1
DATABASE_URL=your-postgresql-database-url
CORS_ALLOWED_ORIGINS=https://hotel-management-frontend-v2w8.onrender.com
```

> Security note: Never commit actual secret keys, database credentials, or other sensitive environment variables to GitHub.

### Deployment Configuration

**Backend Build Command:**

```bash
pip install -r requirements.txt && python manage.py collectstatic --noinput
```

**Backend Start Command:**

```bash
python manage.py migrate && gunicorn hotel_management.wsgi:application
```

**Frontend Build Command:**

```bash
npm install && npm run build
```

**Frontend Publish Directory:**

```text
dist
```

---

## 🖼️ Room Image Handling

The application supports optional room image uploads.

During local development, uploaded media files are stored under:

```text
backend/media/
```

For production, persistent image storage should be configured using an external object storage service or another suitable persistent storage solution. Render's default free web-service filesystem is ephemeral.

---

## 🔮 Future Enhancements

Potential improvements include:

- Online payment integration.
- Automated booking confirmation emails.
- Advanced reporting and analytics.
- Improved room image storage.
- Customer-facing reservation portal.

---

## 👩‍💻 Developer

**Gauri Agarwal**

B.Tech Computer Science Engineering (Artificial Intelligence)

- GitHub: [gauriagarwal12](https://github.com/gauriagarwal12)

---

## 📄 License

This project is available for educational and portfolio purposes. Add a separate LICENSE file if you intend to distribute it under a specific open-source license.
