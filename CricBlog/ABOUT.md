# 🏏 CricBlog — Project Documentation

> **CricBlog** is a full-stack, AI-powered cricket blogging platform that automatically generates, publishes, and serves SEO-optimized cricket content — match predictions, Dream11 tips, pitch reports, and deep-dive analyses. The platform is designed to be largely autonomous, using a job-queue system and the Grok AI API to create high-quality articles with minimal human intervention.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Frontend — CricBlog (Next.js)](#frontend--cricblog-nextjs)
4. [Backend — cricblog-backend (Node.js / Express)](#backend--cricblog-backend-nodejs--express)
5. [AI Content Pipeline](#ai-content-pipeline)
6. [Database Schema](#database-schema)
7. [API Reference](#api-reference)
8. [Environment Variables](#environment-variables)
9. [Tech Stack Summary](#tech-stack-summary)

---

## Overview

CricBlog solves a real problem in cricket media: producing consistent, timely, and keyword-rich content around IPL matches at scale. The system:

- **Automatically detects** upcoming IPL matches every hour via a scheduled cron job.
- **Generates** 3 unique articles per match (prediction, Dream11, pitch-report) using the Grok AI model.
- **Performs quality control** — discarding content that doesn't meet a minimum word count.
- **Deduplicates** articles using slugs and titles to avoid republishing.
- **Injects internal links** to related articles for better SEO page authority.
- **Serves content** to a fast, statically-rendered Next.js frontend with ISR (Incremental Static Regeneration).

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  CricBlog Frontend                  │
│            (Next.js 15, TypeScript, ISR)            │
│                                                     │
│  pages/           → Homepage: Post listing grid     │
│  pages/[slug]     → Individual post view (SSR/ISR)  │
│  src/lib/data.ts  → Post type definitions           │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP (REST API)
                      │ GET /api/posts
                      │ GET /api/posts/:slug
                      ▼
┌─────────────────────────────────────────────────────┐
│              cricblog-backend (Express 5)            │
│                                                     │
│  Routes      → /api/posts, /api/admin, /api/sitemap │
│  Services    → CricAPI, Grok, Content Generator     │
│  Queue       → BullMQ (Redis-backed) job queue      │
│  Cron        → node-cron, runs every hour           │
│  Models      → Post, Keyword (MongoDB / Mongoose)   │
│  Middleware  → Helmet, Rate Limit, Mongo Sanitize   │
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

## Frontend — CricBlog (Next.js)

**Location:** `c:/Users/user/Documents/CricBlog`

### Tech Stack
| Tool | Version | Purpose |
|---|---|---|
| Next.js | latest | React framework with SSR/ISR |
| TypeScript | ^5 | Type safety |
| React | latest | UI library |
| isomorphic-dompurify | ^2.0.0 | Sanitizes HTML content for safe rendering |

### Key Pages & Routes

| Route | Component | Description |
|---|---|---|
| `/` | `page.tsx` | Homepage — fetches and displays a grid of all blog posts |
| `/[slug]` | `[slug]/page.tsx` | Dynamic post page — renders individual article by slug |

### Data Fetching Strategy

The frontend uses **Next.js Server Components** with `fetch()` and ISR:

```ts
// Fetches posts every 60 seconds (ISR revalidation)
const res = await fetch(`${apiBaseUrl}/api/posts`, {
  next: { revalidate: 60 },
});
```

This means pages are statically pre-rendered but auto-refreshed in the background without a full rebuild, providing fast load times and up-to-date content.

### `Post` Type (from `src/lib/data.ts`)

```ts
export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML string for SSR rendering
  category: string;
  date: string;
  author: string;
  imageUrl: string;
};
```

### SEO
- Each page exports a `metadata` object for Next.js to inject `<title>` and `<meta name="description">` tags.
- Blog post slugs are human-readable and generated from titles (e.g., `ipl-2026-rcb-vs-mi-prediction`).

---

## Backend — cricblog-backend (Node.js / Express)

**Location:** `c:/Users/user/Documents/cricblog-backend`

### Tech Stack
| Package | Version | Purpose |
|---|---|---|
| express | ^5.2.1 | HTTP server & routing |
| mongoose | ^9.3.3 | MongoDB ODM |
| bullmq | ^5.71.1 | Redis-backed distributed job queue |
| ioredis / redis | ^5.x | Redis client for BullMQ |
| node-cron | ^4.2.1 | Scheduled task runner |
| openai (sdk) | ^6.33.0 | Used as SDK base (configured for Grok/xAI) |
| helmet | ^8.1.0 | Security HTTP headers |
| express-rate-limit | ^8.3.1 | API rate limiting (100 req/hr per IP) |
| express-mongo-sanitize | ^2.2.0 | NoSQL injection prevention |
| jsonwebtoken | ^9.0.3 | Admin route authentication |
| slugify | ^1.6.8 | URL-safe slug generation |
| winston | ^3.19.0 | Structured application logging |
| axios | ^1.14.0 | HTTP client for external API calls |
| dotenv | ^17.3.1 | Environment variable management |

### Folder Structure

```
src/
├── app.js              # Express app setup, middleware, routes
├── server.js           # HTTP server entry point
├── config/             # DB connection, Redis config
├── controllers/        # Route handler functions
├── cron/
│   └── cronJobs.js     # Scheduled match-checking cron (every hour)
├── middlewares/
│   └── errorHandler.js # Global error handler
├── models/
│   ├── Post.js         # Blog post schema
│   └── Keyword.js      # SEO keyword tracking schema
├── queues/
│   └── contentQueue.js # BullMQ queue definition
├── routes/
│   ├── postRoutes.js   # /api/posts
│   ├── adminRoutes.js  # /api/admin (JWT-protected)
│   └── sitemapRoutes.js# /api/sitemap
├── services/
│   ├── cricApiService.js          # Fetches IPL match data
│   ├── grokService.js             # Calls Grok AI for content
│   ├── contentGeneratorService.js # Orchestrates the full pipeline
│   ├── iplService.js              # IPL-related helpers
│   └── keywordService.js          # Keyword generation & tracking
├── utils/
│   └── logger.js       # Winston logger instance
└── workers/            # BullMQ worker to process queued jobs
```

### Security Middleware

The backend enforces multiple layers of security:
- **`helmet`** — sets secure HTTP response headers
- **`express-rate-limit`** — limits `/api/*` to 100 requests per IP per hour
- **`express-mongo-sanitize`** — strips `$` and `.` from user inputs to prevent NoSQL injection
- **`jsonwebtoken`** — protects `/api/admin` routes with JWT verification
- **Body size limit** — `express.json({ limit: '10kb' })` prevents large payload attacks

---

## AI Content Pipeline

This is the core of CricBlog's automation. The pipeline runs fully automatically on a schedule.

### Flow Diagram

```
  Hourly Cron Job (node-cron)
         │
         ▼
  cricApiService.getUpcomingMatches()
  (Fetches live IPL match schedule)
         │
         ▼
  contentQueue.add('generate-content', match)
  (Adds to BullMQ Redis queue with unique job ID: match-<id>)
         │
         ▼
  BullMQ Worker picks up job
         │
         ▼
  contentGeneratorService.generateContentForMatch(match)
         │
         ├──▶ keywordService.generateAndStoreKeywords()
         │     (Generates SEO keywords for prediction / dream11 / pitch-report)
         │
         ├──▶ grokService.generateBlogContent()
         │     (Calls Grok AI with match info + keywords to produce HTML article)
         │
         ├──▶ qualityCheck() — ensures minimum 150 words
         │
         ├──▶ injectInternalLinks() — appends related article links
         │
         ├──▶ Duplicate check (slug + title uniqueness in DB)
         │
         └──▶ Post.save() — persists to MongoDB
```

### Categories Generated Per Match

Every IPL match triggers generation of **3 articles**:

| Category | Description |
|---|---|
| `prediction` | Match prediction article with tactical analysis |
| `dream11` | Fantasy team picks with player stats justification |
| `pitch-report` | Ground and pitch condition report |

### Quality Control

Generated content goes through a quality gate:
- **Strips HTML tags** and counts plain-text words
- **Minimum word count: 150** — articles below this threshold are logged as warnings and discarded
- **Duplicate detection** — uses both `slug` and `title` to prevent re-publishing identical content

---

## Database Schema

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
  createdAt:   Date,  // auto by Mongoose timestamps
  updatedAt:   Date   // auto by Mongoose timestamps
}
```

> A full-text index is set on `title`, `content`, and `tags` to support search queries.

### `Keyword` Model

Tracks generated SEO keywords and their usage frequency to avoid repetition and bias keyword selection toward less-used terms.

---

## API Reference

### Public Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/posts` | Returns all published blog posts |
| `GET` | `/api/posts/:slug` | Returns a single post by slug |
| `GET` | `/api/sitemap` | Returns sitemap data for SEO indexing |
| `GET` | `/health` | Health check — returns `{ status: 'OK' }` |

### Admin Endpoints (JWT-Protected)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/...` | Admin operations (post management, etc.) |

> Admin routes require a valid JWT Bearer token in the `Authorization` header.

---

## Environment Variables

Create a `.env` file in `cricblog-backend/` based on `.env.example`:

```env
# Server Config
PORT=5000

# Database Config
MONGODB_URI=mongodb://localhost:27017/cricblog

# Grok API (Required for content generation pipeline)
GROK_API_KEY=your_xai_api_key_here
```

> **Note:** The Grok API key is obtained from [x.ai](https://x.ai). The backend uses `openai` npm SDK pointed at the xAI base URL, as xAI's API is OpenAI-compatible.

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React, TypeScript |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB (via Mongoose) |
| **Job Queue** | BullMQ (Redis-backed) |
| **Scheduler** | node-cron |
| **AI / LLM** | Grok (xAI) via OpenAI-compatible SDK |
| **Security** | Helmet, Rate Limiting, JWT, Mongo Sanitize |
| **Logging** | Winston |
| **Deployment** | Node.js server (backend) + Vercel/Node (frontend) |

---

*Last updated: April 2026*
