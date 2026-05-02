# Design Blueprint: Micro Cards Layout (v0.4.4)

## 1. Overview
The "Mini Cards" in the LexDex grid are still too large. This update shrinks them into "Micro Cards" (roughly half the size of the v0.4.3 mini cards) and restructures their internal layout. Because the horizontal space is drastically reduced, the Word, Rarity, and Stat (WPM/Condition) must be stacked vertically instead of spanning across a footer row.

## 2. Core Mechanics & Layout

### 2.1 Grid Compaction
- The CSS grid `grid-template-columns` will be reduced from `minmax(130px, 1fr)` to `minmax(80px, 1fr)`.
- The maximum width of a `.mini-card` (now effectively a micro card) will drop from `140px` to `90px` to maximize packing density.

### 2.2 Vertical Stacking (Mini Cards Only)
Because `90px` cannot comfortably fit "Legendary ★★★★★" and "Best: 120 WPM" horizontally on the same line:
- The `.card-footer` inside `.mini-card` will switch from `flex-direction: row` (horizontal layout) to `flex-direction: column` (stacked vertically).
- **Alignment:** Everything will be centered. The layout order will be:
  1. **Top:** The Word.
  2. **Middle:** The Spacer (keeps layout balanced).
  3. **Bottom Block:** The Rarity stars centered, with the WPM/Condition stat immediately below it.

### 2.3 Typography Scaling
At `90px` wide, fonts must be scaled aggressively:
- The Word text will scale down to `0.9rem` (from `1.1rem`).
- The Rarity text and Stars will scale down to `0.6rem`.
- The Stat text will scale down to `0.6rem`.
- Word wrapping constraints must be applied in case a 12-letter word tries to overflow the 90px width.

## 3. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against potential CSS layout breaking points.

- **Contradictions (Word Length Overflow):**
  - *Risk:* A word like "quintessential" is 14 characters. At 90px wide, even at `0.9rem` font size, it will probably overflow the card borders and ruin the grid.
  - *Refinement:* We MUST apply CSS word-break properties specifically to the `.mini-card .card-word` class: `word-break: break-word; hyphens: auto; text-align: center;`. This ensures extremely long words safely wrap to a second line without breaking the 1:1.4 aspect ratio.
- **Pathing Mistakes (Enlarged Card Impact):**
  - *Risk:* If we change `.card-footer` to a column layout, does it ruin the Enlarged Card view which has plenty of horizontal space?
  - *Refinement:* Yes, if we apply it globally. We must restrict the vertical stacking explicitly to `.mini-card .card-footer { flex-direction: column; align-items: center; gap: 0.2rem; }`. The full-sized cards will continue to use the standard horizontal footer.
- **Hidden Implementation Risks (Flex Spacer Dominance):**
  - *Risk:* If the footer is now a column, it takes up more vertical space. The `.card-middle-spacer` has `flex-grow: 1`. Will it push the footer completely out of the bottom of the card?
  - *Refinement:* The `aspect-ratio: 5 / 7` dictates the height based on the width. If the width is 90px, the height is exactly 126px. We must carefully reduce the padding on `.mini-card` from `0.8rem` to `0.4rem` to give the text room to breathe, preventing the spacer from pushing the stacked footer out of bounds.

## 4. Version History & Changelog
- **v0.4.4 (Blueprint):** Defining Micro Card scaling, vertical stacking layout for the footer, and extreme font/padding reductions.
- **v0.4.4 (QA Pass):** Added explicit `word-break` safety for long words, isolated the flex-direction change to prevent breaking the Enlarged View, and adjusted padding to fit the new 126px rigid height.