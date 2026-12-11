# Campus Connect Backend

REST API built with Node.js, Express and MongoDB/Mongoose.

## Setup

1. Open a terminal in this `server` directory.
2. Install packages:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Fill in `MONGODB_URI`, `JWT_SECRET`, and (if needed) `CLIENT_URL`.
5. Start development server:

   ```bash
   npm run dev
   ```

The API starts only after a successful MongoDB connection.

## Important security notes

- Never commit `.env` to Git.
- Public registration always creates a `student` account. Do not accept a role from the registration form.
- Create faculty/admin accounts through a controlled admin process, not public self-registration.
- For production, set `CLIENT_URL` to the deployed frontend origin and use a strong unique JWT secret.
- This is an expo-ready starter API; add rate limiting, email verification, password reset, pagination, image upload and automated tests before production use.

## API routes

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | API welcome |
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Student registration |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Bearer token | Current user |
| GET | `/api/events` | Public | List events |
| POST | `/api/events` | Faculty/Admin | Create event |
| POST | `/api/events/:id/register` | Logged in | Register for event |
| DELETE | `/api/events/:id` | Faculty/Admin, owner/admin checked | Delete event |
| GET | `/api/clubs` | Public | List clubs |
| POST | `/api/clubs` | Faculty/Admin | Create club |
| POST | `/api/clubs/:id/join` | Logged in | Join club |
| GET | `/api/posts` | Public | List posts |
| POST | `/api/posts` | Logged in | Create post |
| POST | `/api/posts/:id/like` | Logged in | Toggle like |
| GET | `/api/lost-found` | Public | List lost/found reports |
| POST | `/api/lost-found` | Logged in | Create report |
| PATCH | `/api/lost-found/:id/status` | Owner/Admin | Mark resolved/open |
| GET | `/api/announcements` | Logged in | List relevant announcements |
| POST | `/api/announcements` | Faculty/Admin | Create announcement |

For protected routes, send `Authorization: Bearer YOUR_JWT_TOKEN`.
