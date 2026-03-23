# 🎡 Decision Roulette

A fullstack web application for making decisions with a spinning wheel. Add your options, spin the wheel, and let fate decide — with every result saved to MongoDB and visualised in a real-time analytics dashboard.

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=flat&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=flat&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [MongoDB Schemas](#mongodb-schemas)
- [Authentication Flow](#authentication-flow)
- [Frontend Architecture](#frontend-architecture)
- [Scripts](#scripts)
- [Production Build](#production-build)

---

## Features

- **Animated Spinning Wheel** — Canvas-rendered wheel with smooth ease-out physics, gradient segment fills, and a winner highlight on landing
- **JWT Authentication** — Secure register/login with short-lived access tokens (15 min) and rotating HttpOnly refresh tokens (7 days)
- **Per-User Data Isolation** — Every option and spin is scoped to the authenticated user via `userId` on all MongoDB documents
- **Persistent Decision History** — Every spin result is saved to MongoDB with a timestamp, user reference, and colour
- **Analytics Dashboard** — Real-time stats powered by a MongoDB `$group` aggregation pipeline: choice frequency, percentage breakdown, donut chart, and recency feed
- **Auto Token Refresh** — Axios interceptor silently refreshes expired access tokens using the refresh token cookie, with a proactive silent refresh scheduled 1 minute before expiry
- **Responsive Dark UI** — Tailwind CSS v4 with a custom design token theme, animated background mesh, and a consistent neon-indigo aesthetic

---

## Tech Stack

| Layer       | Technology                | Purpose                                      |
|-------------|---------------------------|----------------------------------------------|
| Frontend    | React 18 + Vite 5         | UI framework and dev server                  |
| Styling     | Tailwind CSS v4           | Utility-first CSS with custom `@theme`       |
| HTTP Client | Axios 1.6                 | API calls with request/response interceptors |
| Backend     | Node.js 22 + Express 4    | REST API server                              |
| Database    | MongoDB + Mongoose 8      | Document storage and aggregation             |
| Auth        | JSON Web Tokens + bcryptjs| Stateless authentication                     |
| Cookies     | cookie-parser             | HttpOnly refresh token transport             |
| Dev Tools   | nodemon                   | Server hot-reload during development         |

---

## Project Structure

```
decision-roulette/
│
├── server/                           # Express backend
│   ├── index.js                      # App entry — MongoDB connect, middleware, route mounts
│   ├── package.json
│   ├── .env                          # Environment variable template
│   │
|   ├──model/
|   |    ├── userModel.js             # User schema for authentication
|   |    ├── spinModel.js             # Spin schema for stroing the output
|   |    └── optionsModel.js          # Options schema for storing the options of the roullete
|   |    
│   ├── controllers/                  # Business logic (no routing concerns)
│   │   ├── authController.js         # register, login, refresh, logout, me
│   │   ├── optionController.js       # CRUD for wheel options
│   │   ├── spinController.js         # Record and retrieve spin results
│   │   ├── analyticsController.js    # MongoDB aggregation pipeline
│   │   └── healthController.js       # DB + server health check
│   │
│   ├── routes/                       # Thin routers — path to controller mapping only
│   │   ├── authRoutes.js
│   │   ├── optionRoutes.js           # All routes protected by auth middleware
│   │   ├── spinRoutes.js
│   │   ├── analyticsRoutes.js
│   │   └── healthRoutes.js
│   │
│   └── middleware/
│       └── protect.js                # JWT verification — attaches req.user
│
└── client/                           # React frontend
    ├── index.html
    ├── vite.config.js                # Vite + Tailwind plugin + /api proxy
    ├── package.json
    │
    └── src/
        ├── main.jsx                  # React root — wraps app in AuthProvider
        ├── index.css                 # Tailwind v4 @import + @theme tokens + keyframes
        ├───api
        |     └─── apiInsatance.js
        ├───assets
        ├───components
        |      ├─── Navbar.jsx
        |      ├─── Card.jsx
        |      ├─── Wheel.jsx
        |      ├─── Donutchart.jsx
        |      ├─── Empty.jsx
        |      ├─── Input.jsx
        |      ├─── Analytics.jsx
        |      └─── SideCard.jsx
        ├───context
        |       └─── AuthContext.jsx
        ├───helper
        |      └─── timmer.js
        ├───pages                     # Login / Register page
        |      └─── AuthPage.jsx
        ├── App.jsx                   # Main app — spin page, options sidebar, user menu
        └─── AppShell.jsx
       
```

---

## Prerequisites

- **Node.js** v18 or higher — https://nodejs.org
- **MongoDB** v6 or higher — https://www.mongodb.com/try/download/community
  - Or use **MongoDB Atlas** (cloud) — https://www.mongodb.com/atlas

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/decision-roulette.git
cd decision-roulette
```

### 2. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod

# Run manually
mongod --dbpath /data/db

# Or use MongoDB Atlas — paste the connection string into .env
```

### 3. Configure the server

```bash
cd server
cp .env.example .env
```

Open `.env` and fill in your values. Generate secure JWT secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Run the command twice — once for `JWT_SECRET`, once for `JWT_REFRESH_SECRET`.

### 4. Install and start the server

```bash
cd server
npm install
npm run dev       # development (nodemon)
```

Expected output:

```
⏳  Connecting to MongoDB...
✅  MongoDB connected → decision-roulette
🚀  Server running on http://localhost:3001
📡  Accepting requests from http://localhost:5173
```

### 5. Install and start the client

```bash
# In a new terminal, from the project root
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

> The Vite dev server proxies all `/api/*` requests to `http://localhost:3001`, so no CORS issues during development.

---

## Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/decision-roulette

# Express server port
PORT=3001

# URL of the frontend (used for CORS)
CLIENT_URL=http://localhost:5173

# JWT secrets — must be long, random, and kept private
JWT_SECRET=your_64_char_hex_access_token_secret
JWT_REFRESH_SECRET=your_64_char_hex_refresh_token_secret
```

> The server will refuse to start if `JWT_SECRET` or `JWT_REFRESH_SECRET` are missing.

---

## API Reference

All protected routes (marked 🔒) require an `Authorization: Bearer <accessToken>` header.

### Auth — `/api/auth`

| Method | Endpoint             | Auth | Description                                                  |
|--------|----------------------|------|--------------------------------------------------------------|
| POST   | `/api/auth/register` | —    | Create a new account. Returns user + access token.           |
| POST   | `/api/auth/login`    | —    | Sign in with email + password. Returns user + access token.  |
| POST   | `/api/auth/refresh`  | —    | Exchange refresh token cookie for a new access token.        |
| POST   | `/api/auth/logout`   | —    | Clears the refresh token cookie.                             |
| GET    | `/api/auth/me`       | 🔒   | Returns the authenticated user's profile.                    |

**Register request body:**
```json
{
  "username": "spinmaster",
  "email": "user@example.com",
  "password": "secret123"
}
```

**Login request body:**
```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

**Success response (register / login):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "64f...",
      "username": "spinmaster",
      "email": "user@example.com",
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Options — `/api/options` 🔒

| Method | Endpoint           | Description                            |
|--------|--------------------|----------------------------------------|
| GET    | `/api/options`     | Get all wheel options for current user |
| POST   | `/api/options`     | Add a new option to the wheel          |
| PATCH  | `/api/options/:id` | Rename an option                       |
| DELETE | `/api/options/:id` | Delete a single option                 |
| DELETE | `/api/options`     | Clear all options for current user     |

**POST / PATCH request body:**
```json
{ "name": "Pizza", "color": "#6c5ff5", "order": 0 }
```

---

### Spins — `/api/spins` 🔒

| Method | Endpoint     | Description                             |
|--------|--------------|-----------------------------------------|
| POST   | `/api/spins` | Record a spin result                    |
| GET    | `/api/spins` | Get recent spins (`?limit=20`)          |
| DELETE | `/api/spins` | Clear all spin history for current user |

**POST request body:**
```json
{ "choice": "Pizza", "color": "#6c5ff5", "optionId": "64f..." }
```

---

### Analytics — `/api/analytics` 🔒

| Method | Endpoint          | Description                                    |
|--------|-------------------|------------------------------------------------|
| GET    | `/api/analytics`  | Aggregated stats via MongoDB `$group` pipeline |

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSpins": 42,
    "uniqueChoices": 5,
    "topChoice": "Pizza",
    "topChoiceCount": 17,
    "distribution": [
      { "choice": "Pizza", "count": 17, "color": "#6c5ff5", "percentage": 40, "lastSpun": "2025-..." }
    ],
    "recentSpins": [
      { "_id": "...", "choice": "Pizza", "color": "#6c5ff5", "createdAt": "2025-..." }
    ]
  }
}
```

The aggregation pipeline used:
```js
db.spins.aggregate([
  { $match: { userId: ObjectId("...") } },
  { $group: { _id: "$choice", count: { $sum: 1 }, color: { $first: "$color" }, lastSpun: { $max: "$createdAt" } } },
  { $sort: { count: -1 } }
])
```

---

### Health — `/api/health`

| Method | Endpoint      | Description                          |
|--------|---------------|--------------------------------------|
| GET    | `/api/health` | Server status and MongoDB connection |

```json
{
  "success": true,
  "server": "ok",
  "db": "connected",
  "dbName": "decision-roulette",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

---

## MongoDB Schemas

### User

| Field      | Type   | Constraints                                      |
|------------|--------|--------------------------------------------------|
| username   | String | required, unique, 3–30 chars, alphanumeric + `_` |
| email      | String | required, unique, lowercase                      |
| password   | String | required, min 6 chars, bcrypt hashed, `select: false` |
| createdAt  | Date   | auto (timestamps)                                |
| updatedAt  | Date   | auto (timestamps)                                |

### Option

| Field     | Type     | Constraints                          |
|-----------|----------|--------------------------------------|
| name      | String   | required, max 60 chars               |
| color     | String   | required (hex assigned by frontend)  |
| order     | Number   | default 0                            |
| userId    | ObjectId | ref: User, required                  |
| createdAt | Date     | auto                                 |
| updatedAt | Date     | auto                                 |

### Spin

| Field     | Type     | Constraints                          |
|-----------|----------|--------------------------------------|
| choice    | String   | required — winning option name       |
| color     | String   | required — winning segment colour    |
| optionId  | ObjectId | ref: Option (optional)               |
| userId    | ObjectId | ref: User, required                  |
| sessionId | String   | defaults to userId string            |
| createdAt | Date     | auto                                 |

---

## Authentication Flow

```
Register / Login
─────────────────────────────────────────────────────
Client  ──POST /api/auth/login──►  Server
        ◄── accessToken (15 min, in JSON body) ───────
        ◄── refreshToken (7 days, HttpOnly cookie) ────

Authenticated Request
─────────────────────────────────────────────────────
Client  ──GET /api/options──►  Server
        Authorization: Bearer <accessToken>

Token Expired (401 response)
─────────────────────────────────────────────────────
Axios interceptor catches 401
  ──POST /api/auth/refresh──►  Server (sends cookie automatically)
  ◄── new accessToken ──────────────────────────────
  ◄── new refreshToken cookie (rotation) ───────────
  Original request retried with new token

Proactive Silent Refresh
─────────────────────────────────────────────────────
setTimeout fires 1 minute before access token expiry
Silently fetches new access token in the background
```

- **Access token** — stored in `sessionStorage`, attached to requests via Axios request interceptor
- **Refresh token** — stored in `HttpOnly; SameSite=Strict` cookie, never readable by JavaScript
- **Token rotation** — every `/refresh` call issues a new refresh token and invalidates the old one
- **Password security** — bcrypt with 12 salt rounds, hashed in a Mongoose `pre("save")` hook; `select: false` ensures the hash is never included in query results by default

---

## Frontend Architecture

### Component Tree

```
main.jsx
└── AuthProvider          (AuthContext.jsx — auth state, tokens, interceptors)
    └── AppShell.jsx       (loading gate / unauthenticated guard)
        ├── AuthPage.jsx   (login + register with tab switcher)
        └── App.jsx        (authenticated shell)
            ├── Wheel.jsx  (canvas wheel — pure rendering, no state)
            └── Analytics.jsx  (dashboard — stat cards, bar chart, donut, recency)
```

### Tailwind CSS v4

No separate `tailwind.config.js` is required. Configuration lives entirely in `src/index.css`:

```css
@import "tailwindcss";

@theme {
  --color-void: #07070d;
  --color-surface: #0f0f18;
  --color-indigo: #6c5ff5;
  --color-gold: #f0b93a;
  --font-display: "Syne", sans-serif;
  --font-mono: "DM Mono", monospace;
  /* ... */
}
```

Custom keyframe animations are defined in the same file and exposed as `animate-*` Tailwind utilities: `animate-fade-up`, `animate-bounce-in`, `animate-pulse-glow`, `animate-spin-ring`, `animate-pulse-dot`.

### Axios Interceptors

Both interceptors are registered inside `AuthContext.jsx` and automatically ejected on unmount:

1. **Request interceptor** — reads `accessToken` from `sessionStorage` and injects `Authorization: Bearer <token>` on every outgoing request
2. **Response interceptor** — on `401`, calls `POST /api/auth/refresh`, stores the new token, and transparently replays the failed request; on second failure, clears auth state and redirects to login

---

## Scripts

**Server** (run from `/server`):

```bash
npm run dev     # nodemon — restarts on file changes
npm start       # plain node
```

**Client** (run from `/client`):

```bash
npm run dev      # Vite dev server on http://localhost:5173
npm run build    # Production build → /client/dist
npm run preview  # Preview the production build locally
```

---

## Production Build

### 1. Build the client

```bash
cd client && npm run build
# Outputs static files to client/dist/
```

### 2. Serve from Express

Add the following to `server/index.js` after all API routes:

```js
const path = require("path");

// Serve React static files
app.use(express.static(path.join(__dirname, "../client/dist")));

// React Router catch-all
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"));
});
```

### 3. Set production environment variables

```env
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/decision-roulette
PORT=8080
CLIENT_URL=https://yourdomain.com
JWT_SECRET=<64-char-random-secret>
JWT_REFRESH_SECRET=<different-64-char-random-secret>
```

### 4. Start the server

```bash
cd server && npm start
```

The server now serves both the API (`/api/*`) and the React frontend on the same port.

---

## License

MIT
