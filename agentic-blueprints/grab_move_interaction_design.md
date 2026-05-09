# LexDex: Grab & Move Card Interaction Blueprint

## 1. Objective
Implement a tactile "grab and move" interaction for the enlarged card preview in the LexDex library. This allows players to physically drag the card around the screen while maintaining the existing 3D holographic tilt effect, providing a more interactive and premium feel.

## 2. Interaction Design
- **Hover State:** The cursor should change to `grab` when hovering over the enlarged card.
- **Grab Action:** Clicking and holding the card triggers the "grab" state.
    - The cursor changes to `grabbing`.
    - Text selection on the card is disabled to prevent highlighting.
- **Drag Action:** Moving the pointer while holding the card translates the card's position.
    - The movement is based on the delta between the initial click point and the current pointer position.
    - The existing 3D tilt effect remains active during the drag for a combined spatial effect.
- **Release Action:** Letting go of the card triggers the "return" state.
    - The card smoothly animates back to its original centered position (`translate(0, 0)`).
    - The transition uses a clean "spring-back" easing (e.g., `cubic-bezier(0.19, 1, 0.22, 1)`).

## 3. Visual & UX Enhancements
- **User Select:** Apply `user-select: none` to the `#enlarged-card-container` to ensure the player can grab anywhere on the card without selecting the word or definition.
- **Transition Management:** Ensure that transitions are only active during the release phase. During active dragging, the position should update instantly for maximum responsiveness.
- **Window-Level Listeners:** Dragging and release events will be tracked at the `window` level once a grab starts, ensuring the interaction doesn't break if the pointer moves outside the card boundaries.

## 4. Implementation Strategy (High Level)
1.  **CSS Updates:** 
    - Update `#enlarged-card-container` with `user-select: none` and `cursor: grab`.
    - Define a `.returning` class for the smooth spring-back transition.
2.  **JS Logic:**
    - Extend `UI.showEnlargedCard` to initialize drag state variables (e.g., `dragStartX`, `dragOffsetX`, etc.).
    - Implement a centralized `updateTransform()` function that combines 3D rotation and translation.
    - Attach `pointerdown` to the container, and `pointermove`/`pointerup` to the window during the active drag.

## 5. QA Pass Notes (Internal Review)
- *Risk:* The 3D tilt math might conflict with the translation math.
- *Resolution:* Consolidate all transform components into a single template literal `perspective(...) translate(...) rotateX(...) rotateY(...)` to ensure they stack correctly.
- *Risk:* Multiple event listeners being added every time a card is enlarged.
- *Resolution:* Cleanly remove/detach window listeners on `pointerup` and ensure container listeners are replaced or properly managed to prevent memory leaks.
- *Risk:* Highlighting still occurring on accidental double-clicks.
- *Resolution:* `user-select: none` on the container should solve this definitively.