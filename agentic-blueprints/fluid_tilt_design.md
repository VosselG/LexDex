# LexDex: Fluid 3D Tilt Blueprint

## 1. Objective
Refine the 3D rotation (rotateX and rotateY) of enlarged cards to be fluid and "laggy" (elastic) rather than stiffly following the pointer. This will be achieved by decoupling the rotation targets from their current values using interpolation.

## 2. Interaction Design (Fluid Rotation)
- **The "Elastic Tilt":**
    - Instead of the card snapping its orientation directly to the mouse position, it will "float" toward the target angle.
    - We will apply LERP (Linear Interpolation) to both X and Y axes.
- **The "Continuous Loop":**
    - To ensure the animation settles smoothly even when the mouse is still, we will implement a `requestAnimationFrame` loop that runs as long as the card is enlarged.
    - This loop will handle all transform updates (Translation, Tilt, and Swing).
- **Interactive Feedback:**
    - The "lift" and "swing" effects already implemented will be integrated into this continuous loop for a unified physical feel.

## 3. Visual & UX Enhancements
- **Buttery Transitions:** By moving to a frame-based update loop, we eliminate any "stutter" caused by the browser's mouse event firing rate.
- **Organic Deceleration:** When the mouse leaves the card or is released, the rotations will naturally decay to zero through the LERP math, creating a more professional, "toy-like" tactile experience.

## 4. Implementation Strategy (High Level)
1.  **JS Logic Update:**
    - Initialize `targetRotateX`, `targetRotateY`, `currentRotateX`, and `currentRotateY`.
    - Create a `tick()` function driven by `requestAnimationFrame`.
    - In the loop: 
        - Interpolate current values toward targets.
        - Calculate current translation offsets.
        - Apply the combined `transform` string.
    - `onpointermove` will now only update the *target* variables, leaving the actual application to the `tick` loop.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Infinite loops or memory leaks.
- *Resolution:* Ensure the loop is explicitly canceled using `cancelAnimationFrame` inside `hideEnlargedCard()`.
- *Risk:* Performance overhead on low-end devices.
- *Resolution:* The math is minimal (basic subtraction and multiplication). CSS transforms are hardware accelerated. This approach is standard for high-fidelity UI.
- *Risk:* Interaction fighting.
- *Resolution:* By centralizing all transform logic in one loop, we prevent multiple listeners from conflicting over the `style.transform` property.
- *Refinement:* Ensure the holographic sheen (using `--mouse-x` and `--mouse-y`) also updates smoothly or follows the interpolated rotation for maximum realism.