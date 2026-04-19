# 🏏 IPLMatchHub

> **IPLMatchHub** is a full-stack, AI-powered cricket blogging platform that automatically generates, publishes, and serves SEO-optimized IPL content — match predictions, Dream11 tips, pitch reports, and in-depth analyses. Built to scale, the system runs largely on autopilot using a job-queue pipeline and the Grok AI API.

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2015-black?logo=next.js)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2F%20Express%205-green?logo=node.js)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Queue-BullMQ%20%2F%20Redis-DC382D?logo=redis)](https://docs.bullmq.io/)
[![Grok AI](https://img.shields.io/badge/AI-Grok%20(xAI)-blueviolet)](https://x.ai/)
[![License](https://img.shields.io/badge/License-ISC-blue)](LICENSE)

---

## 📁 Repository Structure

```
IPLMatchHub/
├── CricBlog/              # Next.js 15 frontend (TypeScript)
└── cricblog-backend/      # Node.js / Express 5 backend
```

This is a **monorepo** containing both the frontend and backend as independent sub-projects. Each has its own `package.json`, `.gitignore`, and environment configuration.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────┐
│                  CricBlog Frontend                  │
│            (Next.js 15, TypeScript, ISR)            │
│                                                     │
│  /               → Homepage: Post listing grid      │
│  /[slug]         → Individual post view (SSR/ISR)   │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP REST API
                      │ GET /api/posts
                      │ GET /api/posts/:slug
                      ▼
┌─────────────────────────────────────────────────────┐
│              cricblog-backend (Express 5)            │
│                                                     │
│  Routes    → /api/posts, /api/admin, /api/sitemap   │
│  Services  → CricAPI, Grok, Content Generator       │
│  Queue     → BullMQ (Redis-backed) job queue        │
│  Cron      → node-cron, runs every hour             │
│  Models    → Post, Keyword (MongoDB / Mongoose)     │
│  Security  → Helmet, Rate Limit, Mongo Sanitize     │
└──────┬──────────────────────────┬───────────────────┘
       │                          │
       ▼                          ▼
  MongoDB Atlas              Redis (BullMQ)
  (Post & Keyword store)     (Job Queue)
       │
       ▼
  Grok AI API (xAI)
  (Content generation)
```

---

## ⚡ Quick Start

### Prerequisites

- Node.js `>=18`
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Redis (local or [Upstash](https://upstash.com/))
- A [Grok (xAI)](https://x.ai/) API key

---

### 1. Clone the Repository

```bash
git clone https://github.com/Janipalli-Teja/IPLMatchHub.git
cd IPLMatchHub
```

---

### 2. Backend Setup (`cricblog-backend`)

```bash
cd cricblog-backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
# Server
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/cricblog

# Grok AI (xAI) — https://x.ai/
GROK_API_KEY=your_xai_api_key_here
```

Start the backend:

```bash
# Development (with auto-reload via nodemon)
npm run dev

# Production
npm start
```

The backend will be available at `http://localhost:5000`.

---

### 3. Frontend Setup (`CricBlog`)

```bash
cd CricBlog
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the dev server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`.

---

## 🤖 AI Content Pipeline

The core automation loop runs entirely on schedule with no manual intervention required.

```
Hourly Cron Job (node-cron)
        │
        ▼
cricApiService.getUpcomingMatches()
        │
        ▼
contentQueue.add('generate-content', match)   ← BullMQ Redis queue
        │
        ▼
BullMQ Worker picks up job
        │
        ├──▶ keywordService.generateAndStoreKeywords()
        │     (SEO keywords: prediction / dream11 / pitch-report)
        │
        ├──▶ grokService.generateBlogContent()
        │     (Grok AI generates full HTML article)
        │
        ├──▶ qualityCheck()  — minimum 150 words
        │
        ├──▶ injectInternalLinks()  — appends related post links
        │
        ├──▶ Duplicate check (slug + title uniqueness)
        │
        └──▶ Post.save()   → Persisted to MongoDB
```

### Content Categories Generated Per Match

| Category | Description |
|---|---|
| `prediction` | Match prediction with tactical analysis |
| `dream11` | Fantasy team picks with player stats justification |
| `pitch-report` | Ground and pitch condition report |

---

## 🌐 API Reference

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/posts` | Returns all published blog posts |
| `GET` | `/api/posts/:slug` | Returns a single post by its slug |
| `GET` | `/api/sitemap` | Returns sitemap data for SEO indexing |
| `GET` | `/health` | Health check — `{ status: 'OK' }` |

### Admin Endpoints *(JWT-Protected)*

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/...` | Admin operations (post management) |

> Admin routes require a valid JWT Bearer token in the `Authorization` header.

---

## 🗄️ Database Schema

### `Post` Model

```js
{
  title:       String  (required, unique),
  slug:        String  (required, unique),
  content:     String  (required, HTML),
  tags:        [String],
  status:      'draft' | 'published',
  category:    'prediction' | 'dream11' | 'pitch-report' | 'general' | 'playing-11',
  scheduledAt: Date,
  createdAt:   Date,  // auto via Mongoose timestamps
  updatedAt:   Date   // auto via Mongoose timestamps
}
```

> A full-text index is set on `title`, `content`, and `tags` for search support.

### `Keyword` Model

Tracks generated SEO keywords and their usage frequency to avoid repetition and bias selection toward under-used terms.

---

## 🔐 Security

| Layer | Implementation |
|---|---|
| HTTP Headers | `helmet` — secure response headers |
| Rate Limiting | `express-rate-limit` — 100 req/hr per IP |
| NoSQL Injection | `express-mongo-sanitize` — strips `$` / `.` from input |
| Auth | `jsonwebtoken` — JWT-protected admin routes |
| Payload Size | `express.json({ limit: '10kb' })` |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React, TypeScript, ISR |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB via Mongoose |
| **Job Queue** | BullMQ (Redis-backed) |
| **Scheduler** | node-cron (hourly) |
| **AI / LLM** | Grok (xAI) via OpenAI-compatible SDK |
| **Security** | Helmet, Rate Limiting, JWT, Mongo Sanitize |
| **Logging** | Winston |
| **Deployment** | Vercel (frontend) + Node.js server (backend) |

---

## 📂 Frontend Structure (`CricBlog`)

```
CricBlog/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Homepage — post listing grid
│   │   ├── [slug]/page.tsx    # Dynamic post page (SSR/ISR)
│   │   ├── layout.tsx         # Root layout
│   │   ├── globals.css        # Global styles
│   │   ├── loading.tsx        # Loading UI
│   │   └── error.tsx          # Error boundary
│   └── lib/
│       └── data.ts            # Post type definitions
├── next.config.mjs
├── package.json
└── tsconfig.json
```

## 📂 Backend Structure (`cricblog-backend`)

```
cricblog-backend/
└── src/
    ├── app.js                         # Express app, middleware, routes
    ├── server.js                      # HTTP server entry point
    ├── config/                        # DB & Redis connection setup
    ├── controllers/                   # Route handler functions
    ├── cron/cronJobs.js               # Hourly match-check scheduler
    ├── middlewares/                   # Auth, error handler, cache
    ├── models/Post.js                 # Blog post Mongoose schema
    ├── models/Keyword.js              # SEO keyword tracking schema
    ├── queues/contentQueue.js         # BullMQ queue definition
    ├── routes/                        # postRoutes, adminRoutes, sitemapRoutes
    ├── services/
    │   ├── cricApiService.js          # Fetches IPL match schedule
    │   ├── grokService.js             # Grok AI content generation
    │   ├── contentGeneratorService.js # Full pipeline orchestration
    │   ├── iplService.js              # IPL helpers
    │   └── keywordService.js          # Keyword generation & tracking
    ├── utils/logger.js                # Winston logger
    └── workers/contentWorker.js       # BullMQ job processor
```

---

## 🤝 Contributing

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

*Last updated: April 2026*
