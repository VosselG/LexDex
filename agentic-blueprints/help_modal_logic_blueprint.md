# LexDex: Help Modal Implementation Blueprint

## 1. Objective
Implement the redesigned "How LexDex Works" modal according to the approved design blueprint. The implementation will use CSS Grid for a clean, card-based layout, Material Symbols for visual anchors, and include safe fallbacks for mobile viewports.

## 2. HTML Modifications (`index.html`)
*   Locate the `<div id="help-card">` inside `<div id="help-modal">`.
*   Restructure the inner content:
    *   Add a prominent close button (`<button id="close-help-btn" class="utility-btn">`) in the top-right corner using absolute positioning.
    *   Create a grid container: `<div class="help-grid">`
    *   Inside the grid container, add three sections as "info cards":
        *   `<div class="help-section help-core">` (Core loop, spans full width)
        *   `<div class="help-section help-modes">` (Game modes, left column)
        *   `<div class="help-section help-collection">` (The LexDex, right column)
*   Inject the drafted copy. Use `<div class="help-item">` for each row inside a section, pairing a `<span class="material-symbols-outlined">` icon with a `<div class="help-text">` block.

## 3. CSS Modifications (`style.css`)
*   **`#help-card`**: Update to `position: relative` (for the absolute close button). Add `max-height: 85vh; overflow-y: auto;` to prevent content from overflowing off the screen on smaller/shorter displays.
*   **`#close-help-btn`**: Absolute position at `top: 1rem; right: 1rem`. 
*   **`.help-grid`**: 
    *   `display: grid`
    *   `grid-template-columns: 1fr 1fr`
    *   `gap: 1rem`
    *   `margin-top: 1.5rem`
*   **`.help-section`**:
    *   Background: `rgba(255, 255, 255, 0.04)`
    *   Border: `1px solid rgba(255, 255, 255, 0.08)`
    *   Padding: `1.25rem`
    *   Border-radius: `8px`
*   **`.help-core`**: `grid-column: 1 / -1` (Span both columns).
*   **`.help-item`**: Flexbox layout to align the icon horizontally with the text (`display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 0.75rem;`).
*   **`.help-item .material-symbols-outlined`**: Set a fixed color or inherit from `--correct-color` and add a slight top margin to align with the first line of text.
*   **Responsive Design**:
    *   Add a media query `@media (max-width: 650px)`:
        *   `.help-grid { grid-template-columns: 1fr; }`
        *   Adjust `#help-card` width/padding if needed.

## 4. JS Modifications (`src/script.js`)
*   The modal display logic (`UI.showHelp`, `UI.hideHelp`) already exists.
*   **UI.elements Update**: Add `closeHelpBtn` to `UI.elements`.
*   **App.init Update**: Wire `UI.elements.closeHelpBtn.onclick = () => UI.hideHelp();`. This provides a clear, explicit way to close the modal, augmenting the existing "click outside" or "ESC" behavior.

## 5. QA Pass Notes (Internal Review)
*   *Risk:* The new "X" close button might be misaligned if the padding on `#help-card` is very large.
*   *Resolution:* Using `position: absolute; top: 1rem; right: 1rem;` keeps it reliably placed regardless of internal padding.
*   *Risk:* The modal content might overflow vertically on laptops or phones.
*   *Resolution:* Added `max-height: 85vh; overflow-y: auto;` to `#help-card` to ensure it scrolls gracefully if the viewport is constrained.
*   *Risk:* Flex alignment between icons and multi-line text can look sloppy if the icon centers vertically against a tall paragraph.
*   *Resolution:* Used `align-items: flex-start` in `.help-item` so the icon stays locked to the top line of text, looking much cleaner.
*   *Risk:* The existing `.help-instruction` ("Press ESC or click outside to close") might feel redundant with the new X button.
*   *Resolution:* Keep it but reduce opacity further, or center it below the grid, as it's still a helpful keyboard shortcut tip for power users.