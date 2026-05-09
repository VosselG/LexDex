# LexDex: Fluid Card Dragging Blueprint

## 1. Objective
Refine the "grab and move" interaction for enlarged cards to make it feel fluid, elastic, and organic rather than stiff. We will achieve this by introducing physical properties like "swing" (rotation based on velocity) and "lift" (scaling).

## 2. Interaction Design (Fluidity Pass)
- **The "Lift":**
    - When grabbing the card, it should scale up slightly more (e.g., `scale(1.08)`) to feel like it's being physically lifted off the surface.
    - Add a larger, softer `box-shadow` during the drag to reinforce the height.
- **The "Swing" (Momentum Rotation):**
    - As the card moves horizontally, it should "lean" into the direction of movement.
    - We will calculate the horizontal velocity (`deltaX` between frames) and apply a subtle `rotateZ` proportional to that speed.
- **The "Float":**
    - Instead of just `rotateX` and `rotateY` based on absolute mouse position, we will make the tilt feel more reactive to the *movement* of the card itself.
- **The "Snap":**
    - The return-to-center animation should feel slightly elastic, with a very subtle overshoot before settling (using a custom cubic-bezier).

## 3. Visual & UX Enhancements
- **No Stiff Transitions:** Ensure that while dragging, there is *zero* transition delay on the transform, but on release, the transition is ultra-smooth.
- **Cursor State:** Keep the `grabbing` cursor, but perhaps add a slight "squeeze" effect to the card's scale on the initial click.

## 4. Implementation Strategy (High Level)
1.  **CSS Updates:** 
    - Update the `.grabbing` state in `style.css` to have a more pronounced shadow and slightly larger scale.
    - Refine the `.returning` cubic-bezier to feel more like a physical spring.
2.  **JS Logic:**
    - Track the `lastX` position to calculate velocity during `pointermove`.
    - Apply `rotateZ` (swing) based on that velocity.
    - Smoothly interpolate the swing value back to 0 when the movement stops.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `rotateZ` might make the definition text hard to read if it's too aggressive.
- *Resolution:* Cap the "swing" rotation to a maximum of +/- 5 degrees.
- *Risk:* Velocity calculations can be jittery.
- *Resolution:* Use a simple low-pass filter (lerp) or average the last 2-3 frames of movement to smooth out the swing value.
- *Risk:* Performance impact of complex transforms.
- *Resolution:* The card already uses `will-change: transform`, and modern browsers handle 3D transforms efficiently. Keep the math lightweight.
- *Refinement:* Ensure the "swing" happens relative to where the card is grabbed (the pivot point). Actually, for simplicity and a "toy-like" feel, pivoting from the center of the card often feels better for 2D UI dragging.