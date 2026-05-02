# Logic Implementation Blueprint: Micro Cards Layout (v0.4.4)

## 1. Overview
This blueprint outlines the exact CSS modifications required to resize the grid items into "Micro Cards" (90px max-width) and stack their footer contents vertically to fit the reduced horizontal space.

## 2. CSS Updates (`style.css`)

### 2.1 Grid Density Overhaul
Update the `#library-list` grid to accommodate the new micro sizes:
```css
#library-list { 
    flex-grow: 1; 
    display: grid; 
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); 
    gap: 1rem; /* Reduced from 1.5rem to pack tighter */
    align-content: start; 
    margin-top: 2rem;
}
```

### 2.2 Micro Card Boundaries
Modify `.mini-card` CSS class rules:
```css
.mini-card {
    max-width: 90px; /* Reduced from 140px */
    padding: 0.4rem; /* Reduced from 0.8rem */
    cursor: pointer;
}
```

### 2.3 Typography & Wrapping
Apply aggressive font scaling and break-word properties:
```css
.mini-card .card-word { 
    font-size: 0.9rem; /* Reduced from 1.1rem */
    word-break: break-word; /* Essential for 90px width */
    line-height: 1.1; 
}
```

### 2.4 Footer Stacking
Redefine the `.mini-card .card-footer` layout from horizontal flex to vertical flex:
```css
.mini-card .card-footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.55rem; /* Reduced from 0.65rem */
}

/* Ensure the stars scale correctly too */
.mini-card .card-rarity .stars {
    font-size: 0.5rem;
    margin-left: 0;
}
```

### 2.5 Header & Spacer Adjustments
Ensure the spacing inside the 126px height box stays balanced:
```css
.mini-card .card-header { 
    border-bottom: none; 
    padding-bottom: 0; 
    margin-bottom: 0.2rem; /* Reduced from 0.8rem */
}

.mini-card .card-middle-spacer {
    margin-bottom: 0.2rem; /* Reduced from 0.5rem */
}
```

## 3. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the logic blueprint against potential CSS bugs.

- **Risk (Stars Wrapping):**
  - *Risk:* "Legendary ★★★★★". At `0.55rem` font size inside a `90px` box with `0.4rem` padding (leaves `~77px` usable width), the text "Legendary" plus 5 stars might still wrap to a second line inside the footer, looking messy.
  - *Refinement:* In the HTML generation, the `.card-rarity` div has the text and a span with stars. We should update the CSS for `.mini-card .card-rarity` to explicitly be `display: flex; flex-direction: column; align-items: center;` so the text "Legendary" is safely stacked *above* its 5 stars, preventing awkward inline wrapping entirely.
- **Risk (Aspect Ratio Breaking):**
  - *Risk:* If a 12-letter word wraps to 3 lines, the `.card-header` grows. Does it break the 5/7 aspect ratio?
  - *Refinement:* No, `aspect-ratio` dictates the height of the element rigidly based on width. However, if the text grows *too* much, it will overflow the card. `0.9rem` text with `1.1` line height takes ~16px per line. Three lines is 48px. The total card is 126px. The flex spacer will shrink, absorbing the impact. This is perfectly safe.
- **Risk (HTML Modification Needed):**
  - *Risk:* The blueprint only mentions CSS. In `script.js`, `UI.renderLibrary()` generates the `.card-rarity` div with a space ` ` between the label and stars. If we stack them via CSS flex column, the space will create a weird gap or alignment issue.
  - *Refinement:* We do not need to alter `script.js`. CSS `flex-direction: column` will naturally stack the text node and the `span` node on top of each other, ignoring the whitespace. This is a pure CSS fix.

## 4. Execution Steps
1. Open `style.css`.
2. Update `#library-list` grid rules for 80px minimums and smaller gaps.
3. Update `.mini-card` to 90px max-width and 0.4rem padding.
4. Update `.mini-card .card-word` with `word-break` and smaller fonts.
5. Update `.mini-card .card-footer` and `.mini-card .card-rarity` to use `flex-direction: column` and `align-items: center`.
6. Tweak margin/padding on the header and spacer for `.mini-card`.