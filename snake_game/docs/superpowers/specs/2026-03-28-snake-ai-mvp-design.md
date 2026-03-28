# Snake AI Co-Creation MVP Design

Date: 2026-03-28  
Project: `snake_game`

## 1. Goal
Upgrade Snake into an AI co-creation experience with these confirmed constraints:

- Real OpenAI integration (no frontend key exposure)
- Backend proxy architecture
- Mixed language word mode (`zh/en`)
- Image generation every 3 eaten words
- Gameplay must not pause while AI generates
- Session output persisted in SQLite
- Anonymous share link for each finished run
- Current phase scope: MVP only (not full 10-feature roadmap)

## 2. Scope (MVP)

### Included

- Word-based food labels in Snake
- Backend session lifecycle (`run start -> word events -> finish`)
- AI poem line per eaten word
- AI image per 3 words
- Realtime feed via SSE
- End-of-run anonymous share page
- SQLite persistence (`runs`, `word_events`, `poem_lines`, `images`)

### Excluded (Later phases)

- Magic words mood transforms
- Story branches and riddles
- Reverse sentence reconstruction mode
- User input co-creation prompts
- Achievements and leaderboard
- Panoramic seamless scroll art

## 3. Architecture

### Frontend (existing Vite + React + TS)

- Keep current canvas-based snake engine
- Add co-creation side panel:
  - live poem lines
  - generated image cards
  - run/share status
- On eat event:
  - send async `word-eaten` event
  - never block game loop
- On run finish:
  - request share URL and show copyable link

### Backend (new Express + TS)

- API routes under `/api`
- Share page route under `/share/:shareId`
- In-memory async queue for generation jobs
- SSE publisher for per-run updates
- OpenAI adapter:
  - text generation for poem lines
  - image generation for visual cards

### Data Persistence

- SQLite database file on disk in `server/data/app.db`
- Schema:
  - `runs`
  - `word_events`
  - `poem_lines`
  - `images`

## 4. API Contract

### POST `/api/runs`

- Request:
  - `theme: string`
  - `languageMode: "mixed"`
- Response:
  - `runId: string`

### POST `/api/events/word-eaten`

- Request:
  - `runId: string`
  - `word: string`
  - `index: number`
  - `score: number`
- Response:
  - `accepted: true`
- Behavior:
  - persist event immediately
  - enqueue async generation

### GET `/api/runs/:runId/stream` (SSE)

- Event `line_generated`:
  - poem line payload
- Event `image_generated`:
  - image payload
- Event `generation_error`:
  - non-blocking generation failure message

### POST `/api/runs/:runId/finish`

- Marks run finished
- Creates `shareId`
- Response:
  - `shareId: string`
  - `shareUrl: string`

### GET `/api/share/:shareId`

- Anonymous read-only HTML page with:
  - run metadata
  - poem timeline
  - image timeline
  - final score

## 5. Generation Rules

- Poem line: generate for every eaten word
- Image: generate when `index % 3 === 0`
- Prompt context:
  - current word
  - recent words
  - run theme
  - mixed-language style instruction

## 6. Reliability

- All generation work async and non-blocking
- On failure:
  - record issue in logs
  - emit `generation_error` SSE event
- Retry policy:
  - at most 1 retry for line generation
  - at most 1 retry for image generation

## 7. Security

- `OPENAI_API_KEY` read from backend `.env` only
- No key in client bundle
- Input validation on all mutating endpoints
- Share URLs rely on random unguessable `shareId`

## 8. Testing and Verification

- Backend tests:
  - DB insert paths
  - run finish/share creation
  - image every 3 words rule
- Frontend tests:
  - basic shell still renders
  - control buttons still functional
- Project checks:
  - `npm run test -- --run`
  - `npm run build`

## 9. Open Questions Resolved

- Model provider: OpenAI only
- First version scope: MVP
- Language: mixed
- Image cadence: every 3 words
- Key management: backend `.env`
- Runtime behavior: async, no pause
- Sharing: server-side stored anonymous link
- Persistence: SQLite
