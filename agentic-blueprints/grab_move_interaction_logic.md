# LexDex: Grab & Move Card Implementation Blueprint

## 1. Objective
Implement the "grab and move" interaction for the enlarged card container in `src/script.js` and `style.css`. This blueprint details the event-driven architecture and CSS state management needed to support responsive dragging and smooth centering on release.

## 2. CSS Modifications (`style.css`)
- **`#enlarged-card-container`**:
    - Add `user-select: none;` to prevent text highlighting.
    - Add `cursor: grab;` as the default state.
    - Add `touch-action: none;` to prevent browser scrolling/interfering on mobile.
    - Ensure `transition: transform 0.1s ease-out, box-shadow 0.2s;` is present but will be overridden by a more aggressive class for returning.
- **`.grabbing`**:
    - Add `#enlarged-card-container.grabbing { cursor: grabbing !important; transition: none !important; }`
- **`.returning`**:
    - Add `#enlarged-card-container.returning { transition: transform 0.6s cubic-bezier(0.19, 1, 0.22, 1) !important; }`

## 3. JavaScript Modifications (`src/script.js`)
- **State Tracking**:
    - We will use local variables within `showEnlargedCard(w)` to avoid polluting the global `State` object for transient UI interactions.
    - Variables: `isDragging`, `startX`, `startY`, `translateX`, `translateY`, `rotateX`, `rotateY`.
- **Event Listeners (within `showEnlargedCard`)**:
    - **`onpointerdown`**:
        - Set `isDragging = true`.
        - Capture initial pointer coordinates (`startX`, `startY`).
        - Remove `.returning` class, add `.grabbing` class.
        - Attach `window` level listeners for `pointermove` and `pointerup`.
    - **`window.onpointermove`**:
        - If not `isDragging`, return.
        - Calculate `translateX` and `translateY` based on movement delta from start coordinates.
        - Existing 3D tilt logic (already in `onmousemove`) will be updated to calculate `rotateX` and `rotateY` but *not* apply them directly.
        - Centralized `updateTransform()` function will apply:
          `container.style.transform = perspective(1000px) translate3d(${translateX}px, ${translateY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    - **`window.onpointerup`**:
        - Set `isDragging = false`.
        - Add `.returning` class, remove `.grabbing` class.
        - Reset `translateX = 0`, `translateY = 0`.
        - Trigger `updateTransform()`.
        - Detach `window` listeners.

## 4. Logical Flow & Transform Combination
The current `onmousemove` for tilt calculates `rotateX` and `rotateY`. To support dragging, we must:
1.  Store the current `rotateX/Y` values whenever the mouse moves.
2.  Combine them with the current `translateX/Y` values (which are 0 unless dragging).
3.  Apply the final string to `container.style.transform`.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Transition interference.
- *Resolution:* The `.grabbing` class explicitly sets `transition: none !important;` so the drag feels 1:1 with the cursor. The `.returning` class uses a heavy `!important` to ensure the spring-back is always smooth.
- *Risk:* Event listener pile-up.
- *Resolution:* All listeners attached in `showEnlargedCard` will be property-based (`container.onpointerdown = ...`) ensuring they are naturally overwritten if a new card is shown, and the window-level listeners will be explicitly removed in `pointerup`.
- *Risk:* Interaction during closing.
- *Resolution:* If the overlay is hidden via `Escape` or clicking the backdrop, the returning transition might look odd if it's mid-drag. 
- *Refinement:* `hideEnlargedCard()` should reset the container's transform and classes immediately.
- *Risk:* The `onmousemove` for tilt currently calculates everything and applies the transform.
- *Refinement:* We will merge the tilt math into the drag math so they share a single `updateTransform()` call. This prevents "jitter" where two different listeners try to fight over the `transform` property. 
- *Note:* The existing `onmousemove` will be replaced by the more robust `pointer` suite.