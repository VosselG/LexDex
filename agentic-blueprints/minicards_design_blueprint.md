# Design Blueprint: Mini Cards & Enlarged View (v0.4.3)

## 1. Overview
The current LexDex library cards are too large when viewed in a grid. This update will resize the grid cards to roughly half their current size, acting as "Mini Cards" that only display the Word, Rarity, and Stat (WPM/Condition). Clicking a Mini Card will open an "Enlarged View" overlay to display the full-sized card, complete with its dictionary definition.

## 2. Core Mechanics

### 2.1 Mini Cards (Grid View)
- **Size Reduction:** The maximum width of the cards in the grid will be reduced from `280px` to approximately `140px`, maintaining the `1 : 1.4` (5/7) aspect ratio.
- **Content Simplification:** The definition section (`.card-def`) will be completely removed from the Mini Card DOM or hidden via CSS to prevent clutter at the smaller scale.
- **Interaction:** Mini Cards will have a hover effect (cursor pointer, slight lift) indicating they are clickable.

### 2.2 Enlarged View (Focus Modal)
- **Trigger:** Clicking a Mini Card.
- **Visuals:** A dark, semi-transparent backdrop overlay will cover the LexDex. In the center, a full-sized card (`~280px` or larger width) will render exactly like the v0.4.1 cards, featuring the Word, Definition, Rarity, and Stats.
- **Close Triggers:** 
  - Clicking anywhere on the backdrop overlay outside the enlarged card.
  - Pressing `Escape` or `TAB`. (Pressing `TAB` will close the enlarged card *and* the entire LexDex modal to preserve fast pacing).

## 3. Technical Architecture Shifts
- **HTML:** Add a new container `#enlarged-card-overlay` to `index.html` that sits above the LexDex grid but inside the modal.
- **JavaScript:** `UI.renderLibrary()` will generate Mini Cards. It will attach an `onclick` event listener to each Mini Card. A new function `UI.showEnlargedCard(word)` will be created to populate and display the overlay.
- **CSS:** Create `.mini-card` specific styling (smaller fonts, hidden definitions) and `.enlarged-card` styling (full size, visible definitions).

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against potential layout breaking points and nested modal logic bugs.

- **Pathing Mistakes (Nested Modal `TAB` Bug):**
  - *Risk:* In v0.4.1, pressing `TAB` toggles the LexDex on and off via `State.isLibraryOpen`. If the enlarged card overlay is open, and the user presses `TAB`, what happens?
  - *Refinement:* If `TAB` is pressed, `toggleLibrary()` executes, setting `isLibraryOpen = false` and hiding the main modal. But when they open it again, the enlarged overlay might still be visible! We MUST add logic to `toggleLibrary()` to ensure the `enlarged-card-overlay` is explicitly hidden (`style.display = "none"`) whenever the main LexDex modal is closed.
- **Hidden Implementation Risks (CSS Scaling vs Simplification):**
  - *Risk:* If we use the exact same HTML template for both Mini Cards and Enlarged Cards but just hide `.card-def` via CSS on the mini ones, the flex layout (`justify-content: space-between`) will push the footer up, ruining the 1:1.4 aspect ratio on the mini cards because there is no middle content pushing it down.
  - *Refinement:* We should NOT render the `.card-def` element at all in the Mini Card DOM. Instead, we add a CSS class `.mini-card .card-middle-spacer { flex-grow: 1; }` to artificially push the footer down, maintaining the pristine 1:1.4 aspect ratio without rendering invisible text.
- **Contradictions (Grid Columns):**
  - *Risk:* The current CSS grid uses `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))`. If we reduce the card size to `140px`, they will still stretch to fill the 240px columns, looking bizarre and wide.
  - *Refinement:* The `grid-template-columns` in `style.css` must be updated to `repeat(auto-fill, minmax(130px, 1fr))` to allow the grid to pack the smaller cards densely.
- **Vague Instructions (Enlarged Card Centering):**
  - *Risk:* "A dark, semi-transparent backdrop overlay will cover the LexDex."
  - *Refinement:* This overlay must be `position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; z-index: 30; background: rgba(0,0,0,0.8);`. It must sit *inside* the `#library-modal` so it perfectly obscures the grid but stays within the modal's rounded borders.
- **Performance (DOM Injection):**
  - *Risk:* Attaching individual `onclick` listeners to 50+ dynamically generated mini cards inside a loop is inefficient and can cause memory leaks if not handled perfectly.
  - *Refinement:* We will use **Event Delegation**. Attach a single `onclick` listener to the `#library-list` parent container. When a click bubbles up, we check if the target's closest parent has the `.library-card` class, extract a `data-word` attribute from it, and then call `showEnlargedCard(word)`.

## 5. Version History & Changelog
- **v0.4.3 (Blueprint):** Defining Mini Card scaling, simplified content, font size adjustments, and the interactive Enlarged View overlay.
- **v0.4.3 (QA Pass):** Added deep QA addressing nested modal `TAB` state leaks, CSS grid column compaction, layout preservation without `.card-def`, and optimized Event Delegation for clicks.