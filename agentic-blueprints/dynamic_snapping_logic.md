# LexDex: Dual-LERP Implementation Blueprint

## 1. Objective
Refactor the enlarged card's animation loop in `src/script.js` to support dynamic smoothing factors. This ensures the interaction is viscous and premium while dragging, but snappy and responsive when snapping back to the center.

## 2. JavaScript Refactor (`src/script.js`)

### Logic Update
Inside the `tick` function within `showEnlargedCard`, we will change how `lerpFactor` is applied:

```javascript
const tick = () => {
    // 1. Determine current LERP factor based on state
    // While dragging: 0.12 (heavy, beautiful delay)
    // While returning: 0.28 (snappy, energetic snap)
    const factor = isDragging ? 0.12 : 0.28;

    // 2. Interpolate all values using the dynamic factor
    currX += (targetX - currX) * factor;
    currY += (targetY - currY) * factor;
    currRotX += (targetRotX - currRotX) * factor;
    currRotY += (targetRotY - currRotY) * factor;
    currRotZ += (targetRotZ - currRotZ) * factor;
    currLift += (targetLift - currLift) * factor;

    // ... rest of the transform application ...
};
```

### Event Handler Logic Refinement
- **`onpointerup`**: No longer needs to manually reset rotations immediately, as the `tick` loop will naturally pull them back to 0 at the high-speed `0.28` rate the moment `isDragging` becomes false.

## 3. Physical Attributes (v0.9.3 tuning)
- **Drag Drag (`0.12`):** Retains the high-end "lag" that makes the card feel like a physical object with mass.
- **Return Snap (`0.28`):** Significantly faster than the previous global `0.2`. It will feel like the card "zips" back to the center once released.

## 4. QA Pass Notes (Internal Review)
- *Risk:* Instant LERP factor switching causing visual jitters.
- *Resolution:* LERP math is natively state-independent regarding the smoothing coefficient. Changing the constant only affects the velocity of the remaining distance calculation. The transition from 0.12 to 0.28 will feel like a smooth acceleration toward the target.
- *Risk:* Performance on low-end mobile.
- *Resolution:* Moving the conditional check into the `tick` loop adds negligible overhead (standard if/else or ternary operation).
- *Refinement:* Ensure `targetRotZ` (the lean) is also reset to 0 on `pointerup` so it "uncurls" while snapping back to center. 
- *Refinement:* I've increased the return factor to `0.28` to ensure it feels decisively faster than the `0.2` global attempt that was still too slow.