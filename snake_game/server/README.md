# Server (AI Co-Creation)

## Environment

Create `.env` in project root:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_BASE_URL=https://api.openai.com/v1
PORT=8787
DB_PATH=server/data/app.db
APP_ORIGIN=http://localhost:5173
OPENAI_TEXT_MODEL=gpt-4.1-mini
OPENAI_IMAGE_MODEL=gpt-image-1
VITE_API_BASE_URL=
```

## Run

```bash
npm run dev
```

This starts:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8787`

## Optional Base URLs

- `OPENAI_BASE_URL`:
  - default is official OpenAI API (`https://api.openai.com/v1`)
  - set this if you use a compatible gateway/proxy
- `VITE_API_BASE_URL`:
  - keep empty for same-origin proxy mode in local dev
  - set it in deployment when frontend and backend are on different origins

## Magic Word Mood Metadata

- Magic words:
  - `夜 -> night`
  - `风 -> storm`
  - `梦 -> dream`
- Mood duration on frontend is 10 seconds (`moodExpiresAt` epoch ms).
- `/api/events/word-eaten` accepts optional `mood` and `moodExpiresAt`.
- The backend stores mood in:
  - `word_events.mood`, `word_events.mood_expires_at`
  - `poem_lines.mood`
  - `images.mood`
- SSE events `line_generated` and `image_generated` include `mood` for UI tags.
