# Raj Kumar Verma — Developer Portfolio & CMS

A futuristic dark-themed developer portfolio built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **GSAP**, and **Three.js**, powered by a full-stack **Node.js + Express + MongoDB** CMS backend and secure **Admin Dashboard**.

## Routes

- `/` — Public Portfolio (dynamically fetches profile, projects, certificates, skills, and resume from the backend API).
- `/admin/login` — Private Admin authentication page.
- `/admin/dashboard` — Protected Admin CMS Dashboard for managing projects, certificates, skills, profile, resume PDF, contact messages, and settings.

## Local Full-Stack Development

1. **Install frontend & backend dependencies**:
   ```bash
   npm install
   cd server && npm install
   ```
2. **Configure environment variables**:
   - Copy `.env.example` to `.env.local` if connecting to an external API URL (leave `VITE_API_URL=` empty locally to use Vite's built-in proxy to `http://127.0.0.1:5000`).
   - Copy `server/.env.example` to `server/.env` and set your `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`, and optionally `MONGODB_URI` & `CLOUDINARY_*`.
   - When `MONGODB_URI` is empty locally in development, the server automatically starts an isolated in-memory MongoDB instance and seeds initial portfolio data.
3. **Run backend & frontend**:
   ```bash
   # Terminal 1 (Backend API on port 5000)
   cd server && npm run dev

   # Terminal 2 (Frontend Vite dev server on port 5173)
   npm run dev
   ```

## Scripts

```bash
npm run dev      # Start frontend dev server with /api & /uploads proxy
npm run lint     # Run oxlint across src/
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build locally
```

## Production Deployment (Netlify / Vercel + Render)

1. Deploy `server/` to **Render** (see [server/README.md](server/README.md)) using MongoDB Atlas and Cloudinary.
2. Deploy the root React app to **Vercel** (`vercel.json` included) or **Netlify** (`netlify.toml` included).
3. Set `VITE_API_URL` in your Vercel/Netlify project environment variables to your Render backend URL (e.g. `https://raj-portfolio-api.onrender.com`).
4. Add your deployed frontend URL to `CORS_ORIGIN` in Render's environment variables.
