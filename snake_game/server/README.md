# Server (AI Co-Creation)

## Environment

Create `.env` in project root:

```bash
OPENAI_API_KEY=your_key_here
PORT=8787
DB_PATH=server/data/app.db
APP_ORIGIN=http://localhost:5173
OPENAI_TEXT_MODEL=gpt-4.1-mini
OPENAI_IMAGE_MODEL=gpt-image-1
```

## Run

```bash
npm run dev
```

This starts:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8787`
