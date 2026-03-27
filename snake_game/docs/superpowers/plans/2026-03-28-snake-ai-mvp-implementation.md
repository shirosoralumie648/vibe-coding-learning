# Snake AI Co-Creation MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add OpenAI-backed poem/image co-creation to Snake with backend proxy, SQLite persistence, realtime SSE updates, and anonymous share links.

**Architecture:** Keep the current React canvas snake loop and add a Node/Express backend in the same repository. Frontend sends asynchronous word-eaten events and listens to SSE updates for generated lines/images. Backend persists all run artifacts in SQLite and returns a share URL at run completion.

**Tech Stack:** Vite, React, TypeScript, Express, SQLite (`better-sqlite3`), OpenAI REST API via fetch, Vitest

---

### Task 1: Add backend runtime scaffold

**Files:**
- Create: `server/index.ts`
- Create: `server/config.ts`
- Create: `server/types.ts`
- Create: `server/README.md`
- Modify: `package.json`
- Create: `tsconfig.server.json`

- [ ] Add backend scripts and dependencies
- [ ] Implement Express server bootstrap and health route
- [ ] Add shared config loading (`PORT`, `OPENAI_API_KEY`, `DB_PATH`)
- [ ] Add server TypeScript build config
- [ ] Verify server starts with `npm run dev:server`

### Task 2: Implement SQLite data layer

**Files:**
- Create: `server/db.ts`
- Create: `server/repositories/runsRepo.ts`
- Create: `server/repositories/eventsRepo.ts`
- Create: `server/repositories/poemRepo.ts`
- Create: `server/repositories/imagesRepo.ts`

- [ ] Create/open SQLite DB and run schema migrations
- [ ] Implement CRUD helpers for runs/events/lines/images
- [ ] Add share ID persistence and lookup

### Task 3: Implement AI generation services and queue

**Files:**
- Create: `server/services/openaiClient.ts`
- Create: `server/services/generationService.ts`
- Create: `server/services/jobQueue.ts`

- [ ] Implement poem generation API call
- [ ] Implement image generation API call
- [ ] Add retry wrapper (1 retry each)
- [ ] Add per-run serialized job queue
- [ ] Add “every 3 words generates image” rule

### Task 4: Implement API and SSE routes

**Files:**
- Create: `server/routes/api.ts`
- Create: `server/routes/share.ts`
- Create: `server/services/sseHub.ts`
- Modify: `server/index.ts`

- [ ] Implement `POST /api/runs`
- [ ] Implement `POST /api/events/word-eaten`
- [ ] Implement `GET /api/runs/:runId/stream` (SSE)
- [ ] Implement `POST /api/runs/:runId/finish`
- [ ] Implement `GET /api/share/:shareId`

### Task 5: Integrate frontend with AI run lifecycle

**Files:**
- Modify: `src/App.tsx`
- Create: `src/services/api.ts`
- Create: `src/services/sse.ts`
- Create: `src/data/wordPool.ts`
- Modify: `src/index.css`

- [ ] Add mixed-language food words
- [ ] Start run when game starts/restarts
- [ ] Emit `word-eaten` event on score increments
- [ ] Subscribe to SSE and render poem/image panel
- [ ] Finish run on game over and show share URL

### Task 6: Tests and verification

**Files:**
- Create: `server/services/generationService.test.ts`
- Create: `server/repositories/runsRepo.test.ts`
- Modify: existing frontend tests if needed

- [ ] Add backend unit tests for rule logic and share creation
- [ ] Ensure frontend tests remain green
- [ ] Run `npm run test -- --run`
- [ ] Run `npm run build`

