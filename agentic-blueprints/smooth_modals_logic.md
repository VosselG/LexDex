# LexDex: Smooth Modal Transitions Logic Blueprint

## 1. Objective
Refactor the modal pop-up system (Help Modal and LexDex Library) to support smooth, symmetrical transitions. The goal is to replace the current "instant" display toggles with a refined "Ease-In-Out" animation where modals scale up and fade in on entry, and scale down and fade out on exit.

## 2. CSS Modifications (`style.css`)

### A. Global Modal Overlay Refactor
Instead of `display: none`, we will use a state-based approach.
- **`#help-modal`**, **`#library-modal`**:
    - Remove `display: none`.
    - Add `position: fixed; inset: 0;` (already present or implicit).
    - **Default (Hidden) State**:
        - `opacity: 0;`
        - `visibility: hidden;`
        - `pointer-events: none;`
        - `transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;`
    - **Active (Visible) State (`#help-modal.active`, etc.)**:
        - `opacity: 1;`
        - `visibility: visible;`
        - `pointer-events: auto;`

### B. Inner Card Animations
- **`#help-card`**, **`#library-panel`**:
    - **Default (Hidden) State**:
        - `transform: scale(0.9) translateY(10px);`
        - `transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);`
    - **Active State (`.active #help-card`, etc.)**:
        - `transform: scale(1) translateY(0);`

## 3. JavaScript Modifications (`src/script.js`)

### A. UI Object Refactor
Update all modal visibility functions to use class toggling instead of direct style manipulation.
- **`UI.showHelp()`**: 
    - `UI.elements.helpModal.classList.add("active");`
- **`UI.hideHelp()`**:
    - `UI.elements.helpModal.classList.remove("active");`
- **`UI.toggleLibrary()`**:
    - `UI.elements.libraryModal.classList.toggle("active");`

### B. Enlarged Card Refactor
The enlarged card overlay (`#enlarged-card-overlay`) and its container should also follow this pattern.
- **`UI.showEnlargedCard()`**:
    - `UI.elements.enlargedOverlay.classList.add("active");`
- **`UI.hideEnlargedCard()`**:
    - `UI.elements.enlargedOverlay.classList.remove("active");`

## 4. Implementation Path
1.  **CSS Cleanup**: Remove all hardcoded `style="display: none;"` from the HTML for these elements.
2.  **CSS Definitions**: Add the `.modal-overlay` and `.active` logic to `style.css`.
3.  **JS Update**: Refactor the `UI` methods to use `classList`.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Layout shifts or "ghost" modals.
- *Resolution:* `visibility: hidden` ensures the element is completely removed from the rendering flow and accessibility tree while still being able to transition its opacity.
- *Risk:* Double scrollbars.
- *Resolution:* The modals are already `fixed` and centered; this refactor won't change their positioning logic.
- *Refinement:* I'll use a `0.3s` duration for a snappy but smooth feel. The scale change (0.9 to 1.0) is enough to provide the "pop" without being distracting.
