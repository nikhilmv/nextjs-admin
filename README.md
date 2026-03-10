# NEXUS — Next.js Admin Panel

A production-ready admin panel with register, login, and dashboard built with **Next.js 14 App Router**.

## 🗂 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── login/route.ts      # POST /api/login
│   │   ├── register/route.ts   # POST /api/register
│   │   └── logout/route.ts     # POST /api/logout
│   ├── login/page.tsx          # Login page
│   ├── register/page.tsx       # Register page
│   ├── dashboard/
│   │   ├── page.tsx            # Server component (auth check)
│   │   └── DashboardClient.tsx # Client dashboard UI
│   ├── globals.css             # All styles
│   └── layout.tsx
├── lib/
│   └── auth.ts                 # User store + JWT secret
└── middleware.ts               # Route protection
```

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set your JWT secret (optional, defaults to dev value)
echo "JWT_SECRET=your-super-secret-key" > .env.local

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

## ✅ Features

- **Register** with first name, last name, email & password
- **Login** with JWT cookie authentication
- **Protected routes** via Next.js middleware
- **Logout** clears the auth cookie
- **Dashboard** with stats, user table, and activity feed
- **Password hashing** with bcryptjs
- **Form validation** client + server side

## 🗄 Adding a Real Database

The current `src/lib/auth.ts` uses an in-memory array — data resets on server restart.

To persist data, replace it with **Prisma + PostgreSQL**:

```bash
npm install prisma @prisma/client
npx prisma init
```

Then define a `User` model in `prisma/schema.prisma` and update `findUserByEmail` and `createUser` to use Prisma client calls.

## 🔒 Security Notes

- Change `JWT_SECRET` in production via environment variable
- Enable HTTPS in production (`secure: true` cookie flag is auto-set)
- Add rate limiting to `/api/login` to prevent brute force
- Consider refresh token rotation for long sessions
