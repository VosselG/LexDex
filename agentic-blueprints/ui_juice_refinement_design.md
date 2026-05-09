# LexDex: UI Juice Refinement Blueprint

## 1. Objective
Refine the recently added UI visual effects to ensure absolute precision in positioning and maximum visual impact. This includes fixing particle centering, enhancing flash visibility with text color changes, and adding new "progression glows" for target/level displays.

## 2. Interaction Design & Fixes

### A. Particle Centering Fix
- **Problem:** The `translateX(-50%)` applied in JS is being overwritten by the `translateY(...)` in the CSS `@keyframes float-up-fade`.
- **Solution:** Update the CSS animation to use a composite transform: `transform: translate(-50%, -40px)`. This ensures the horizontal centering is preserved throughout the vertical float.

### B. Enhanced HUD Flashing
- **Change:** Update `.flash-red` and `.flash-gold` keyframes to include direct `color` and `text-shadow` changes. 
- **Effect:** When a negative event occurs, the entire button text/icon will turn bright red (matching the background flash) for maximum urgency. Gold events will turn the text bright white/gold.

### C. Movement Glow (Target & Levels)
- **Trigger:** When the `Room` count (Survival) or `Level` count (Trials) changes.
- **Effect:** The corresponding text will pulse with a glow effect that settles slowly.
- **Logic:** We will use `UI.triggerFlash` with a new `pulse-glow` class that focuses on `text-shadow` and `color` vibrancy rather than background color.

## 3. Visual & UX Enhancements
- **Color Sync:** Ensure the "Red" and "Gold" colors are perfectly matched to the `--error-color` and `--success-color` variables defined in `:root`.
- **Smooth Decay:** Ensure the pulse animations have a longer "settle" time so the glow feels like it's fading naturally rather than snapping off.

## 4. Implementation Strategy (High Level)
1.  **CSS Refactor:** 
    - Update `@keyframes float-up-fade` to include horizontal centering.
    - Update `@keyframes ui-flash-red/gold` to include `color` and `text-shadow`.
    - Create `@keyframes ui-pulse-glow` for the Level/Target displays.
2.  **JS Refactor:**
    - Hook into `startNewRoom` to trigger the new glow effect on the Room/Level HUD element.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `transform: translate(-50%, ...)` in CSS requires the element to have an absolute/fixed position (which they do).
- *Risk:* Over-saturation of colors making text unreadable during flashes.
- *Resolution:* Use white or high-brightness variants of the theme colors for text overrides during flashes.
- *Refinement:* Ensure the target pulse and the level pulse feel distinct from the "damage" flashes. Level progression is positive, so it should use a subtle gold/white glow.
