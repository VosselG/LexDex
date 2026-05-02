# Design Blueprint: Centered Micro Cards (v0.4.5)

## 1. Overview
The user requested that the "Micro Cards" displayed in the grid be simplified drastically. The Rarity stars and Condition/WPM stats will be removed entirely from the grid view, appearing only when a card is clicked (Enlarged View). To utilize the new empty space, the collected Word will be perfectly centered both vertically and horizontally within the small card.

## 2. Core Mechanics

### 2.1 Grid View Simplification
- The `.mini-card` HTML generation inside `script.js` will be stripped of the `.card-header`, `.card-middle-spacer`, and `.card-footer` containers.
- The DOM for each grid item will simply be the outer card `div` wrapping a single `.card-word` div.
- The rarity gradient background colors will still apply to the outer card container to quickly signify rarity without needing the explicit text or stars.

### 2.2 CSS Re-Centering
- Since `.mini-card` already uses flexbox, we will change its `justify-content` property from `space-between` to `center`.
- Combined with `align-items: center;` and `text-align: center;`, this will perfectly anchor the word dead-center in the 5/7 aspect ratio box.

### 2.3 Enlarged View (Unchanged)
- The Enlarged View (`#enlarged-card-overlay`) already builds its own HTML dynamically when clicked. It will continue to generate the full layout (Header, Definition, Footer with Stats and Stars) exactly as it currently does.

## 3. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against potential CSS and DOM manipulation bugs.

- **Contradictions (CSS Specificity Conflict):**
  - *Risk:* The base `.library-card` class has `justify-content: space-between;`. If we apply `justify-content: center;` to `.mini-card`, they both have the same CSS specificity (one class), but the outcome depends on the order in the stylesheet.
  - *Refinement:* We must explicitly ensure that `.mini-card` is declared *after* `.library-card` in `style.css` so its `justify-content: center;` rule successfully overrides the base `space-between` rule.
- **Pathing Mistakes (Data Attributes for the Click Listener):**
  - *Risk:* `UI.renderLibrary()` currently delegates clicks by checking `e.target.closest('.mini-card')` and grabbing its `data-word`. If we simplify the HTML generation so drastically, does this break?
  - *Refinement:* No, because `data-word` is attached to the parent container (`div.dataset.word = w;`), which we are not removing. The click delegation will remain perfectly intact.
- **Hidden Implementation Risks (Flex Center Overflow):**
  - *Risk:* If a word is extremely long ("quintessential") and breaks to 2 lines, will `align-items: center` and `justify-content: center` push it out of bounds vertically?
  - *Refinement:* The 90x126px box has plenty of vertical space. Even with 2 or 3 lines of 0.9rem text, it won't overflow vertically if it is centered. We must still maintain `word-break: break-word; hyphens: auto;` on `.card-word`.
- **Missing Assets/Dependencies:**
  - *Risk:* The Rarity Stars will be gone. How does the player know the rarity without clicking?
  - *Refinement:* The `.rarity-1` through `.rarity-5` CSS classes already apply distinctly colored linear gradients and border colors. The visual background color of the card itself will serve as the immediate rarity indicator.

## 4. Version History & Changelog
- **v0.4.5 (Blueprint):** Defining the removal of stats from grid cards and implementing perfectly centered typography.
- **v0.4.5 (QA Pass):** Added deep QA addressing CSS specificity overrides, flex center overflow safeties, and validating the event delegation structural integrity.