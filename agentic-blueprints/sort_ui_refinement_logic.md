# Logic & Implementation Blueprint: Library Sort UI Refinement

## Objective
Implement the visual refinement of the Library Sort dropdown by restructuring the HTML for better style control and applying a "Tactical" CSS theme that aligns with LexDex's high-fidelity aesthetic.

## 1. HTML Structural Updates (`index.html`)

*   **Location:** Inside `#library-sort-row` (around line 75).
*   **Change:** Wrap the existing `<select>` in a `.lexdex-select-wrapper` and add a Material Symbol span for the custom arrow.
*   **Proposed Structure:**
    ```html
    <div id="library-sort-row">
        <label id="library-sort-label" for="library-sort-select">Sort</label>
        <div class="lexdex-select-wrapper">
            <select id="library-sort-select" aria-label="Sort LexDex cards">
                <option value="alphabetical">Alphabetical</option>
                <option value="recent">Most Recent</option>
                <option value="rarity">By Rarity</option>
                <option value="condition">By Condition</option>
            </select>
            <span class="material-symbols-outlined select-arrow">expand_more</span>
        </div>
    </div>
    ```

## 2. CSS Styling Updates (`style.css`)

### A. The Wrapper
*   `position: relative` to anchor the absolute-positioned arrow.
*   `display: inline-flex` to maintain layout consistency.

### B. The Select (`#library-sort-select`)
*   **Reset:** `appearance: none`, `border: none`, `background: transparent`.
*   **The New "Tactical" Look:**
    *   `border: 1px solid rgba(255, 255, 255, 0.12)`
    *   `background-color: rgba(255, 255, 255, 0.03)`
    *   `padding: 0.35rem 2.2rem 0.35rem 0.7rem` (Space for arrow on the right).
    *   `border-radius: 2px` (Sharp, but not harsh).
    *   `font-size: 0.72rem`, `letter-spacing: 0.06rem`, `text-transform: uppercase`.
    *   `transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)`.

### C. The Arrow (`.select-arrow`)
*   `position: absolute`, `right: 0.6rem`, `top: 50%`, `transform: translateY(-50%)`.
*   `pointer-events: none` (So it doesn't block the select click).
*   `font-size: 1.1rem`, `opacity: 0.6`.

### D. Interaction States
*   **Row Hover:** `#library-sort-row:hover #library-sort-label` -> `opacity: 0.9`.
*   **Select Hover/Focus:**
    *   `border-color: var(--success-color)`
    *   `box-shadow: 0 0 10px rgba(255, 215, 0, 0.15)`
    *   `color: #fff`
*   **Option Styling:** Focus on `background: #111` and `color: #eee` to ensure native menus are legible in dark mode.

## 3. Implementation Logic (JS/Logic)
*   **No functional changes required.** The `App` controller already handles the `onchange` event and `localStorage` persistence. The structural change of adding a wrapper does not affect the ID-based selection in `UI.elements.librarySortSelect`.

## 4. Phase 2 Quality Assurance (Self-Review)
*   **Contradictions:** Checked for collisions with existing `#library-sort-select` styles. I will need to replace/remove the old styles to prevent conflicts.
*   **Vague Instructions:** Specified exact pixel/rem values and transparency levels.
*   **Risky Assumptions:** Assumed `material-symbols-outlined` is already loaded (confirmed in `index.html` head).
*   **Pathing:** Correctly targets the internal library structure.
*   **Z-Index:** The arrow is `z-index: 2` (implicit) inside the wrapper; select is `z-index: 1`. Correct.
*   **Drift:** The plan sticks strictly to visual refinement without touching sorting algorithms.

## 5. Next Steps
Upon approval, I will:
1.  Update `index.html` with the new wrapper structure.
2.  Rewrite the `#library-sort-select` block in `style.css` and add the new wrapper/arrow classes.
3.  Perform the Refinement Pass.
