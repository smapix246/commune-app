# ◈ Commune — Full-Stack Social Community App

A full-stack social community web app built with **React + Node.js/Express + SQLite**.

---

## 🗂 Project Structure

```
app/
├── backend/          # Node.js + Express API
│   ├── server.js     # Entry point
│   ├── db.js         # SQLite setup (better-sqlite3)
│   ├── middleware/
│   │   └── auth.js   # JWT middleware
│   └── routes/
│       ├── auth.js   # Auth routes
│       ├── posts.js  # Posts routes
│       └── users.js  # Users routes
│
└── frontend/         # React app
    └── src/
        ├── App.js
        ├── index.css
        ├── context/
        │   └── AuthContext.js
        ├── utils/
        │   └── api.js
        ├── components/
        │   ├── Navbar.js
        │   ├── PostCard.js
        │   └── ProtectedRoute.js
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── ForgotPassword.js
            ├── Feed.js
            └── Profile.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm

---

### 1. Backend Setup

```bash
cd app/backend
npm install
node server.js
```

Backend runs on: **http://localhost:5000**

**Environment Variables** (optional, create `.env`):
```
JWT_SECRET=your-strong-secret-here
PORT=5000
```

---

### 2. Frontend Setup

```bash
cd app/frontend
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

The `"proxy": "http://localhost:5000"` in `package.json` forwards API calls automatically.

---

## ✅ Features

### Auth
| Feature | Endpoint |
|---|---|
| Register | `POST /api/auth/register` |
| Login | `POST /api/auth/login` |
| Get current user | `GET /api/auth/me` |
| Forgot password | `POST /api/auth/forgot-password` |
| Reset password | `POST /api/auth/reset-password` |

> **Note on Password Reset**: In development, the reset token is returned in the API response. In production, replace this with actual email sending via Nodemailer or a service like SendGrid/Resend.

### Posts
| Feature | Endpoint |
|---|---|
| Get feed | `GET /api/posts` |
| Create post | `POST /api/posts` |
| Delete post | `DELETE /api/posts/:id` |
| Like / unlike | `POST /api/posts/:id/like` |
| Get comments | `GET /api/posts/:id/comments` |
| Add comment | `POST /api/posts/:id/comments` |

### Users
| Feature | Endpoint |
|---|---|
| Get profile | `GET /api/users/:username` |
| Update profile | `PUT /api/users/profile/update` |
| Follow / unfollow | `POST /api/users/:id/follow` |
| Search users | `GET /api/users?q=query` |

---

## 🔐 Protected Routes

All routes except `/login`, `/register`, `/forgot-password` require a valid JWT.

The `ProtectedRoute` component in React redirects unauthenticated users to `/login`.

---

## 🗄 Database Schema

Tables: `users`, `posts`, `likes`, `comments`, `follows`

SQLite DB file is created automatically at `backend/community.db` on first run.

---

## 🎨 Design

- Dark editorial theme with warm amber accents
- **Playfair Display** (serif) + **DM Sans** (sans-serif)
- Fully responsive layout

---

## 🔧 Production Tips

1. Change `JWT_SECRET` to a strong random string
2. Add real email sending for password reset
3. Add rate limiting (`express-rate-limit`)
4. Add HTTPS / deploy behind a reverse proxy (nginx)
5. Use environment variables for all secrets
