# LexDex: Dynamic Card Snapping Blueprint

## 1. Objective
Refine the card interaction to support "Dual-State Fluidity". The goal is to keep the buttery, viscous feel during active dragging (low LERP) while ensuring the card snaps back to center aggressively and quickly once released (high LERP).

## 2. Interaction Design (The Dual-LERP System)
- **Active Dragging State (`isDragging = true`):**
    - **LERP Factor:** `0.12`. This preserves the "delay" and spatial weight the user loves.
    - **Physicality:** The card lags behind the cursor and maintains its velocity-based lean.
- **Return/Snap State (`isDragging = false`):**
    - **LERP Factor:** `0.25` (or higher). This provides a snappy, energetic return to the center.
    - **Transition:** The smoothing factor will switch instantly upon `pointerup`.
- **Center Lock:** Once the card is very close to the center (e.g., within 0.5px), the targets will hard-snap to zero to ensure a clean rest state.

## 3. Visual & UX Enhancements
- **Response Curve:** The snappier return will make the card feel "springy" and lightweight upon release, while feeling "heavy" and premium while held.
- **Consistency:** All 5 axes (Translation X/Y, Rotation X/Y/Z) will use the same dynamic LERP factor to ensure the card doesn't twist weirdly while snapping back.

## 4. Implementation Strategy (High Level)
1.  **JS Variable Update:** Introduce `activeLerpFactor` that changes based on `isDragging`.
2.  **Tick Loop Refinement:** Update the interpolation math to use this dynamic factor.
3.  **Pointer Up Hook:** Ensure the snap-back begins the moment the finger/mouse is lifted.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Switching LERP factors mid-animation might cause a "jump".
- *Resolution:* LERP is mathematically continuous; changing the factor only changes the rate of change toward the target, not the current position. It will result in a smooth acceleration, not a visual pop.
- *Risk:* `0.25` might still be too slow for some tastes.
- *Refinement:* I will use a high-energy factor (like `0.28`) for the return state to ensure it feels decisively faster than the dragging.
- *Risk:* The card might "vibrate" if it overshoots.
- *Resolution:* Basic LERP math cannot overshoot its target (it only ever moves a percentage of the remaining distance). This ensures a perfectly smooth landing every time.