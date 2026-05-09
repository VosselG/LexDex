# LexDex: HUD Pop Implementation Logic Blueprint

## 1. Objective
Implement the "pop" animation logic for HUD particles and the feedback display. This blueprint details the CSS keyframe structures and the JavaScript triggers required to achieve the symmetrical ease-in/out scaling effect.

## 2. CSS Modifications (`style.css`)

### A. Refined Particle Animation
Update `@keyframes float-up-fade` to include the scaling phases:
- **0%**: `opacity: 0; transform: translate(-50%, 0) scale(0.5);` (Hidden, small)
- **30%**: `opacity: 1; transform: translate(-50%, -10px) scale(1.2);` (Visible, overshoot)
- **50%**: `opacity: 1; transform: translate(-50%, -15px) scale(1.0);` (Settle)
- **100%**: `opacity: 0; transform: translate(-50%, -40px) scale(1.0);` (Fade out, continue float)
- **Animation timing**: Use `cubic-bezier(0.34, 1.56, 0.64, 1)` for the first half to get the spring.

### B. New Feedback Pop Animation
Create `@keyframes feedback-pop`:
- **0%**: `transform: scale(1);`
- **40%**: `transform: scale(1.2); filter: brightness(1.4);`
- **100%**: `transform: scale(1);`

### C. Class Definitions
- **`.ui-particle`**: Ensure it uses the updated `float-up-fade`.
- **`.feedback-pop`**: `animation: feedback-pop 0.3s ease-out;`

## 3. JavaScript Modifications (`src/script.js`)

### A. UI.showFeedback Refactor
Update the method to trigger the pop animation every time it's called:
1.  Set the text and class as usual.
2.  Remove the `.feedback-pop` class.
3.  Trigger a reflow (`void this.elements.feedback.offsetWidth`).
4.  Add the `.feedback-pop` class.

### B. UI.showParticle Compatibility
The existing `UI.showParticle` function already appends the element and lets the CSS handle the animation. No logic change is needed here beyond ensuring the CSS properties don't conflict with the `left`/`top` styles applied by JS.

## 4. Implementation Path
1.  Rewrite the `float-up-fade` keyframes in `style.css`.
2.  Add the `feedback-pop` keyframes and class to `style.css`.
3.  Update `UI.showFeedback` in `src/script.js` to refresh the animation class.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Double animation if `showFeedback` is called rapidly.
- *Resolution:* The reflow trick (`void offsetWidth`) correctly restarts the animation from frame 0 even if it was mid-way through.
- *Risk:* Center alignment for feedback display.
- *Resolution:* Ensure `transform-origin: center;` is applied to the feedback element so it scales from its middle.
- *Refinement:* I'll set the `feedback-pop` duration to `0.3s` to make it feel responsive to fast typing.
