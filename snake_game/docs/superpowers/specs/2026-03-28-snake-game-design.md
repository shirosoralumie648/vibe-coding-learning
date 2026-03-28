# Snake Game Design (React + TypeScript)

Date: 2026-03-28  
Project: `snake_game`

## 1. Goal
Build a clean, modern Snake game with the following confirmed requirements:

- Arrow keys control movement
- Snake grows and score increases after eating food
- Game ends when hitting walls or snake body
- Provide both Start and Restart buttons
- Clean and good-looking interface
- Include both speed modes:
  - Fixed speed
  - Dynamic speed (faster with higher score)
- Include mobile touch controls
- Persist best score in browser local storage
- Tech stack: `Vite + React + TypeScript`
- Rendering approach: Hybrid
  - Canvas for the game board
  - DOM for controls, score, status, mode switch, and mobile buttons

## 2. Architecture

### 2.1 App Structure

- `App.tsx`
  - Top-level game container and layout
  - Header, score panel, status text, controls, speed mode switch
  - Keyboard listeners and mobile button handlers
- `GameCanvas` module logic (inside app-level hooks/utilities)
  - Draws grid, snake, and food on `<canvas>`
  - Redraws on every game tick
- `game` utilities
  - Direction and movement helpers
  - Collision detection
  - Food spawning
  - Tick interval calculation by speed mode
- `storage` utilities
  - Best score read/write via `localStorage`

### 2.2 UI Layout

- Card-like centered container
- Left/top: canvas game board
- Right/bottom: score + controls
- Responsive behavior:
  - Desktop: board and side panel in row
  - Mobile: stacked layout
  - Touch direction pad visible and usable on small screens

## 3. Data Model

### 3.1 Core Types

- `Point = { x: number; y: number }`
- `Direction = 'up' | 'down' | 'left' | 'right'`
- `GameStatus = 'idle' | 'running' | 'gameover'`
- `SpeedMode = 'fixed' | 'dynamic'`

### 3.2 State

- `snake: Point[]` (head is index `0`)
- `food: Point`
- `direction: Direction`
- `nextDirection: Direction` (buffered input to avoid race conditions)
- `status: GameStatus`
- `score: number`
- `bestScore: number`
- `speedMode: SpeedMode`
- `growPending: number`

### 3.3 Config

- `gridSize` (e.g. `20`)
- `cellSize` (e.g. `20`)
- `canvasSize = gridSize * cellSize`
- Tick intervals:
  - Fixed: constant interval (e.g. `140ms`)
  - Dynamic: `base - score * step`, clamped by `minInterval`

## 4. Game Flow

### 4.1 Start

- Available when status is `idle` or `gameover`
- Initializes a new game state and sets status to `running`
- Starts game loop timer

### 4.2 Restart

- Always available
- Forces full reset and starts a fresh running game immediately

### 4.3 Tick Loop (per frame)

1. Apply `nextDirection` if valid (no immediate reverse)
2. Calculate next head position
3. Detect collisions:
   - Wall collision -> `gameover`
   - Self collision -> `gameover`
4. Insert new head
5. If food eaten:
   - `score += 1`
   - `growPending += 1`
   - Generate new food position not occupied by snake
6. If not growing this frame, remove tail; otherwise consume one pending growth
7. Redraw canvas
8. Recompute dynamic interval only when in dynamic mode

## 5. Input Handling

### 5.1 Keyboard

- Listen to arrow keys (`ArrowUp/Down/Left/Right`)
- Ignore invalid reverse turns
- Input updates `nextDirection` only

### 5.2 Touch Controls

- Render directional pad buttons in DOM (`↑ ↓ ← →`)
- Buttons call the same direction handler as keyboard
- Keeps one source of truth for movement validation

## 6. Collision and Food Rules

### 6.1 Collision

- Out-of-bounds coordinates -> game over
- New head overlaps snake body -> game over

### 6.2 Food Spawning

- Random position within grid bounds
- Retry until a free cell (not in snake body) is found

## 7. Score and Persistence

- Real-time score shown in panel
- Best score loaded from `localStorage` on initial render
- Best score updated and persisted whenever current score exceeds it

## 8. Visual Design

- Minimal and modern style
- Soft background with subtle gradient
- Rounded card container + light shadow
- Clear contrast:
  - Snake: primary color
  - Food: accent color
  - Interactive controls: neutral base + highlighted states
- Focus on readability and touch-friendly spacing

## 9. Error Handling and Cleanup

- Guard against duplicate intervals when restarting
- Clear timer on unmount and status transitions
- Defensive `localStorage` access with fallback to `0`

## 10. Verification Plan

### 10.1 Manual Acceptance

1. Arrow keys control movement correctly
2. Touch buttons control movement correctly
3. Eating food grows snake and increments score
4. Wall collision triggers game over
5. Self collision triggers game over
6. Start and Restart behaviors match design
7. Fixed and Dynamic speed modes both work
8. Best score persists after page reload

### 10.2 Engineering Check

- `npm run build` must pass

## 11. Scope Boundaries (YAGNI)

Excluded for this iteration:

- Obstacles or levels
- Pause/resume
- Sound effects
- Multiplayer
- Leaderboard backend
