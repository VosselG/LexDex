# LexDex: UI Feedback & Particles Blueprint

## 1. Objective
Increase the "juice" and visual feedback of the game by making UI elements react to key events. This includes floating indicators (+1/-1) and subtle glows/flashes for hearts, skips, and the lexdex collection button.

## 2. Interaction Design
- **LexDex Collection (+1):**
    - **Trigger:** When a word is successfully perfected and added to the LexDex.
    - **Effect:** The `TAB = LexDex` button flashes gold.
    - **Particle:** A small floating "+1 Collected" text rises from the button and fades out.
- **Skips Usage (-1):**
    - **Trigger:** When a skip is used in Trials mode.
    - **Effect:** The skip button (`Space = Skip`) flashes red.
    - **Particle:** A small floating "-1 Skip" text drops or rises from the button and fades.
- **Hearts Change (+/- 1):**
    - **Trigger:** Gaining or losing a heart in Survival mode.
    - **Effect:** The hearts display flashes red (loss) or gold (gain).
    - **Particle:** "+1 ❤️" or "-1 ❤️" floats up from the heart HUD element.
- **Target WPM Update:**
    - **Trigger:** When the target WPM scales up after a success.
    - **Effect:** The `Target: XX WPM` text pulses briefly to draw attention to the new goal.

## 3. Visual & UX Enhancements
- **CSS Animations:** 
    - Define a generic `@keyframes float-up-fade` for the particles.
    - Define specialized `@keyframes ui-flash-gold` and `@keyframes ui-flash-red` for the button glows.
- **Z-Index:** Particles must render above all other HUD elements but below the main modals (if applicable, though they usually fire during active play).
- **Typography:** Match the game's font (JetBrains Mono) and use appropriate sizing (e.g., `0.8rem`) so as not to clutter the screen.

## 4. Implementation Strategy (High Level)
1.  **HTML/CSS:** 
    - Create a reusable `.ui-particle` class in CSS.
    - Add flash classes (`.flash-gold`, `.flash-red`) to `style.css`.
2.  **JS Logic:**
    - Create a utility function `UI.spawnParticle(element, text, colorClass)` that handles creating the temporary element and removing it after the animation ends.
    - Hook into `handleCompletion`, `skipCurrentWord`, and `triggerFailure` to fire the appropriate visual effects.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Overlapping particles if things happen fast (e.g., multiple perfects in Marathon).
- *Resolution:* Particles will be relatively small and offset slightly to prevent absolute overlap.
- *Risk:* DOM bloat.
- *Resolution:* Ensure `onanimationend` listeners remove the particle elements from the DOM immediately.
- *Risk:* Layout shifts.
- *Resolution:* Use `position: absolute` with coordinate calculation relative to the target element to avoid pushing surrounding UI.
- *Refinement:* Use `getBoundingClientRect()` to accurately position the floating text above the HUD buttons regardless of window size.
