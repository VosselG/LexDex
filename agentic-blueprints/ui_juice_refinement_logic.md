# LexDex: UI Juice Refinement Logic Blueprint

## 1. Objective
Implement the logic and CSS updates required to fix particle centering and enhance HUD feedback. This involves refactoring the particle animation transform and adding explicit color overrides to the flash keyframes.

## 2. CSS Modifications (`style.css`)

### Refined Animations
- **`@keyframes float-up-fade`**: 
    - `0% { opacity: 0; transform: translate(-50%, 0); }`
    - `100% { opacity: 0; transform: translate(-50%, -40px); }`
- **`@keyframes ui-flash-gold`**:
    - Add `color: #fff; text-shadow: 0 0 10px var(--success-color);` at 50%.
- **`@keyframes ui-flash-red`**:
    - Add `color: #fff; text-shadow: 0 0 10px var(--error-color);` at 50%.
- **`@keyframes ui-pulse-glow`**:
    - `0% { transform: scale(1); text-shadow: none; }`
    - `50% { transform: scale(1.05); text-shadow: 0 0 15px #fff, 0 0 20px var(--success-color); color: #fff; }`
    - `100% { transform: scale(1); text-shadow: none; }`

### New Classes
- **`.pulse-glow`**: `animation: ui-pulse-glow 0.6s ease-out;`

## 3. JavaScript Modifications (`src/script.js`)

### UI Refactor
- **`UI.showParticle`**: Remove `particle.style.transform = "translateX(-50%)";` as this is now handled by the CSS animation `translate(-50%, ...)`.

### Event Hooks
- **Target HUD**: In `startNewRoom`, use `UI.triggerFlash(UI.elements.target, "pulse-glow")` instead of `pulse-target` for a more "glowy" effect.
- **Room/Level HUD**: In `startNewRoom`, track the previous room/level. If it changes, call `UI.triggerFlash(UI.elements.room, "pulse-glow")`.

## 4. Logical Flow & HUD Integration
1.  **State Check:** During `startNewRoom`, we already have logic checking for difficulty scaling. We will extend this to check for Room/Level progression.
2.  **Flash Chain:** Ensure that when a Room/Level increments, the pulse animation is fired on the left-side HUD element immediately.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `translate(-50%, ...)` might still drift if the element width changes during the animation.
- *Resolution:* `white-space: nowrap` is already on the particle class, ensuring the width remains stable.
- *Risk:* Overlapping animations on the same element.
- *Resolution:* `UI.triggerFlash` already clears existing flash classes and triggers a reflow, so it will correctly reset if multiple events fire in rapid succession.
- *Refinement:* I will use `pulse-glow` for both Target and Room displays to keep the visual language consistent across the top HUD.
