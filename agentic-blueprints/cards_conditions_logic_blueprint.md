# Logic Implementation Blueprint: LexDex Cards & Conditions (v0.4.0)

## 1. Overview
This blueprint details the exact code modifications needed to upgrade LexDex to the "Trading Card" UI, introducing Rarities based on word length, tracking Mode 2 Conditions via `firstTryCount`, and expanding the dictionary with definitions while preserving legacy `localStorage` compatibility.

## 2. Configuration & State Updates (`script.js`)

### 2.1 Dictionary Overhaul
Update `Config.dictionary` to an array of objects. We will curate ~15 words to cover all length tiers (2 to 10+ letters).
```javascript
const Config = {
    dictionary: [
        { word: "zen", def: "A state of focus or total togetherness." },
        { word: "flow", def: "The action or fact of moving along in a steady, continuous stream." },
        { word: "rhythm", def: "A strong, regular, repeated pattern of movement or sound." },
        { word: "velocity", def: "The speed of something in a given direction." },
        { word: "equilibrium", def: "A state in which opposing forces or influences are balanced." }
        // ... more words to ensure lengths 2, 4, 6, 8, 10+
    ],
    // ... existing masteryLevels
};
```

### 2.2 Rarity & Condition Helpers (Engine)
Add helper functions to `Engine`:
```javascript
Engine = {
    // ... existing
    getWordDefinition(wordString) {
        const obj = Config.dictionary.find(item => item.word === wordString);
        return obj ? obj.def : "Definition unknown.";
    },
    getWordRarity(wordString) {
        const len = wordString.length;
        if (len <= 3) return { stars: 1, label: "Common" };
        if (len <= 5) return { stars: 2, label: "Uncommon" };
        if (len <= 7) return { stars: 3, label: "Rare" };
        if (len <= 9) return { stars: 4, label: "Epic" };
        return { stars: 5, label: "Legendary" };
    },
    getConditionLabel(score) {
        const labels = ["Poor", "Worn", "Good", "Excellent", "Near Mint", "Mint Condition"];
        return labels[Math.min(5, Math.max(0, score))] || "Unknown";
    }
}
```

### 2.3 State Expansion
Add tracking variables to `State`:
```javascript
State = {
    // ... existing
    firstTryCount: 0,
    hasFailedCurrentLevel: false,
};
```

## 3. Core Logic Refactoring (`App`)

### 3.1 Failure Tracking
In `App.triggerFailure()`, add:
```javascript
State.hasFailedCurrentLevel = true;
```

### 3.2 Resetting State per Level/Word
In `App.startNewRoom(isNewRun)`:
- Add `State.hasFailedCurrentLevel = false;` (applies to every level start).
- For `State.firstTryCount = 0;`:
  - In Mode 1: Reset on every new room.
  - In Mode 2: Reset ONLY if `isNewRun === true` OR if `State.masteryLevel === 1` (a new word is starting).

### 3.3 Mode 2 Condition Collection
In `App.handleCompletion()` for Mode 2 Success:
```javascript
if (!State.hasFailedCurrentLevel) {
    State.firstTryCount++;
}

if (State.masteryLevel === 5) {
    const existingRecord = State.library[State.word];
    const newCondition = State.firstTryCount;
    
    let shouldSave = false;
    if (!existingRecord) {
        shouldSave = true;
    } else {
        const oldCondition = existingRecord.condition || 0;
        if (newCondition > oldCondition) {
            shouldSave = true;
        } else if (newCondition === oldCondition && finalWPM > existingRecord.bestWPM) {
            shouldSave = true;
        }
    }

    if (shouldSave) {
        State.library[State.word] = { 
            datePerfected: Date.now(), 
            bestWPM: finalWPM,
            condition: newCondition 
        };
        State.saveLibrary();
    }
    // ... UI feedback & timeout
}
```

## 4. UI Updates (`index.html`, `style.css`, `script.js`)

### 4.1 In-Game HUD
Add an element to `index.html` next to the Target display: `<span id="rarity-display"></span>`.
Update `UI.renderHUD()` to populate it:
```javascript
const rarity = Engine.getWordRarity(State.word);
this.elements.rarityDisplay.textContent = `${rarity.label} ${"★".repeat(rarity.stars)}`;
```
Style it in CSS with low opacity.

### 4.2 Card UI Rendering
Overhaul `UI.renderLibrary()` to generate Trading Cards.
```javascript
// Inside loop for each word (w):
const data = State.library[w];
const rarity = Engine.getWordRarity(w);
const def = Engine.getWordDefinition(w);
const isMode2 = State.currentMode === "mastery";

let statHtml = isMode2 
    ? `<div class="card-stat">Cond: <span>${Engine.getConditionLabel(data.condition || 0)}</span></div>`
    : `<div class="card-stat">Best: <span>${data.bestWPM} WPM</span></div>`;

div.className = `library-card rarity-${rarity.stars}`;
div.innerHTML = `
    <div class="card-header">
        <div class="card-word">${w}</div>
    </div>
    <div class="card-middle">
        <div class="card-rarity">${rarity.label} <span class="stars">${"★".repeat(rarity.stars)}</span></div>
        ${statHtml}
    </div>
    <div class="card-def">${def}</div>
`;
```

### 4.3 CSS Styling for Cards
- Replace `.library-item` with `.library-card`.
- Implement flexbox layout for cards, fixed height (e.g., `height: 250px; display: flex; flex-direction: column;`).
- Set `.card-def` to `flex-grow: 1; overflow-y: auto; font-style: italic; font-size: 0.85rem; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.1);`.
- Add gradient backgrounds based on `.rarity-1` through `.rarity-5`.

## 5. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the implementation plan to ensure flawless execution.

- **Inherited Bug (Permadeath in Mode 2):**
  - *Risk:* In v0.3.0, `App.triggerFailure` indiscriminately decrements `State.hearts--` and triggers "GAME OVER" if hearts reach 0, even when `State.currentMode === "mastery"`. Since Mode 2 HUD hides hearts, players silently lose hearts and randomly get a Game Over!
  - *Refinement:* We MUST patch `App.triggerFailure` in this phase. The logic must branch: `if (State.currentMode === "endless") { State.hearts--; if (State.hearts <= 0) { ... GAME OVER ... } else { ... show error ... } } else { /* Mastery Mode */ UI.showFeedback("Failed", "error"); /* reset via timeout */ }`. This permanently fixes the inherited bug.
- **Risk (Legacy Save Compatibility):**
  - *Risk:* Legacy Mode 1 saves won't have a `condition` property. Does `renderLibrary` break?
  - *Refinement:* The ternary `isMode2` ensures Mode 1 only looks at `bestWPM`. In Mode 2, `data.condition || 0` handles undefined legacy saves perfectly.
- **Pathing Mistakes (Engine.getRandomWord):**
  - *Risk:* `Config.dictionary` is now objects. `getRandomWord()` must still return a string to keep `State.word` as a string (per the Phase 1 QA mandate).
  - *Refinement:* Ensure `Engine.getRandomWord()` is updated: `return Config.dictionary[idx].word;`. Added to execution steps.
- **Hidden Implementation Risks (CSS Gradients):**
  - *Risk:* Vague instructions for "gradient backgrounds".
  - *Refinement:* Define exact CSS mappings in `style.css`:
    - `.rarity-1`: Linear gradient (dark gray to black).
    - `.rarity-2`: Linear gradient (dark green to black).
    - `.rarity-3`: Linear gradient (dark blue to black).
    - `.rarity-4`: Linear gradient (dark purple to black).
    - `.rarity-5`: Linear gradient (gold/amber to black).
- **Risk (CSS Layout Breakage):**
  - *Risk:* Custom scrollbars on `.card-def` might look ugly on Windows.
  - *Refinement:* Add standard webkit scrollbar styling specifically for `.card-def::-webkit-scrollbar` in `style.css` to keep it minimal and dark.

## 6. Execution Steps
1. Update `Config.dictionary` with ~15 curated word objects.
2. Update `Engine` with `getRandomWord` (return string), `getWordDefinition`, `getWordRarity`, and `getConditionLabel`.
3. Add `hasFailedCurrentLevel` and `firstTryCount` to `State`, and update `startNewRoom` and `triggerFailure` to manage them.
4. **CRITICAL FIX:** Patch `App.triggerFailure` to bypass `State.hearts` and Game Over logic entirely when `State.currentMode === "mastery"`.
5. Update `handleCompletion` (Mode 2) to increment `firstTryCount` and implement the priority save logic.
6. Add `#rarity-display` to `index.html` and populate it in `UI.renderHUD()`.
7. Overhaul `UI.renderLibrary()` HTML generation and update `style.css` for the new `.library-card` layouts, gradients, and custom scrollbars.