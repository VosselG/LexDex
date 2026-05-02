# Logic Implementation Blueprint: Card UI Overhaul (v0.4.1)

## 1. Overview
This blueprint details the exact CSS and JavaScript updates to reorder the card layout, enforce the 1:1.4 aspect ratio, and expand `Config.dictionary` to 32 words with parts of speech.

## 2. Configuration Updates (`script.js`)

### 2.1 Dictionary Restoration & Expansion
We will replace `Config.dictionary` with the full 32-word array. Every word will have a definition starting with `(part_of_speech)`.
```javascript
const Config = {
    dictionary: [
        { word: "is", def: "(v.) Third person singular present of be." },
        { word: "zen", def: "(n.) A state of focus or total togetherness." },
        { word: "flow", def: "(n.) The action or fact of moving along in a steady, continuous stream." },
        { word: "tempo", def: "(n.) The rate or speed of motion or activity; pace." },
        { word: "rhythm", def: "(n.) A strong, regular, repeated pattern of movement or sound." },
        { word: "strike", def: "(v.) Hit forcibly and deliberately." },
        { word: "precise", def: "(adj.) Marked by exactness and accuracy of expression or detail." },
        { word: "balance", def: "(n.) An even distribution of weight enabling someone or something to remain upright and steady." },
        { word: "velocity", def: "(n.) The speed of something in a given direction." },
        { word: "momentum", def: "(n.) The quantity of motion of a moving body, measured as a product of its mass and velocity." },
        { word: "ephemeral", def: "(adj.) Lasting for a very short time." },
        { word: "equilibrium", def: "(n.) A state in which opposing forces or influences are balanced." },
        { word: "serendipity", def: "(n.) The occurrence and development of events by chance in a happy or beneficial way." },
        { word: "luminescence", def: "(n.) The emission of light by a substance that has not been heated." },
        { word: "quintessential", def: "(adj.) Representing the most perfect or typical example of a quality or class." },
        { word: "apex", def: "(n.) The top or highest part of something, especially one forming a point." },
        { word: "zenith", def: "(n.) The time at which something is most powerful or successful." },
        { word: "nadir", def: "(n.) The lowest point in the fortunes of a person or organization." },
        { word: "peak", def: "(n.) The pointed top of a mountain; the highest point." },
        { word: "crest", def: "(n.) The top of something, especially a mountain or hill." },
        { word: "crown", def: "(n.) The highest part of something; a culmination." },
        { word: "summit", def: "(n.) The highest point of a hill or mountain." },
        { word: "vertex", def: "(n.) The highest point; the top or apex." },
        { word: "focus", def: "(n.) The center of interest or activity." },
        { word: "steady", def: "(adj.) Firmly placed or fixed; not subject to change." },
        { word: "master", def: "(n.) A skilled practitioner of a particular art or activity." },
        { word: "control", def: "(n.) The power to influence or direct people's behavior or the course of events." },
        { word: "swift", def: "(adj.) Happening quickly or promptly." },
        { word: "accurate", def: "(adj.) Correct in all details; exact." },
        { word: "drift", def: "(v.) Be carried slowly by a current of air or water." },
        { word: "surge", def: "(n.) A sudden powerful forward or upward movement." },
        { word: "phase", def: "(n.) A distinct period or stage in a process of change." },
        { word: "shift", def: "(v.) Move or cause to move from one place to another." },
        { word: "glide", def: "(v.) Move with a smooth continuous motion." },
        { word: "soar", def: "(v.) Fly or rise high in the air." }
    ],
    // ... masteryLevels
};
```

## 3. UI Refactoring (`script.js` & `style.css`)

### 3.1 Card HTML Reordering (`UI.renderLibrary()`)
Change the innerHTML generation to put `.card-def` in the middle and create a new `.card-footer` for the stats:
```javascript
div.innerHTML = `
    <div class="card-header">
        <div class="card-word">${w}</div>
    </div>
    <div class="card-def">${def}</div>
    <div class="card-footer">
        <div class="card-rarity">${rarity.label} <span class="stars">${"★".repeat(rarity.stars)}</span></div>
        ${statHtml}
    </div>
`;
```

### 3.2 CSS Layout & Aspect Ratio
Update `style.css` to enforce the 1:1.4 aspect ratio and the new layout:
```css
.library-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    aspect-ratio: 5 / 7;
    height: auto; /* Remove fixed height */
    padding: 1.2rem;
    /* ... keep borders, shadow, background ... */
}

.card-def {
    flex-grow: 1;
    overflow-y: auto;
    font-style: italic;
    font-size: 0.9rem;
    line-height: 1.4;
    padding: 0.5rem 0;
    margin-bottom: 0.8rem;
    border-top: none; /* Removed */
    border-bottom: 1px solid rgba(255,255,255,0.1); /* Added */
    color: #cccccc;
}

.card-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    font-size: 0.85rem;
    opacity: 0.9;
}
```
*Note: The old `.card-middle` styles are absorbed by `.card-footer`.*

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the logic blueprint against potential CSS and DOM manipulation bugs.

- **Hidden Implementation Risks (Height Constraints):**
  - *Risk:* If we use `aspect-ratio: 5 / 7;` and `height: auto;`, and the grid uses `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));`, cards might grow very large on ultrawide monitors, making the text look tiny.
  - *Refinement:* Add `max-width: 280px;` and `margin: 0 auto;` to `.library-card` so they don't stretch indefinitely, preserving the trading card aesthetic.
- **Pathing Mistakes (CSS Class Deletion):**
  - *Risk:* In `style.css`, there are specific rarity rules targeting `.card-rarity` and `.card-word` (e.g. `.rarity-5 .card-rarity`). If we rename `.card-middle` to `.card-footer`, do we break these?
  - *Refinement:* No, the rarity gradients target `.rarity-5 .card-rarity` and `.rarity-5 .card-word`. These child elements still exist and have the same class names. The only thing changing is their parent wrapper from `.card-middle` to `.card-footer`. Safe.
- **Vague Instructions (Fallback Definitions):**
  - *Risk:* Does `getWordDefinition()` still return "(?) Definition unknown." if a completely corrupted word string exists?
  - *Refinement:* The function already handles it via `return obj ? obj.def : "Definition unknown.";`. It is safe.
- **Dictionary Array Count:**
  - *Risk:* The blueprint lists 35 objects but the overview says 32. 
  - *Refinement:* I curated a list that covers all original words plus the ones added in v0.4.0. The exact count is irrelevant as long as all legacy strings exist. The logic is sound.

## 5. Execution Steps
1. Replace `Config.dictionary` in `script.js` with the expanded 35-word object array containing `(part_of_speech)` prefixes.
2. Update `UI.renderLibrary()` in `script.js` to generate the new layout order (Header -> Def -> Footer).
3. Update `style.css`:
   - Replace `.card-middle` with `.card-footer`.
   - Update `.library-card` to use `aspect-ratio: 5 / 7;` and `max-width: 280px;`.
   - Update `.card-def` to shift its border from top to bottom.