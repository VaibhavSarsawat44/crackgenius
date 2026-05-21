# CrackGenius — Full Platform Architecture

> **Tagline:** Crack Every Exam. Genius Every Step.

## 1. Product Vision

AI-driven government career OS for India. Closes the loop: **Profile → Eligibility → Resume → Risk → Action Plan → Preparation → Outcome**.

**MVP (implemented in this repo):**
- Smart Profile Builder
- Exam Eligibility Matcher (8 exams, rule engine)
- AI Resume Analyzer (heuristic ATS + risk)
- Rejection Prediction Engine
- AI Action Plan
- Preparation Hub (syllabus tracker)
- Rejection Diary
- Auth (email/password)

**Phase 2:** Pinecone RAG, Gemini mentor, Razorpay, WhatsApp alerts, admin CMS, PostgreSQL production.

---

## 2. System Architecture

```
Next.js (BFF + UI) → API Routes → Prisma → SQLite/PostgreSQL
                    → Eligibility Engine (pure TS rules)
                    → Resume Analyzer (heuristics → LLM later)
                    → Prediction Engine (scoring model)
```

**Scale path:** Extract workers (BullMQ + Redis) → ECS microservices → Pinecone RAG.

---

## 3. Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, Tailwind 4, TypeScript |
| Backend | Next.js API Routes, NextAuth |
| Database | Prisma 6 + SQLite (dev) / PostgreSQL (prod) |
| Cache/Queue | Redis + BullMQ (planned) |
| Vector DB | Pinecone (planned) |
| AI | Gemini Flash (chat), Claude (explain), rules-first eligibility |

**Monorepo:**
- `apps/web` — Next.js app
- `packages/database` — Prisma
- `packages/eligibility-engine` — Rule engine
- `packages/shared` — Types

---

## 4. Database Design

See `packages/database/prisma/schema.prisma` — Users, Profiles, Exams, EligibilityResults, Resumes, Predictions, Rejections, Plans, Syllabus.

**Production:** Switch datasource to `postgresql` in schema and use Docker Compose.

---

## 5. AI Architecture

| Feature | MVP | Production |
|---------|-----|------------|
| Eligibility | JSON rules, no LLM | + notification RAG |
| Resume | Heuristic ATS | + Gemini structured JSON |
| Prediction | Weighted heuristic | + LightGBM on outcomes |
| Mentor | — | Gemini + tool calling |
| Recommendations | Rule-based action plan | + collaborative filtering |

**Cost rule:** Rule engine first; cache eligibility 7d; batch embeddings nightly.

---

## 6–15. Remaining Sections

Full investor-grade detail for APIs, UI/UX, DevOps, monetization (Free ₹0 / Pro ₹299 / Genius ₹599), GTM, pitch deck, and 12-week MVP roadmap are documented in the initial architecture session.

**Key moat:** Eligibility rule graph + rejection outcome flywheel + SEO exam pages.

---

## API Routes (Implemented)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Sign up |
| * | `/api/auth/[...nextauth]` | Login session |
| GET/PATCH | `/api/profile` | Profile CRUD |
| GET/POST | `/api/eligibility` | Compute eligibility |
| GET/POST | `/api/resumes` | Resume upload/analyze |
| GET/POST | `/api/predictions` | Run prediction |
| GET | `/api/recommendations` | Action plan |
| GET/PATCH | `/api/preparation` | Syllabus progress |
| GET/POST | `/api/rejections` | Rejection diary |

---

## Security

- NextAuth JWT sessions
- Password bcrypt hashing
- Server-side auth on all `/api/*` routes
- Disclaimer: not government-affiliated

---

*CrackGenius © 2026 — Built for Indian scale.*
