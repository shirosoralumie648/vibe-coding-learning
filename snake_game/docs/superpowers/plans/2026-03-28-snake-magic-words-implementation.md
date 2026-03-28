# Snake Magic Words Phase-1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement magic-word mood shifting with 3 moods, 10-second duration, Framer Motion heavy VFX, and backend mood-aware generation metadata.

**Architecture:** Add a frontend mood state machine and VFX layer that reacts to magic words (`夜`, `风`, `梦`) without blocking gameplay. Extend backend event/storage/prompt pipeline to carry mood metadata so poem/image outputs and share pages reflect mood context.

**Tech Stack:** React + TypeScript, Framer Motion, Express + SQLite, Vitest

---

### Task 1: Add mood domain primitives and tests

**Files:**
- Create: `src/magic/magicWordsConfig.ts`
- Create: `src/magic/moodUtils.ts`
- Create: `src/magic/moodUtils.test.ts`

- [ ] **Step 1: Write failing tests for mood matching and timing helpers**
Run: `npm run test -- --run src/magic/moodUtils.test.ts`  
Expected: fail because files/functions do not exist yet.

- [ ] **Step 2: Implement mood config + pure helpers**
Implement:
- `MOOD_TYPES`: `night | storm | dream`
- `MAGIC_WORD_TO_MOOD`: `{ 夜: "night", 风: "storm", 梦: "dream" }`
- helpers:
  - `resolveMoodForWord(word)`
  - `activateMood(now, mood, durationMs = 10000)`
  - `getRemainingMoodMs(now, expiresAt)`
  - `isMoodExpired(now, expiresAt)`

- [ ] **Step 3: Run targeted test and ensure pass**
Run: `npm run test -- --run src/magic/moodUtils.test.ts`

- [ ] **Step 4: Commit**
Run:
```bash
git add src/magic/magicWordsConfig.ts src/magic/moodUtils.ts src/magic/moodUtils.test.ts
git commit -m "feat: add magic mood config and helper utilities"
```

### Task 2: Implement mood engine hook + heavy VFX layer

**Files:**
- Create: `src/magic/useMoodEngine.ts`
- Create: `src/magic/MoodVfxLayer.tsx`
- Modify: `src/index.css`
- Modify: `package.json` (add `framer-motion`)

- [ ] **Step 1: Add failing hook behavior test**
Create: `src/magic/useMoodEngine.test.ts`  
Cases:
- activate mood sets 10s expiry
- overriding active mood resets expiry
- expiry clears mood

- [ ] **Step 2: Install animation dependency**
Run: `npm install framer-motion`

- [ ] **Step 3: Implement hook + VFX layer**
Implement:
- `useMoodEngine` exposing `activeMood`, `remainingMs`, `activateFromWord`, `clearMood`
- `MoodVfxLayer` with Framer Motion particles + glow presets by mood
- CSS skin tokens for `night/storm/dream`

- [ ] **Step 4: Run tests**
Run: `npm run test -- --run src/magic/useMoodEngine.test.ts`

- [ ] **Step 5: Commit**
Run:
```bash
git add package.json package-lock.json src/magic/useMoodEngine.ts src/magic/useMoodEngine.test.ts src/magic/MoodVfxLayer.tsx src/index.css
git commit -m "feat: add mood state engine and framer-motion vfx layer"
```

### Task 3: Integrate mood flow into Snake gameplay

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/services/api.ts`
- Modify: `src/services/sse.ts`
- Modify: `src/App.test.tsx`

- [ ] **Step 1: Write failing App behavior test**
Add cases:
- eating magic word sets mood badge
- mood badge auto-clears after timer expiry (with fake timers)

- [ ] **Step 2: Wire mood logic in app**
Implement:
- detect mood on eaten word
- activate 10s mood without stopping loop
- include mood metadata in `sendWordEaten`
- show countdown + mood badge
- apply mood skin classes + render `MoodVfxLayer`

- [ ] **Step 3: Run app tests**
Run: `npm run test -- --run src/App.test.tsx`

- [ ] **Step 4: Commit**
Run:
```bash
git add src/App.tsx src/App.test.tsx src/services/api.ts src/services/sse.ts
git commit -m "feat: trigger and render 10s magic mood effects in gameplay"
```

### Task 4: Extend backend schema and pipeline with mood metadata

**Files:**
- Modify: `server/repositories/eventsRepo.ts`
- Modify: `server/repositories/poemRepo.ts`
- Modify: `server/repositories/imagesRepo.ts`
- Modify: `server/routes/api.ts`
- Modify: `server/routes/share.ts`
- Modify: `server/services/generationService.ts`
- Create: `server/services/moodPrompt.test.ts`

- [ ] **Step 1: Write failing backend tests**
Add tests for:
- mood style tags injected into line/image prompts
- stored poem/image artifacts include mood field

- [ ] **Step 2: Implement schema migration updates**
Add nullable columns:
- `word_events.mood`, `word_events.mood_expires_at`
- `poem_lines.mood`
- `images.mood`

- [ ] **Step 3: Implement mood-aware prompt and event flow**
In `/api/events/word-eaten`:
- accept `mood`, `moodExpiresAt`
- persist to `word_events`
- store mood on poem/image rows
- emit mood in SSE payload

- [ ] **Step 4: Update share page mood tags**
Render mood label beside each poem line/image card.

- [ ] **Step 5: Run backend tests**
Run: `npm run test -- --run server/services/moodPrompt.test.ts server/repositories/runsRepo.test.ts`

- [ ] **Step 6: Commit**
Run:
```bash
git add server/repositories/eventsRepo.ts server/repositories/poemRepo.ts server/repositories/imagesRepo.ts server/routes/api.ts server/routes/share.ts server/services/generationService.ts server/services/moodPrompt.test.ts
git commit -m "feat: persist and apply mood metadata in backend generation pipeline"
```

### Task 5: Final verification and dev run smoke check

**Files:**
- Modify: `.env.example` (if new vars needed)
- Modify: `server/README.md` (mood behavior notes)

- [ ] **Step 1: Run full tests**
Run: `npm run test -- --run`  
Expected: all pass.

- [ ] **Step 2: Run full build**
Run: `npm run build`  
Expected: client + server build pass.

- [ ] **Step 3: Smoke run**
Run: `npm run dev`  
Verify:
- magic words trigger three distinct visual moods
- effect lasts 10 seconds
- mood metadata appears in generated entries/share page

- [ ] **Step 4: Commit verification/docs**
Run:
```bash
git add .env.example server/README.md
git commit -m "test: verify magic-word mood feature and update docs"
```

## Self-Review

### Spec coverage

- 3 magic words: Task 1 + Task 3
- 10s duration + override: Task 2 + Task 3
- heavy Framer Motion VFX: Task 2 + Task 3
- mood-aware poem/image generation: Task 4
- share-page mood lineage: Task 4
- non-blocking gameplay: Task 3 + Task 5 smoke

No uncovered requirements.

### Placeholder scan

No `TBD`/`TODO` placeholders in steps.

### Consistency check

- Mood keys fixed to `night/storm/dream` across frontend, API, DB, prompts, and share page.
