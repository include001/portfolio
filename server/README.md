# Portfolio CMS Backend (`server/`)

Express.js + MongoDB (Mongoose) API powering Raj Kumar Verma's portfolio and Admin Dashboard.

## Security Features

- **Password Hashing**: `bcryptjs` (cost factor `12`). No plaintext passwords stored or exposed.
- **Session Auth**: Signed JWT stored inside an `HttpOnly` cookie (`portfolio_admin_token`).
- **CSRF Protection**: Double-submit `portfolio_csrf_token` cookie verified against `X-CSRF-Token` header on all state-changing admin endpoints.
- **Rate Limiting**: `express-rate-limit` on `/api/admin/login` (10 req / 15 min) and `/api/contact` (15 req / 15 min).
- **Input Validation & Sanitization**: Strict `zod` schemas + recursive stripping of MongoDB `$` and `.` operator keys.
- **Upload Security**: Multer MIME + size limits (`5MB` images, `10MB` PDFs) + **magic-byte file signature verification** + unique UUID filenames + safe cleanup on delete/replace.
- **Single-Admin Model**: No public admin registration route. Initial admin seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables.

## Database Setup (MongoDB Atlas)

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (or Render outbound IPs / `0.0.0.0/0`).
3. Copy your connection string into `MONGODB_URI` in `server/.env` (or Render Environment Variables).
4. Optional manual seed:
   ```bash
   cd server
   npm run seed
   ```

## Media Storage Setup (Cloudinary)

1. Create a free [Cloudinary](https://cloudinary.com/) account.
2. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`.
3. When unset in local development, the server automatically stores files under `server/uploads/` and serves them at `/uploads/...`.

## API Documentation

### Public Endpoints
- `GET /api/health` — Server health check.
- `GET /api/portfolio` — Combined `{ profile, projects, certificates, skills }` (published items only).
- `GET /api/projects` — Published projects sorted by featured/order.
- `GET /api/certificates` — Published certificates.
- `GET /api/skills` — Published skills.
- `GET /api/profile` — Public profile & About/Education data.
- `GET /api/resume` — Active resume PDF metadata & URL.
- `POST /api/contact` — Submit validated contact form message to MongoDB.

### Admin Authentication Endpoints
- `POST /api/admin/login` — Authenticate with `{ email, password }`, sets `HttpOnly` JWT & CSRF cookies.
- `POST /api/admin/logout` — Clears session cookies (requires auth + CSRF).
- `GET /api/admin/me` — Returns current authenticated admin + CSRF token.
- `PUT /api/admin/password` — Update admin password (verifies `currentPassword`).

### Protected Admin CMS Endpoints (`HttpOnly` Cookie + `X-CSRF-Token`)
- `GET /api/admin/overview` — Real counts & recent `ActivityLog` items.
- `GET /api/admin/settings` — Safe runtime diagnostics (DB mode, media provider).
- `GET|POST /api/admin/projects`, `PUT|DELETE /api/admin/projects/:id`
- `GET|POST /api/admin/certificates`, `PUT|DELETE /api/admin/certificates/:id`
- `GET|POST /api/admin/skills`, `PUT|DELETE /api/admin/skills/:id`
- `GET|PUT /api/admin/profile`
- `GET|POST|DELETE /api/admin/resume`
- `GET /api/admin/messages`, `PATCH /api/admin/messages/:id/read`, `DELETE /api/admin/messages/:id`
- `POST /api/admin/upload/image`, `POST /api/admin/upload/images`, `POST /api/admin/upload/certificate`

## Running Tests

```bash
cd server
npm test
```

## Deploying Backend to Render

1. Create a **Web Service** on Render pointing to the `server` root directory.
2. Build command: `npm install`
3. Start command: `npm start`
4. Set all required environment variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGIN`, `CLOUDINARY_*`).
