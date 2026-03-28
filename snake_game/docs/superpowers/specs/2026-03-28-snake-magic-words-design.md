# Snake Magic Words Phase-1 Design

Date: 2026-03-28  
Project: `snake_game`  
Phase: Sub-project #1 (`Magic Words + Mood Shift`)

## 1. Goal
Add a magic-word mood system to the existing Snake AI MVP so that:

- 3 magic words trigger mood changes
- each mood lasts 10 seconds
- heavy visual effects are applied during active mood
- poem/image generation style follows the active mood
- gameplay remains non-blocking

## 2. Confirmed Decisions

- Priority sub-project: `#1 Magic Words + Mood Shift`
- Magic word count: `3`
- Duration: `10 seconds`
- Visual intensity: `heavy`
- Animation approach: `Framer Motion`
- Existing constraints remain:
  - mixed-language gameplay
  - async generation (no pause)
  - backend proxy + SQLite

## 3. Magic Word Model

### 3.1 Mood Types

- `night`
- `storm`
- `dream`

### 3.2 Seed Words

- `夜` -> `night`
- `风` -> `storm`
- `梦` -> `dream`

### 3.3 Runtime Mood State

- `activeMood: MoodType | null`
- `expiresAt: number | null`
- `remainingMs: number`

Rules:

- Trigger: eating a mapped magic word
- TTL: set `expiresAt = now + 10000`
- Override: new magic word replaces previous mood and resets timer
- Clear: on timeout or game over

## 4. Frontend Design

### 4.1 New Modules

- `src/magic/magicWordsConfig.ts`
  - word -> mood mapping
  - per-mood color and effect presets
- `src/magic/useMoodEngine.ts`
  - mood state machine and timer updates
- `src/magic/MoodVfxLayer.tsx`
  - Framer Motion-based visual effects
- `src/magic/moodSkin.ts`
  - snake/food/background palette by mood

### 4.2 UI/Visual Effects

Active mood effects (heavy mode):

- animated gradient background shift
- per-mood particle layer:
  - night: slow stars and glow
  - storm: streak/rain-like motion and flash pulses
  - dream: floating blur particles and soft halos
- snake/food color skin changes with mood
- mood badge and countdown indicator in panel

Transitions:

- enter animation: ~300-500ms
- exit fade: ~800ms

### 4.3 Game Loop Integration

- Snake movement loop remains unchanged (no pause)
- On food eaten:
  - if magic word, activate mood instantly
  - include mood metadata in backend event payload

## 5. Backend Design

### 5.1 API Contract Changes

`POST /api/events/word-eaten` add:

- `mood?: "night" | "storm" | "dream" | null`
- `moodExpiresAt?: number | null`

SSE payload additions:

- `line_generated`: include `mood`
- `image_generated`: include `mood`

### 5.2 DB Schema Changes

`word_events`:

- add `mood TEXT NULL`
- add `mood_expires_at INTEGER NULL`

`poem_lines`:

- add `mood TEXT NULL`

`images`:

- add `mood TEXT NULL`

### 5.3 Prompt Adapters

Inject mood style hints:

- `night`: moonlit, quiet, introspective
- `storm`: electric, turbulent, high contrast
- `dream`: surreal, floating, soft transitions

Apply to both line prompt and image prompt.

## 6. Share Page Changes

Show mood lineage:

- per poem line mood tag
- per image mood tag
- optional timeline grouping by mood windows

## 7. Testing Plan

### 7.1 Unit

- magic word mapping resolution
- mood timer lifecycle (activate, expire, override)
- prompt adapter mood injection

### 7.2 Integration

- eat magic word -> mood state activated
- 10s timeout -> mood reset
- API event persists mood metadata
- SSE artifacts carry mood metadata

### 7.3 Regression

- core snake gameplay still passes existing tests
- AI async pipeline unchanged for non-magic words

## 8. Acceptance Criteria

1. Eating `夜/风/梦` triggers distinct mood visuals immediately.
2. Mood lasts 10s and auto-expires.
3. New magic word during active mood overrides and resets timer.
4. Snake/food/background visual style changes by mood.
5. Generated poem lines and images reflect active mood style.
6. Share page shows mood tags for created artifacts.
7. Gameplay never pauses for mood activation or AI generation.
