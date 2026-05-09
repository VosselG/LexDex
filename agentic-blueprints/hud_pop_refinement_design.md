# LexDex: HUD Juice Refinement Blueprint - "The Pop"

## 1. Objective
Refine the HUD feedback elements (particles and feedback text) to use a high-fidelity "pop" animation style. This replaces the linear or uniform animations with a symmetrical "ease-in then ease-out" scaling effect, making the UI feel elastic, responsive, and premium.

## 2. Interaction Design
- **HUD Particles (+1/-1):**
    - **Current:** Simple vertical float with fade.
    - **Refined "Pop":** 
        - **Phase 1 (Ease In):** Quickly scale up from `0.5` to `1.2` while fading in.
        - **Phase 2 (Ease Out):** Slower settle from `1.2` back to `1.0` while floating upwards and finally fading out.
        - **Curve:** Use `cubic-bezier(0.34, 1.56, 0.64, 1)` for that springy "overshoot" effect.
- **Feedback Display (Success/Perfect/Miss):**
    - **Current:** Instant text change with basic color transition.
    - **Refined "Pop":** 
        - When a new feedback message appears, the text should "pop" (scale up and down) to draw immediate attention.
        - The animation will use the same "symmetrical" scaling approach as the particles.

## 3. Visual & UX Enhancements
- **Elasticity:** The overshoot (scaling to 1.2 then back to 1.0) creates a physical sense of "impact" or "reward".
- **Symmetry:** Opening (scaling up) and closing (fading/moving) will share consistent easing curves to feel part of the same physical system.

## 4. Implementation Strategy (High Level)
1.  **CSS Refactor (`style.css`):**
    - Update `@keyframes float-up-fade` to include the scaling "pop" logic.
    - Create a new `@keyframes feedback-pop` for the main feedback display.
2.  **JS Logic Refactor (`src/script.js`):**
    - Update `UI.showFeedback` to trigger the pop animation every time a message is updated.
    - Ensure `UI.showParticle` remains compatible with the new multi-property keyframes.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Over-scaling making text unreadable.
- *Resolution:* Keep the max scale at `1.2` and ensure the animation is fast enough (`0.4s` to `0.6s`) to not distract from gameplay.
- *Risk:* Layout shifts in the feedback display.
- *Resolution:* Use `transform: scale()` which does not affect the document flow, preventing surrounding elements from jumping.
- *Refinement:* Ensure the horizontal centering `translate(-50%)` is maintained in the particle animation alongside the new scale and vertical movement.
