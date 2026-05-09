# LexDex: UI Feedback Implementation Blueprint

## 1. Objective
Implement the visual "juice" and reactive UI elements detailed in the design blueprint. This involves adding CSS animations for flashes and particles, and wiring JS hooks to trigger them during key gameplay events.

## 2. CSS Modifications (`style.css`)

### Animations
- **`@keyframes float-up-fade`**: TranslateY from 0 to -40px while opacity goes from 1 to 0.
- **`@keyframes ui-flash-gold`**: Animate background and box-shadow to a glowing gold/white, then back to transparent.
- **`@keyframes ui-flash-red`**: Animate background and box-shadow to a glowing red, then back to transparent.
- **`@keyframes ui-pulse-target`**: Briefly scale up the text and increase brightness.

### Classes
- **`.ui-particle`**: `position: fixed`, `pointer-events: none`, `font-size: 0.9rem`, `font-weight: bold`, `z-index: 100`.
- **`.flash-gold`**: `animation: ui-flash-gold 0.5s ease-out;`
- **`.flash-red`**: `animation: ui-flash-red 0.5s ease-out;`
- **`.pulse-target`**: `animation: ui-pulse-target 0.4s ease-out;`

## 3. JavaScript Modifications (`src/script.js`)

### UI Utility Functions
- **`UI.showParticle(targetEl, text, colorClass)`**:
    1. Get `rect = targetEl.getBoundingClientRect()`.
    2. Create `div` with `.ui-particle` and the provided `colorClass`.
    3. Position it centered above the `targetEl`.
    4. Set `textContent = text`.
    5. Append to `document.body`.
    6. `div.onanimationend = () => div.remove()`.

- **`UI.triggerFlash(targetEl, flashClass)`**:
    1. Remove existing `flashClass` if present.
    2. Trigger reflow (`void targetEl.offsetWidth`).
    3. Add `flashClass`.

### Event Hooks
- **Perfect Collection**: In `handleCompletion`, call `UI.showParticle(lexdexBtn, "+1 Collected", "gold")` and `UI.triggerFlash(lexdexBtn, "flash-gold")`.
- **Skip Used**: In `skipCurrentWord`, call `UI.showParticle(skipBtn, "-1 Skip", "red")` and `UI.triggerFlash(skipBtn, "flash-red")`.
- **Heart Loss**: In `triggerFailure`, call `UI.showParticle(heartsHUD, "-1 ❤️", "red")` and `UI.triggerFlash(heartsHUD, "flash-red")`.
- **Heart Gain (Perfect)**: In `handleCompletion` (Survival), call `UI.showParticle(heartsHUD, "+1 ❤️", "gold")` and `UI.triggerFlash(heartsHUD, "flash-gold")`.
- **Difficulty Scale**: In `startNewRoom`, call `UI.triggerFlash(targetHUD, "pulse-target")` if the target WPM has changed.

## 4. Implementation Path
1. Add the `@keyframes` and classes to `style.css`.
2. Implement the utility functions in the `UI` object in `src/script.js`.
3. Locate the specific logic branches in `App` and `UI` and inject the calls.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `fixed` positioning for particles might fail if the page is scrolled.
- *Resolution:* The game is `overflow: hidden` and fullscreen, so `fixed` vs `absolute` is stable. `fixed` is safer for HUD elements which are also effectively fixed.
- *Risk:* Multiple flashes stacking.
- *Resolution:* The "remove/reflow/add" pattern in `triggerFlash` ensures the animation restarts cleanly every time.
- *Risk:* Z-index issues with modals.
- *Resolution:* Particles set to `z-index: 100` ensures they appear over HUD but behind or alongside major overlays.
- *Refinement:* Ensure the "gold" and "red" colors for particles match the variables `--success-color` and `--error-color` exactly.
