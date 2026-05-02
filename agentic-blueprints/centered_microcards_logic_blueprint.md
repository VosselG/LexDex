# Logic Implementation Blueprint: Centered Micro Cards (v0.4.5)

## 1. Overview
This blueprint outlines the code modifications needed to strip the Rarity Stars and Condition stats from the `mini-card` HTML generation and perfectly center the collected Word inside the card's vertical and horizontal space using CSS.

## 2. JavaScript Updates (`script.js`)

### 2.1 Mini Card HTML Generation
In `UI.renderLibrary()`, the HTML payload for the mini cards (the grid items) needs to be drastically simplified.
**Current (v0.4.4):**
```javascript
div.innerHTML = `
    <div class="card-header">
        <div class="card-word">${w}</div>
    </div>
    <div class="card-middle-spacer"></div>
    <div class="card-footer">
        <div class="card-rarity">${rarity.label} <span class="stars">${"★".repeat(rarity.stars)}</span></div>
        ${statHtml}
    </div>
`;
```
**New (v0.4.5):**
```javascript
// statHtml is no longer needed for the mini card generation
div.innerHTML = `
    <div class="card-word">${w}</div>
`;
```
*(Note: `statHtml` must still be calculated and passed inside `UI.showEnlargedCard(w)` so the enlarged view keeps its functionality.)*

## 3. CSS Updates (`style.css`)

### 3.1 Flexbox Re-Centering
The base `.library-card` class applies `justify-content: space-between`. Because the `.mini-card` now only has a single child (`.card-word`), we must override this behavior to center it.
```css
.mini-card {
    max-width: 90px;
    padding: 0.4rem;
    cursor: pointer;
    justify-content: center; /* Pushes child to vertical center */
    align-items: center; /* Pushes child to horizontal center */
    text-align: center;
}
```

### 3.2 Cleaning Up Unused Rules
Since the `.mini-card` no longer contains a header, spacer, or footer, we can delete these redundant CSS rules to keep the file clean:
- Delete `.mini-card .card-header { ... }`
- Delete `.mini-card .card-middle-spacer { ... }`
- Delete `.mini-card .card-footer { ... }`
- Delete `.mini-card .card-rarity { ... }`
- Delete `.mini-card .card-rarity .stars { ... }`

The `.mini-card .card-word` rule must be kept to enforce the `0.9rem` font size and `word-break: break-word;`.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the logic blueprint against potential CSS and DOM manipulation bugs.

- **Risk (Enlarged Card Broken Styles):**
  - *Risk:* If we delete `.card-header`, `.card-footer`, etc., will the *Enlarged Card* break?
  - *Refinement:* We are ONLY deleting the rules prefixed with `.mini-card`. The base rules (e.g., `.card-header { border-bottom: 2px... }`) remain untouched. The Enlarged Card does not use the `.mini-card` class, so its styling is 100% safe.
- **Risk (Unused Variable Warning):**
  - *Risk:* In `UI.renderLibrary()`, the variable `statHtml` was calculated inside the `words.forEach(w => { ... })` loop. If we remove it from the mini-card's `innerHTML`, JS linters will complain about an unused variable.
  - *Refinement:* The `statHtml` calculation logic (`let statHtml = isMode2 ? ... : ...;`) must be entirely deleted from the `UI.renderLibrary()` `forEach` loop. It is now only needed inside `showEnlargedCard()`, where it already exists.
- **Risk (Word Sizing Issue):**
  - *Risk:* The `.card-word` font is currently 0.9rem on `.mini-card`. Without any other text on the card, will 0.9rem look too tiny inside a 90px wide card?
  - *Refinement:* Yes, it will likely look unbalanced with so much negative space. We should bump `.mini-card .card-word` font size to `1.0rem` and ensure `word-break: break-word` handles long words.

## 5. Execution Steps
1. Open `script.js`.
2. In `UI.renderLibrary()`, remove the calculation for `statHtml` inside the `forEach` loop.
3. In `UI.renderLibrary()`, simplify the `innerHTML` string for the mini-card to just `<div class="card-word">${w}</div>`.
4. Open `style.css`.
5. Update `.mini-card` to include `justify-content: center;` and `align-items: center;`.
6. Update `.mini-card .card-word` font size to `1.0rem`.
7. Delete the unused `.mini-card` nested rules for headers, spacers, and footers.