# Logic & Implementation Blueprint: Library Sort Order Toggle

## Objective
Implement a tactile toggle button that allows users to switch between Ascending and Descending sort orders. The implementation will prioritize the user's specific definitions for "Ascending" as the baseline state.

## 1. HTML Structural Updates (`index.html`)

*   **Location:** Inside `#library-sort-row`, immediately after `#custom-sort-dropdown`.
*   **Proposed Structure:**
    ```html
    <button id="lexdex-sort-order-btn" class="utility-btn" aria-label="Toggle Sort Order" title="Toggle Sort Order">
        <span class="material-symbols-outlined">arrow_upward</span>
    </button>
    ```

## 2. CSS Styling Updates (`style.css`)

### A. Button Styling
*   `#lexdex-sort-order-btn`:
    *   `display: flex`, `align-items: center`, `justify-content: center`.
    *   `height: 100%` (match dropdown height), `padding: 0 0.5rem`.
    *   `border: 1px solid rgba(255, 255, 255, 0.12)`, `background: rgba(255, 255, 255, 0.03)`.
    *   `border-radius: 0`, `cursor: pointer`.
    *   `color: rgba(255, 255, 255, 0.6)`.
    *   `transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)`.

### B. Interaction States
*   **Hover:** `border-color: rgba(255, 255, 255, 0.3)`, `background: rgba(255, 255, 255, 0.06)`, `color: #fff`.
*   **Active (Click):** `transform: scale(0.95)`.

## 3. JavaScript Logic Updates (`src/script.js`)

### A. State & App
*   Add `App.librarySortDirection` (default: "asc").
*   Add `App.librarySortDirectionStorageKey = "lexdex_library_sort_direction"`.
*   Update `App.loadLibrarySort()` to also load direction.
*   Add `App.toggleSortDirection()`:
    *   Swaps between "asc" and "desc".
    *   Persists to `localStorage`.
    *   Updates the button icon (`arrow_upward` for asc, `arrow_downward` for desc).
    *   Triggers `UI.renderLibrary()`.

### B. Sorting Refactor (`UI.getSortedLibraryWords`)
*   Introduce a `dirMultiplier` based on `App.librarySortDirection`.
    *   `asc` = 1
    *   `desc` = -1
*   **Alphabetical:** `a.word.localeCompare(b.word) * dirMultiplier`.
*   **Recent:** `(b.discoveredAt - a.discoveredAt) * dirMultiplier` (Newest first is Asc).
*   **Rarity:** `(a.rarity - b.rarity) * dirMultiplier` (Common first is Asc).
*   **Condition:** `(a.condition - b.condition) * dirMultiplier` (Poor first is Asc).

## 4. Phase 2 Quality Assurance (Self-Review)
*   **Contradictions:** Verified that "Newest First" is mapped to "Ascending" as requested.
*   **Vague Instructions:** Clarified that the `utility-btn` class (if existing) might need overrides for the square-edge requirement. I will use a specific ID to ensure sharp corners.
*   **Implementation Risks:** The `discoveredFirstCompare` logic should remain stable regardless of sort direction (discovered cards always at top).
*   **Pathing:** Correctly targets `#library-sort-row`.
*   **Asset Gaps:** Uses standard Material Symbols.

## 5. Next Steps
Upon approval, I will:
1.  Add the button to `index.html`.
2.  Add styles to `style.css`.
3.  Refactor sorting logic and add the toggle handler to `src/script.js`.
4.  Perform the Refinement Pass.
