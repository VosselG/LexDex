# LexDex: Fluid Dragging Implementation Blueprint

## 1. Objective
Implement the velocity-based "swing" and "lift" mechanics to remove stiffness from the card dragging interaction. This blueprint details the math and CSS adjustments needed to achieve a physical, organic feel.

## 2. CSS Modifications (`style.css`)
- **Enhanced Lift:** Update `.grabbing` to increase `scale3d` to `1.08, 1.08, 1.08` and add a heavy, soft shadow: `box-shadow: 0 30px 60px rgba(0,0,0,0.8);`.
- **Elastic Snap:** Refine the `.returning` transition to use a more bouncy cubic-bezier: `transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) !important;`. This adds a subtle overshoot before settling.

## 3. JavaScript Modifications (`src/script.js`)
- **New State Variables (per enlarged card instance):**
    - `targetRotateZ`: The desired rotation based on current movement.
    - `currentRotateZ`: The interpolated rotation (using LERP for smoothness).
- **Math & Logic:**
    1.  **Velocity Calculation:** Inside `onpointermove`, calculate `deltaX = e.clientX - lastX`. 
    2.  **Swing Target:** `targetRotateZ = (deltaX * 0.2)`. Cap this value at `+/- 10` degrees.
    3.  **LERP (Linear Interpolation):** To prevent jitter, we'll smoothly pull `currentRotateZ` toward `targetRotateZ` on every move frame: `currentRotateZ += (targetRotateZ - currentRotateZ) * 0.15`.
    4.  **Decay:** When the movement stops but the drag is still active, we'll naturally decay `targetRotateZ` to 0.
- **Transform Combination:**
    Update `updateTransform()` to include the Z-axis rotation:
    `container.style.transform = perspective(1000px) translate3d(${translateX}px, ${translateY}px, 100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${currentRotateZ}deg) scale3d(${isDragging ? 1.08 : 1.02}, ${isDragging ? 1.08 : 1.02}, 1.02);`

## 4. Logical Flow Refinement
- **Pointer Down:** Reset velocity variables.
- **Pointer Move:** Calculate movement delta, update rotation targets, and apply combined transform.
- **Pointer Up/Cancel:** Reset all translation and rotation values to 0 and let the CSS `.returning` class handle the elastic snap.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `deltaX` calculation requires a stable `lastX`. If `onpointermove` fires too fast, `deltaX` might be 0.
- *Resolution:* Track time between moves or use a slightly larger smoothing factor (LERP) to ensure the swing stays visible even during micro-movements.
- *Risk:* 3D Z-translation (`translate3d(..., 100px)`) might clip into the background if the parent container doesn't have enough perspective depth.
- *Resolution:* The parent overlay already has a large `z-index`. Using `translate3d(..., 50px)` is safer for a "lifted" look without clipping issues.
- *Risk:* Jitter on high-refresh-rate monitors.
- *Resolution:* LERP is inherently frame-rate dependent if not multiplied by delta time, but for simple UI dragging, a `0.15` factor is usually performant and smooth enough across standard displays.
- *Refinement:* Ensure `rotateZ` is also reset to 0 in `hideEnlargedCard()`.