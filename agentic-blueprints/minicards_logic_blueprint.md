# Logic Implementation Blueprint: Mini Cards & Enlarged View (v0.4.3)

## 1. Overview
This blueprint outlines the exact CSS, HTML, and JS modifications required to resize the LexDex grid items into "Mini Cards" (130px width) and implement the interactive "Enlarged Card" modal overlay (280px width) to view definitions.

## 2. UI Updates (`index.html` & `style.css`)

### 2.1 HTML Overlay Container
Add the overlay container *inside* the `#library-modal`, right before the closing tag:
```html
    <div id="library-modal" style="display: none;">
        <!-- ... existing headers and list ... -->
        <div id="enlarged-card-overlay" style="display: none;">
            <div id="enlarged-card-container"></div>
        </div>
    </div>
```

### 2.2 CSS Layout Adjustments
Update `style.css`:
- **Grid Density:** Change `#library-list` `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))` to `minmax(120px, 1fr)`.
- **Mini Card Sizing:** Add `.mini-card` class to `.library-card`. 
  - `max-width: 140px;`
  - `padding: 0.8rem;`
- **Mini Card Typography:**
  - `.mini-card .card-word` -> `font-size: 1.1rem;`
  - `.mini-card .card-footer` -> `font-size: 0.65rem;`
- **Mini Card Layout Preservation:** Add `.card-middle-spacer { flex-grow: 1; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 0.5rem; }`.
- **Overlay Styling:**
```css
#enlarged-card-overlay {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    background-color: rgba(0,0,0,0.85);
    backdrop-filter: blur(5px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 30;
    border-radius: 12px; /* match modal border */
}
```

## 3. JavaScript Updates (`script.js`)

### 3.1 Mini Card Generation (`UI.renderLibrary()`)
Update the HTML string generation to use the `.mini-card` class, omit `.card-def`, and add the `data-word` attribute:
```javascript
div.className = `library-card mini-card rarity-${rarity.stars}`;
div.dataset.word = w; // For event delegation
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

### 3.2 Event Delegation
In `UI.renderLibrary()`, attach a single listener to the grid container:
```javascript
this.elements.libraryList.onclick = (e) => {
    const card = e.target.closest('.mini-card');
    if (card) {
        this.showEnlargedCard(card.dataset.word);
    }
};
```

### 3.3 The Enlarged Card Renderer
Create `UI.showEnlargedCard(wordString)`:
```javascript
showEnlargedCard(w) {
    const data = State.library[w];
    const rarity = Engine.getWordRarity(w);
    const def = Engine.getWordDefinition(w);
    const isMode2 = State.currentMode === "mastery";
    
    let statHtml = isMode2 
        ? `<div class="card-stat">Cond: <span>${Engine.getConditionLabel(data.condition || 0)}</span></div>`
        : `<div class="card-stat">Best: <span>${data.bestWPM} WPM</span></div>`;

    const container = document.getElementById("enlarged-card-container");
    container.className = `library-card rarity-${rarity.stars}`;
    container.style.maxWidth = "280px"; // Force enlarged size
    container.style.height = "400px"; // Allow height to match aspect ratio
    container.style.cursor = "default";
    
    container.innerHTML = `
        <div class="card-header">
            <div class="card-word">${w}</div>
        </div>
        <div class="card-def">${def}</div>
        <div class="card-footer">
            <div class="card-rarity">${rarity.label} <span class="stars">${"★".repeat(rarity.stars)}</span></div>
            ${statHtml}
        </div>
    `;

    document.getElementById("enlarged-card-overlay").style.display = "flex";
}
```

### 3.4 Closing Logic
- Add `UI.hideEnlargedCard()` to set overlay `display: none`.
- In `App.init()`, add listener: `document.getElementById("enlarged-card-overlay").onclick = (e) => { if (e.target.id === "enlarged-card-overlay") UI.hideEnlargedCard(); }`
- Update `UI.toggleLibrary()` to explicitly call `this.hideEnlargedCard()` when closing the LexDex to prevent stale states.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the logic blueprint against potential CSS and DOM manipulation bugs.

- **Pathing Mistakes (UI.elements Mapping):**
  - *Risk:* The blueprint mentions `#enlarged-card-overlay` and `#enlarged-card-container` but doesn't explicitly add them to `UI.elements`. Calling `document.getElementById` repeatedly in `showEnlargedCard` is messy.
  - *Refinement:* Add `enlargedOverlay` and `enlargedContainer` to `UI.elements` inside `script.js` so they are cached.
- **Hidden Implementation Risks (CSS Hover Specificity):**
  - *Risk:* `.library-card:hover { transform: translateY(-4px); }` makes the cards pop up. When we make the enlarged card, it also uses the `.library-card` class. We don't want the giant centered card to bounce around when the user's mouse moves over it.
  - *Refinement:* We must add a CSS rule specifically blocking this on the overlay: `#enlarged-card-container.library-card:hover { transform: none; box-shadow: 0 8px 24px rgba(0,0,0,0.5); cursor: default; }` to keep the enlarged card perfectly stable.
- **Pathing Mistakes (Keyboard Escapes):**
  - *Risk:* The user can close the overlay by clicking outside it, or pressing `TAB` (which closes the whole modal). But what if they press `Escape`?
  - *Refinement:* We don't currently have an `Escape` key listener in `App.handleInput`. We should add one: `if (e.key === "Escape") { if (UI.elements.enlargedOverlay.style.display === "flex") { UI.hideEnlargedCard(); } else if (State.isLibraryOpen) { UI.toggleLibrary(); } return; }`
- **Contradictions (Mini Card Spacer Border):**
  - *Risk:* In the Mini Card, `card-middle-spacer` has a bottom border. Does the `card-header` still have its bottom border? If so, the card will have an ugly double border with empty space between them.
  - *Refinement:* The CSS should be `.mini-card .card-header { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }`. The spacer itself will provide the single bottom border sitting right above the footer.

## 5. Execution Steps
1. Update `index.html` with `#enlarged-card-overlay` inside the modal.
2. Update `style.css` with `.mini-card` scaling, `#library-list` grid compaction, spacer styling, overlay backdrop CSS, and hover-prevention on the enlarged card.
3. Update `UI.elements` to map the new overlay and container DOM elements.
4. Update `UI.renderLibrary()` to generate mini cards and attach the delegation click listener.
5. Implement `UI.showEnlargedCard()` and `UI.hideEnlargedCard()` in `script.js`.
6. Update `App.init()` and `App.handleInput()` to handle overlay closing via clicking the backdrop and pressing `Escape`.
7. Update `UI.toggleLibrary()` to ensure the overlay resets when the LexDex is closed.