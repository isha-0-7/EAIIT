# EAIIT-Frontend

The EAIIT learning platform: create courses from approved documents, review and publish them, assign them, and certify the people who pass.

This is the R1 frontend. It runs on a demo backend in the browser until the real one exists.

## Requirements

Node.js 22.22.2 or later in the 22 line, or 24.15 or later in the 24 line.

## Getting started

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and choose a demo account.

## Demo accounts

Every account uses the password `Learning-2027` and the verification code `246810`.

| Role | Email |
| --- | --- |
| Platform admin | anika.rao@eaiit.example |
| Tenant admin | rohan.mehta@sahyadri.example |
| Author | priya.nair@sahyadri.example |
| Reviewer | dev.kulkarni@sahyadri.example |
| Manager | sara.thomas@sahyadri.example |
| Learner | arjun.iyer@sahyadri.example |

The learner's course “Customer service in practice” has one of every activity type.

**Demo** in the header switches role, simulates an AI outage and resets the data. Data stays in your browser. No email is sent and no AI service is called.

## Connecting the real backend

In `.env.local`, set `NEXT_PUBLIC_API_MODE=live` and `NEXT_PUBLIC_API_BASE_URL` to the backend's address, then build again. The endpoints are listed in `lib/api/mock/handlers/`, and their data in `lib/validations/`.

## Commands

Run these in the project root.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run check` | Run type checking, linting and tests |
| `npm run typecheck` | Check types |
| `npm run lint` | Run ESLint |
| `npm run test` | Run unit, component and integration tests |
| `npm run test:e2e` | Run Playwright tests against the production build |

Before the first end-to-end run, install the browser with `npx playwright install chromium`.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md): structure, routes and design decisions
- [TRACEABILITY.md](TRACEABILITY.md): BRD requirements, where they live and how they're tested
- [CLAUDE.md](CLAUDE.md): rules for AI agents working in this repository
- `.claude/skills/`: detailed conventions by topic
