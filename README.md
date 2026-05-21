# CrackGenius

**Crack Every Exam. Genius Every Step.**

AI-powered government exam career platform for Indian students.

![Build](https://img.shields.io/badge/build-passing-success)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Prisma](https://img.shields.io/badge/Prisma-6-blue)

## Features (MVP — Live)

| Feature | Route |
|---------|-------|
| Landing & Auth | `/`, `/register`, `/login` |
| Dashboard | `/dashboard` |
| Smart Profile | `/profile` |
| Exam Eligibility (8 exams) | `/exams` |
| Resume Analyzer | `/resume` |
| Selection Predictor | `/predictions` |
| AI Action Plan | `/action-plan` |
| Syllabus Tracker | `/preparation` |
| Rejection Diary | `/rejections` |

## Quick Start (Windows)

```powershell
cd "c:\Users\shubh\OneDrive\Desktop\New folder"

# Install
npm install

# Database (SQLite — no Docker needed)
npm run setup

# Run app
npm run dev
```

Open **http://localhost:3000**

### First-time user flow

1. **Register** → `/register`
2. **Profile** → add DOB, category (OBC/SC/etc), qualification, skills
3. **Exams** → see SSC CGL, IBPS PO, RRB NTPC eligibility
4. **Resume** → paste resume text → get ATS score
5. **Predictions** → select exam → see selection chance
6. **Action Plan** → personalized next steps

## Production (PostgreSQL + Docker)

```powershell
docker compose up -d
```

Change `packages/database/prisma/schema.prisma` datasource to `postgresql`, update `.env`:

```
DATABASE_URL="postgresql://crackgenius:crackgenius@localhost:5432/crackgenius"
```

Then: `npm run setup`

## Project Structure

```
crackgenius/
├── apps/web/                    # Next.js 15 app
├── packages/
│   ├── database/                # Prisma + seed
│   ├── eligibility-engine/      # Age, education, skills rules
│   └── shared/                  # TypeScript types
├── docs/ARCHITECTURE.md         # Full system design
└── docker-compose.yml           # Postgres + Redis
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run setup` | Generate DB + seed |
| `npm run db:push` | Sync schema |
| `npm run db:seed` | Seed states, exams, plans |

## Tech Stack

Next.js · TypeScript · Prisma · SQLite/PostgreSQL · NextAuth · Tailwind CSS

## Roadmap

- [ ] Gemini AI resume + mentor chat
- [ ] Razorpay subscriptions
- [ ] Pinecone RAG on notifications
- [ ] Admin panel
- [ ] WhatsApp exam alerts
- [ ] React Native app

## Disclaimer

Not affiliated with SSC, UPSC, IBPS, or any government body. Always verify eligibility from official notifications.

## Architecture

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for full system design, AI pipelines, monetization, and scaling strategy.
