# Snake Semi Dashboard Design

## Summary

This design upgrades the current Snake frontend from a custom glassmorphism game card into a Semi-style game data cockpit. The snake board remains the primary interactive surface, while the rest of the page is reorganized into dashboard-style panels with clear operational hierarchy.

The redesign is intentionally presentation-focused. It preserves the existing game engine, canvas rendering, backend APIs, SSE stream handling, and mood mechanics. The goal is to improve readability, structure, and product feel without introducing gameplay regressions.

## Goals

- Replace the current ad hoc control and content panels with a Semi-style dashboard layout.
- Make the page feel like a game operations console rather than a landing page or toy demo.
- Surface score, status, mood, and run information in a stronger top-level hierarchy.
- Reframe poem and artwork output as live telemetry and generated artifacts.
- Improve mobile behavior with a clean single-column fallback layout.

## Non-Goals

- No changes to snake movement rules, scoring rules, or timing behavior.
- No changes to backend API contracts or SSE payload formats.
- No removal or redesign of the canvas-based game board implementation.
- No new gameplay systems, analytics storage, or account features.

## External References

- Semi Design official documentation for React component usage and styles.
- DouyinFE `semi-design` repository as the primary upstream reference for component patterns and integration guidance.

## User Experience Direction

The visual direction is a game data cockpit built on top of Semi’s enterprise UI language. The page should feel structured, cool-toned, and operational. It should not feel like a marketing page with decorative gradients dominating the screen.

The primary tone is slate, cyan, and emerald, with restrained accents for alerts and targets. Mood effects remain part of the experience, but they move from full-page dominance to local reinforcement around the board and status indicators. This keeps the dashboard visually stable while still preserving the magical word system.

## Information Architecture

The page is organized into three layers.

### 1. Top Metrics Row

The first visible layer is a horizontal row of KPI cards. These cards display:

- Current score
- Best score
- Run status
- Current mood state

This row establishes the gameplay state before the user scans controls or generated output. It also gives the page a stronger dashboard identity.

### 2. Main Cockpit Zone

The center of the page uses a three-column layout:

- Left: main game board card
- Middle: control panel card
- Right: live content stream card group

The board remains the largest visual element. The control panel is secondary but prominent. The poem and artwork stream becomes an operational log/result area rather than a miscellaneous side panel.

### 3. Mobile Single-Column Stack

On smaller screens, the layout collapses into a vertical order:

1. KPI row
2. Board card
3. Control card
4. Content stream cards

This order preserves gameplay clarity and avoids compressing the board into an unreadable thumbnail.

## Component Design

### Top Metrics

Use Semi cards or stat-like summary blocks to display score, best score, run status, and mood. Each block should be compact, aligned, and readable at a glance. Status-oriented color coding is appropriate, but large decorative gradients are not.

Mood may appear as:

- A neutral empty state when no mood is active
- A highlighted badge/tag when a mood is active
- A short remaining time indicator when the mood timer is running

### Board Card

The board sits inside a large Semi `Card` that becomes the visual anchor of the page.

The card header includes:

- Title such as `Snake Operations`
- Current theme tag
- Current target word tag
- Status badge for `Idle`, `Running`, or `Game Over`

The card body contains:

- The existing canvas board
- Existing mood VFX layer
- A compact helper line for keyboard or control hints

The canvas drawing implementation is preserved. The redesign affects only the surrounding chrome and layout.

### Control Card

The control zone is rebuilt as a Semi-style command panel using structured form components.

Expected component mapping:

- Theme selector: `Select`
- Speed mode: `RadioGroup`
- Start / Restart actions: primary and secondary `Button`
- Direction controls: grouped directional buttons styled like a control pad

The control card should read like an operations module, not a loose collection of buttons. Labels, spacing, and sectioning are explicit.

### Content Stream Area

The right column is split into structured result panels.

#### Poem Stream

The poem section is presented as a timeline or event list. Each line should read like a generated event in a run log. Mood metadata can appear as a small tag on the event row.

#### Artwork Gallery

Generated images are presented in a card grid with image previews and compact captions. The captions preserve the current event index range and optional mood label.

#### Share and Error States

Share links and error feedback are no longer mixed into generic text blocks.

- Share URL: its own information card
- Errors: `Alert` or `Banner`
- Empty states: `Empty`

This preserves dashboard consistency even when the backend has not yet produced content or when a request fails.

## Styling and Theming

The page uses Semi as the main component language and retains custom CSS only where needed for:

- Overall shell layout
- Canvas framing
- Mood VFX positioning
- Small dashboard-specific adjustments not covered by stock Semi styling

The page should move away from the existing glass-heavy, warm gradient presentation. The new shell should feel sharper and calmer, with darker or cooler neutrals and more deliberate spacing.

Mood-based styling changes should be scoped. Allowed emphasis areas:

- Board surroundings
- Mood badge/tag
- Small status accents
- Local aura effects

Disallowed emphasis:

- Full-page dramatic background swaps that destabilize the dashboard hierarchy

## Technical Boundaries

The redesign preserves the existing frontend behavior contract.

The following modules remain logically unchanged:

- `src/game/engine.ts`
- `src/game/storage.ts`
- `src/services/api.ts`
- `src/services/sse.ts`
- `src/magic/useMoodEngine.ts`
- `src/magic/MoodVfxLayer.tsx`

The main implementation scope is concentrated in:

- `src/App.tsx`
- `src/main.tsx`
- `src/index.css`
- front-end tests related to the app shell and visible state

This keeps the change operationally safe and prevents the visual rewrite from cascading into gameplay logic.

## Error Handling and Empty States

The page should distinguish between these states clearly:

- No poem lines yet
- No images yet
- Active run with pending generated output
- API creation/finish/send failures
- Share URL available

Each state should have a stable visual treatment. The user should never see an unstructured pile of red text or disconnected placeholders.

## Testing Strategy

The redesign follows test-first implementation. Tests should focus on business-visible behavior rather than Semi internals.

Coverage priorities:

- Top metrics render the expected gameplay state
- Start and restart actions remain available and work as before
- Theme and speed controls remain interactive
- Direction controls remain visible and usable
- Mood state still appears after activation and disappears after timeout
- Poem, image, share, and error zones render correctly for empty and populated states

Tests should avoid depending on Semi component implementation details beyond accessible labels and rendered user-facing content.

## Risks and Mitigations

### Risk: Layout rewrite breaks existing tests

Mitigation:

- Update tests around accessible roles and visible text rather than brittle CSS structure
- Keep behavior assertions centered on user-visible output

### Risk: Mobile hierarchy becomes cluttered

Mitigation:

- Use an explicit responsive layout order
- Preserve board prominence in all breakpoints

### Risk: Mood visuals overpower the dashboard

Mitigation:

- Confine mood styling to local visual accents
- Keep the global shell visually stable

## Success Criteria

The redesign is successful when:

- The page clearly reads as a Semi-style game dashboard
- The board remains the dominant interaction surface
- Controls feel structured and product-like
- Poem and image output feel like live system results
- Existing gameplay and AI generation flows continue to work without regression
- Mobile layout remains usable and legible
