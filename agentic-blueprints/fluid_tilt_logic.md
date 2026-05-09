# LexDex: Fluid Tilt Implementation Blueprint

## 1. Objective
Refactor the enlarged card's transform system to use a continuous `requestAnimationFrame` loop with LERP (Linear Interpolation) for all axes (X, Y, Z rotation and X, Y translation). This removes the "stiff" feeling and creates a high-fidelity, floaty interaction.

## 2. JavaScript Refactor (`src/script.js`)

### State Variables (Scoped to `showEnlargedCard`)
We will track both "Target" (where the card *should* be) and "Current" (where the card *is*):
- **Translation:** `targetX/Y`, `currX/Y`
- **Rotation:** `targetRotX/Y/Z`, `currRotX/Y/Z`
- **Smoothing:** `lerpFactor = 0.12` (Lower = smoother/laggier, Higher = snappier)

### The Animation Loop (`tick`)
```javascript
const tick = () => {
    // 1. Interpolate values
    currX += (targetX - currX) * lerpFactor;
    currY += (targetY - currY) * lerpFactor;
    currRotX += (targetRotX - currRotX) * lerpFactor;
    currRotY += (targetRotY - currRotY) * lerpFactor;
    currRotZ += (targetRotZ - currRotZ) * lerpFactor;

    // 2. Apply combined transform
    const scale = isDragging ? 1.08 : 1.02;
    const lift = isDragging ? "50px" : "0px";
    container.style.transform = `perspective(1000px) translate3d(${currX}px, ${currY}px, ${lift}) rotateX(${currRotX}deg) rotateY(${currRotY}deg) rotateZ(${currRotZ}deg) scale3d(${scale}, ${scale}, 1.02)`;

    // 3. Update holographic sheen targets (lerped as well)
    const xPercent = (currRotY / 15) * 50 + 50; // Map rotation to percentage
    const yPercent = (currRotX / -15) * 50 + 50;
    container.style.setProperty('--mouse-x', `${xPercent}%`);
    container.style.setProperty('--mouse-y', `${yPercent}%`);

    animationId = requestAnimationFrame(tick);
};
```

### Event Handler Logic Updates
- **`onpointermove`**: Now ONLY updates `targetRotX`, `targetRotY`, and (if dragging) `targetX`, `targetY`. It also updates `targetRotZ` based on velocity.
- **`onmouseleave`**: Resets `targetRotX`, `targetRotY`, and `targetRotZ` to 0.
- **`onpointerup`**: Resets `targetX` and `targetY` to 0.

## 3. Cleanup Logic (`hideEnlargedCard`)
- Must call `cancelAnimationFrame(animationId)` to stop the loop.
- Reset the transform string to clear any lingering LERP residuals.

## 4. CSS Considerations (`style.css`)
- **Remove transition from `#enlarged-card-container.returning`**: Since the return-to-center logic is now handled by the LERP loop (which is much more organic than a fixed cubic-bezier), we will disable the CSS transition for the container when the loop is active to prevent fighting.

## 5. QA Pass Notes (Internal Review)
- *Risk:* LERPing back to zero never technically reaches absolute zero.
- *Resolution:* This is visually imperceptible. However, we can add a small epsilon check to stop the loop if the card is stable for 3+ seconds, but keeping it running while the card is open is simpler and safe for performance.
- *Risk:* Jitter on frame-rate spikes.
- *Resolution:* LERP (with a factor around 0.1-0.15) is inherently self-correcting and handles frame spikes gracefully by "averaging" the movement.
- *Refinement:* Ensure the Z-lift (50px) is also lerped for a smoother "taking off" and "landing" feel when grabbing/releasing.