# ELQYRA TECHNOLOGIES — Full-Stack Web Application

Full-stack corporate web platform for **ELQYRA TECHNOLOGIES** (Coimbatore, Tamil Nadu, India) built with React 18 (Vite + Tailwind CSS + React Router + Three.js) and Node.js + Express + MongoDB (Mongoose).

## Project Structure

```text
elqyra-fullstack/
├── netlify.toml
├── .gitignore
├── server/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── server.js
│   ├── models/
│   │   ├── Inquiry.js
│   │   └── CareerApplication.js
│   └── tests/
│       └── api.test.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── playwright.config.js
    ├── public/_redirects
    ├── e2e/app.spec.js
    └── src/
        ├── config/elqyraConfig.js
        ├── services/api.js
        ├── components/
        └── pages/
```

## Local Setup (Windows PowerShell)

### 1. Backend (`Terminal 1`)
```powershell
cd server
npm install
Copy-Item .env.example .env
notepad .env
```
Set `MONGODB_URI` (MongoDB Atlas connection string) and a strong `ADMIN_ACCESS_KEY`, then start:
```powershell
npm run dev
```

> Note: If `MONGODB_URI` is not yet configured during initial local testing, the server logs a warning and falls back gracefully to an in-memory store so endpoints remain testable.

### 2. Frontend (`Terminal 2`)
```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Direct contact configuration lives inside `client/src/config/elqyraConfig.js`.

## Automated Testing
- **Backend API Integration Tests (Vitest + Supertest):**
  ```powershell
  cd server
  npm test
  ```
- **End-to-End Browser Suite (Playwright across Desktop 1440×900 & Mobile 412×915):**
  ```powershell
  cd client
  npm run test:e2e
  ```

## Production Deployment (GitHub + Netlify + Render)
1. **GitHub Push:** Root `.gitignore` excludes `node_modules/`, `.env` secrets, `dist/`, and Playwright reports cleanly.
2. **Backend (Render / Railway):** Set root directory to `server`, start command `npm start`, health check `/api/health`, and configure `PORT`, `MONGODB_URI`, and `ADMIN_ACCESS_KEY`.
3. **Frontend (Netlify):** Connect the GitHub repo — root `netlify.toml` automatically sets `base = "client"`, `command = "npm run build"`, `publish = "dist"`, Node `20`, and SPA `/* -> /index.html (200)` redirects (alongside `client/public/_redirects`). Add `VITE_API_URL=https://your-elqyra-api.onrender.com` in Netlify environment variables so all form & admin API calls reach your live backend.
4. **Single-Host Production Mode:** Run `npm run build` in `client/`, then `npm start` in `server/` — Express serves `client/dist` directly with Gzip compression.
