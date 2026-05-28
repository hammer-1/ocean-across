# Ocean Across — Sessions Marketplace

A full-stack web application where creators can publish sessions and users can browse and book them.

## Tech Stack

| Layer          | Technology                                                                   |
| -------------- | ---------------------------------------------------------------------------- |
| Frontend       | Next.js 16 (App Router, client-side) + TypeScript + Tailwind CSS + shadcn/ui |
| Backend        | Express.js + TypeScript + Prisma ORM                                         |
| Database       | PostgreSQL 16                                                                |
| Auth           | Email/password authentication + JWT (jsonwebtoken)                           |
| Infrastructure | Docker Compose (5 containers) + Nginx reverse proxy                          |
| Rate Limiting  | express-rate-limit on booking endpoint                                       |
| Object Storage | MinIO (S3-compatible) for session thumbnail uploads                          |

## Quick Start

### Prerequisites

- Docker & Docker Compose installed

### 1. Clone & Configure

```bash
git clone <your-repo-url>
cd ocean-across
cp .env.example .env
```

### 2. Run

```bash
docker compose up --build
```

That's it. Visit **http://localhost** when all containers are healthy (~60s on first run).

---

## Architecture

```
                    ┌─────────┐
                    │  Nginx  │ :80
                    └────┬────┘
              ┌──────────┴──────────┐
              │                     │
         ┌────▼─────┐         ┌─────▼──────┐
         │ Frontend │         │  Backend   │
         │ Next.js  │         │  Express   │
         │  :3000   │         │  TS  :8000 │
         └──────────┘         └─────┬──────┘
                              ┌─────┴──────┐
                              │            │
                        ┌─────▼──────┐ ┌───▼────┐
                        │ PostgreSQL │ │ MinIO  │
                        │   :5432    │ │ :9000  │
                        └────────────┘ └────────┘
```

**Request routing via Nginx:**

- `/api/*` → Express backend
- `/*` → Next.js frontend

---

## API Endpoints

### Auth

| Method | Endpoint                   | Auth          | Description             |
| ------ | -------------------------- | ------------- | ----------------------- |
| POST   | `/api/auth/register/`      | —             | Register with email     |
| POST   | `/api/auth/login/`         | —             | Login with email        |
| GET    | `/api/auth/me/`            | JWT           | Get current user        |
| PATCH  | `/api/auth/profile/`       | JWT           | Update name/avatar      |
| POST   | `/api/auth/role/`          | JWT           | Set user role           |
| POST   | `/api/auth/token/refresh/` | Refresh token | Get new access token    |
| POST   | `/api/auth/logout/`        | —             | Blacklist refresh token |

### Sessions

| Method       | Endpoint                          | Auth            | Description              |
| ------------ | --------------------------------- | --------------- | ------------------------ |
| GET          | `/api/sessions/`                  | —               | Public catalog           |
| GET          | `/api/sessions/:id/`              | —               | Session detail           |
| GET          | `/api/sessions/creator/`          | Creator         | Own sessions             |
| POST         | `/api/sessions/creator/`          | Creator         | Create session           |
| PATCH/DELETE | `/api/sessions/creator/:id/`      | Creator (owner) | Update/delete            |
| GET          | `/api/sessions/creator/bookings/` | Creator         | Bookings on own sessions |

### Bookings

| Method | Endpoint                           | Auth         | Description                           |
| ------ | ---------------------------------- | ------------ | ------------------------------------- |
| GET    | `/api/bookings/`                   | User         | Own bookings                          |
| POST   | `/api/bookings/sessions/:id/book/` | User         | Book a session (rate-limited: 10/min) |
| DELETE | `/api/bookings/:id/cancel/`        | User (owner) | Cancel booking                        |

---

## Demo Flow

### As a User

1. Visit http://localhost
2. Click **Sign in** → register or log in with email
3. Select **"I want to learn"** on role page
4. Browse sessions on the home page
5. Click a session → **Book Now**
6. View booking in **My Dashboard**

### As a Creator

1. Sign in with email
2. Select **"I want to create"**
3. Go to **Creator Dashboard** → **New Session**
4. Fill in title, description, price, date/time, capacity
5. Users can now find and book your session
6. View all bookings under **Bookings Received** tab

---

## Environment Variables

See `.env.example` for full list with descriptions.

Key variables:

| Variable              | Description                                                                                                     |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| `DJANGO_SECRET_KEY`   | JWT secret key — generate with `node -e "console.log(require('crypto').randomBytes(50).toString('base64url'))"` |
| `POSTGRES_*`          | Database connection config                                                                                      |
| `NEXT_PUBLIC_API_URL` | Backend API URL (default: http://localhost/api)                                                                 |
| `MINIO_ACCESS_KEY`    | MinIO root user (default: minioadmin)                                                                           |
| `MINIO_SECRET_KEY`    | MinIO root password (default: minioadmin)                                                                       |
| `MINIO_BUCKET`        | S3 bucket name for uploads (default: ocean-across)                                                              |

---

## AI Prompt Log

See [PROMPTS.md](./PROMPTS.md) for the complete log of AI-assisted prompts used during development.

## Testing

See [TEST_SCENARIOS.md](./TEST_SCENARIOS.md) for the full manual test plan covering auth, bookings, permissions, and rate limiting.

## Coding Conventions

See [CONVENTIONS.md](./CONVENTIONS.md) for the architecture rules (layered backend, atomic design frontend, SOLID principles).
# ocean-across
