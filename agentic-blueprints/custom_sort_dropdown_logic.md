# Logic & Implementation Blueprint: Custom Tactical Sort Dropdown

## Objective
Implement a custom-built, accessible dropdown component for the Library Sorting UI. This involves a structural shift to `div`-based elements to achieve 100% control over geometry and monochromatic interaction states.

## 1. HTML Structural Updates (`index.html`)

*   **Change:** Replace the existing `.lexdex-select-wrapper` and `<select>` with a custom structure.
*   **Proposed Structure:**
    ```html
    <div id="library-sort-row">
        <label id="library-sort-label">Sort</label>
        <div class="lexdex-custom-select" id="custom-sort-dropdown">
            <div class="lexdex-select-trigger">
                <span id="current-sort-label">Alphabetical</span>
                <span class="material-symbols-outlined select-arrow">expand_more</span>
            </div>
            <div class="lexdex-select-options">
                <div class="lexdex-option selected" data-value="alphabetical">Alphabetical</div>
                <div class="lexdex-option" data-value="recent">Most Recent</div>
                <div class="lexdex-option" data-value="rarity">By Rarity</div>
                <div class="lexdex-option" data-value="condition">By Condition</div>
            </div>
        </div>
    </div>
    ```

## 2. CSS Styling Updates (`style.css`)

### A. The Container & Trigger
*   `.lexdex-custom-select`: `position: relative`, `user-select: none`.
*   `.lexdex-select-trigger`:
    *   `display: flex`, `align-items: center`, `justify-content: space-between`.
    *   `border: 1px solid rgba(255, 255, 255, 0.12)`, `background: rgba(255, 255, 255, 0.03)`.
    *   `padding: 0.35rem 0.6rem`, `min-width: 130px`, `cursor: pointer`.
    *   `font-size: 0.72rem`, `letter-spacing: 0.06rem`, `text-transform: uppercase`.
    *   **Square Edges:** `border-radius: 0`.

### B. The Options Popup (`.lexdex-select-options`)
*   `position: absolute`, `top: 100%`, `left: 0`, `right: 0`, `z-index: 100`.
*   `background: rgba(10, 10, 10, 0.98)`, `backdrop-filter: blur(8px)`.
*   `border: 1px solid rgba(255, 255, 255, 0.1)`, `border-top: none`.
*   `opacity: 0`, `visibility: hidden`, `transform: translateY(-5px)`.
*   `transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1)`.
*   **Active State:** `.active .lexdex-select-options` -> `opacity: 1`, `visibility: visible`, `transform: translateY(0)`.

### C. The Option Items (`.lexdex-option`)
*   `padding: 0.5rem 0.7rem`, `cursor: pointer`, `font-size: 0.7rem`, `color: rgba(255, 255, 255, 0.7)`.
*   **Hover State:** `background: rgba(0, 0, 0, 0.4)`, `color: #fff`.
*   **Selected State:** `background: rgba(255, 255, 255, 0.08)`, `color: #fff`.

## 3. JavaScript Logic Updates (`src/script.js`)

### A. Initialization
*   Update `UI.init()` to wire up events for the custom dropdown.
*   Update `UI.elements` to include `customSortDropdown`, `sortTrigger`, and `sortOptions`.

### B. Event Handling
*   **Trigger Click:** Toggle the `.active` class on the dropdown container.
*   **Option Click:**
    1.  Update `State.librarySort`.
    2.  Update trigger text.
    3.  Refresh library list via `UI.renderLibrary()`.
    4.  Save to `localStorage`.
    5.  Close the dropdown.
*   **Click-Outside:** Listen on `document` to close the dropdown if the user clicks elsewhere.
*   **Keyboard:** Close on `ESC`.

## 4. Phase 2 Quality Assurance (Self-Review)
*   **Contradictions:** Confirmed no gold in palette. Confirmed "darker on hover, lighter if selected" logic.
*   **Vague Instructions:** Specified exact pixel/rem values and transition curves.
*   **Implementation Risks:** `z-index` conflict with library scrolling header (fixed by giving options `z-index: 100`).
*   **Pathing:** Correctly targets the sorting row in `index.html`.
*   **Asset Gaps:** Uses existing `JetBrains Mono` and `Material Symbols`.
*   **Drift:** The plan avoids touching the sorting algorithm itself, only the UI layer.

## 5. Next Steps
Upon approval, I will:
1.  Apply HTML changes to `index.html`.
2.  Update CSS in `style.css`.
3.  Add custom dropdown logic to `src/script.js`.
4.  Perform the Refinement Pass.
