# Hiking Trails App

Hiking Trails App is a full-stack web application for browsing, creating, and discussing hiking trails. Users can view all trails, filter them by difficulty, distance, and duration, open a detailed trail page, register or log in, and add new trails or comments when authenticated.

## What The App Does

- Lists hiking trails with core metadata such as location, difficulty, distance, and duration.
- Supports trail filtering by difficulty, distance bucket, and duration bucket.
- Shows a trail details page with description and user comments.
- Allows users to register and log in with JWT-based authentication.
- Allows authenticated users to create new trails.
- Allows authenticated users to post comments on trail detail pages.

## Tech Stack

- Frontend: React, TypeScript, Vite, React Router, TanStack Query, Ant Design
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- Auth: JWT + bcrypt

## Project Structure

```text
.
|-- backend
|   |-- src
|   |   |-- controllers
|   |   |-- middleware
|   |   |-- routes
|   |   |-- services
|   |   |-- types
|   |   |-- auth.ts
|   |   |-- db.ts
|   |   `-- index.ts
|   `-- schema.sql
|-- docker
|   `-- docker-compose.yml
`-- frontend
    `-- src
```

## Running Locally

### Prerequisites

- Node.js 20+
- npm
- PostgreSQL

You can run PostgreSQL yourself or use the provided Docker Compose file.

### 1. Start PostgreSQL

Using Docker:

```bash
cd docker
docker compose up -d
```

This starts PostgreSQL with:

- host: `localhost`
- port: `5433`
- database: `hiking_db`
- user: `hiking_user`
- password: `hiking_password`

If you want to run the full app in Docker instead of starting services separately, see the Docker section below.

### 2. Create Backend Environment Variables

Create `backend/.env` with:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5433
DB_USER=hiking_user
DB_PASSWORD=hiking_password
DB_NAME=hiking_db
JWT_SECRET=development-jwt-secret
```

### 3. Initialize The Database

Run the SQL from [backend/schema.sql](backend/schema.sql) against your PostgreSQL database.

Example with `psql`:

```bash
psql -h localhost -p 5433 -U hiking_user -d hiking_db -f backend/schema.sql
```

This creates the `users`, `difficulty_levels`, `trails`, and `comments` tables and seeds the difficulty levels.

After the initial setup, future schema changes should go through migrations instead of manual edits in pgAdmin.

### 4. Install Dependencies

Backend:

```bash
cd backend
npm install
```

Frontend:

```bash
cd frontend
npm install
```

### 5. Start The Backend

```bash
cd backend
npm run dev
```

The API runs on `http://localhost:5000`.

Useful endpoints:

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/difficulty-levels`
- `GET /api/trails`
- `GET /api/trails/:id`
- `POST /api/trails`
- `POST /api/trails/:id/comments`

### Database Migrations

The backend is configured with `node-pg-migrate`.

Common commands:

```bash
cd backend
npm run migrate:create -- add-new-table --migration-file-language sql
npm run migrate:up
npm run migrate:down
```

These commands use the database connection from `backend/.env`, so you do not need to manually build a `DATABASE_URL`.

## Docker

The repository now includes Docker support for the full stack:

- `postgres` database
- `backend` API
- `frontend` static app served through Nginx

To build and start everything:

```bash
npm run docker:up
```

To start in detached mode:

```bash
npm run docker:up:detached
```

After startup:

- frontend: `http://localhost:3000`
- backend: `http://localhost:5001`
- postgres: `localhost:5433`

What Docker does automatically:

- starts PostgreSQL
- waits until PostgreSQL is healthy
- starts the backend
- runs backend migrations on container startup
- starts the frontend container

To stop the stack:

```bash
npm run docker:down
```

To remove containers and the database volume:

```bash
npm run docker:reset
```

To inspect running services:

```bash
npm run docker:ps
```

To stream logs:

```bash
npm run docker:logs
```

### 6. Start The Frontend

```bash
cd frontend
npm run dev
```

Vite will start the frontend dev server, usually on `http://localhost:5173`.

The frontend API client is currently configured to call `http://localhost:5000` in [frontend/src/api/client.ts](frontend/src/api/client.ts), so the backend should be running on that port during local development.

## Main Architecture

### Frontend

The frontend is a React single-page application.

- Routing is handled in [frontend/src/App.tsx](frontend/src/App.tsx).
- Data fetching and mutations are handled with TanStack Query.
- API calls are grouped under `frontend/src/api`.
- Authentication state is handled in the frontend auth session utilities and used to protect the "Add a New Trail" page.
- Pages such as the trails list, trail details page, and add trail page live under `frontend/src/pages`.

At runtime, the frontend:

1. Fetches trail lists and difficulty levels from the backend.
2. Stores auth token and user session client-side after login.
3. Sends authenticated requests for creating trails and comments.
4. Uses route protection so only logged-in users can access trail creation.

### Backend

The backend is an Express application started from [backend/src/index.ts](backend/src/index.ts).

It follows a layered structure:

- Routes define URL mappings.
- Controllers handle request validation and HTTP responses.
- Services contain database queries and business logic.
- Middleware handles shared concerns such as authentication.
- Types define shared backend TypeScript contracts.

Current route groups:

- `auth` for registration and login
- `difficulty-levels` for loading difficulty options
- `trails` for listing trails, trail details, trail creation, and comments

Authentication works by:

1. Registering users with bcrypt-hashed passwords.
2. Logging users in and issuing a JWT.
3. Sending that JWT in the `Authorization` header.
4. Verifying the token in backend middleware before protected actions.

### Database Model

The PostgreSQL schema is defined in [backend/schema.sql](backend/schema.sql).

Core tables:

- `users`
- `difficulty_levels`
- `trails`
- `comments`

Relationships:

- A trail can belong to a user.
- A trail has one difficulty level.
- A comment belongs to both a user and a trail.

## Development Notes

- Backend uses camelCase in the API contract even though the PostgreSQL schema uses snake_case columns.
- The frontend defaults to `http://localhost:5000` for local development and uses a Docker build-time API URL when built in containers.
- The backend health check can be used to confirm API and database connectivity.
