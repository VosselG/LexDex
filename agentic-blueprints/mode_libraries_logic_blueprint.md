# Logic Implementation Blueprint: Mode-Specific Libraries (v0.3.0)

## 1. Overview
This blueprint details the code changes required to separate `localStorage` collections per game mode and allow word collection in the 5-Level Mastery mode. We will implement data migration to preserve legacy saves and update the UI to dynamically reflect the active mode's library.

## 2. Architecture & State Management (`script.js`)

### 2.1 Library Loading & Migration
Update `State.loadLibrary()` to dynamically use `State.currentMode`:
```javascript
loadLibrary() {
    const key = `lexdex_library_${this.currentMode}`;
    
    // Migration Logic (Only run if endless to preserve v0.1/v0.2 data)
    if (this.currentMode === "endless" && !localStorage.getItem(key)) {
        const legacy = localStorage.getItem('lexdex_library');
        if (legacy) {
            localStorage.setItem(key, legacy);
            localStorage.removeItem('lexdex_library'); // Clean up old key
        }
    }

    const saved = localStorage.getItem(key);
    if (saved) {
        try {
            this.library = JSON.parse(saved);
        } catch(e) {
            this.library = {};
        }
    } else {
        this.library = {};
    }
}
```

### 2.2 Library Saving
Update `State.saveLibrary()`:
```javascript
saveLibrary() {
    const key = `lexdex_library_${this.currentMode}`;
    localStorage.setItem(key, JSON.stringify(this.library));
}
```

### 2.3 Mode Switching
In `App.setMode(modeName)`, immediately after setting `State.currentMode = modeName`, call `State.loadLibrary()` to ensure the active library swaps instantly.

## 3. Core Logic Refactoring (`Engine` & `App`)

### 3.1 Mastery Mode Collection
In `App.handleCompletion()`, within the `State.currentMode === "mastery"` success block, add collection logic specifically for Level 5:
```javascript
if (finalWPM >= range.min && finalWPM <= range.max) {
    State.lastResult = "SUCCESS";
    
    if (State.masteryLevel === 5) {
        // Collection Logic
        const existingRecord = State.library[State.word];
        if (!existingRecord || finalWPM > existingRecord.bestWPM) {
            State.library[State.word] = { datePerfected: Date.now(), bestWPM: finalWPM };
            State.saveLibrary();
        }
        UI.showFeedback(`LEVEL 5 CLEARED! ${finalWPM} WPM (Collected)`, "perfect");
        UI.updatePacePulse(true); // Trigger gold pulse
        
        State.masteryLevel = 1;
        State.timeoutId = setTimeout(() => this.startNewRoom(true), 1000);
    } else {
        State.masteryLevel++;
        UI.showFeedback(`Success! ${finalWPM} WPM`, "success");
        UI.elements.wordDisplay.classList.add("success-flash");
        State.timeoutId = setTimeout(() => this.startNewRoom(false), 1000);
    }
}
```

## 4. UI Updates (`index.html` & `script.js`)

### 4.1 HTML ID Addition
In `index.html`, modify the modal title to include an ID:
```html
<h2 id="library-title">LexDex</h2>
```

### 4.2 Dynamic Modal Title
In `UI.elements`, add `libraryTitle: document.getElementById("library-title")`.
In `UI.renderLibrary()`, update the title based on the mode:
```javascript
const modeName = State.currentMode === "endless" ? "Endless Run" : "5-Level Mastery";
this.elements.libraryTitle.textContent = `LexDex: ${modeName}`;
```

## 5. QA Review & Refinements (Protocol Second Pass)

This section stress-tests the implementation plan to ensure robust execution.

- **Risk (Data Corruption on Parse):**
  - *Risk:* If `localStorage` somehow holds the string `"undefined"` or invalid JSON, `JSON.parse` will throw an error, wiping the library variable entirely.
  - *Refinement:* Ensure `try/catch` falls back to `this.library = {}`. The blueprint covers this correctly.
- **Risk (Mastery High Score Logic):** 
  - *Risk:* `if (!existingRecord || finalWPM > existingRecord.bestWPM)` evaluates strictly. Does this handle the very first collection attempt flawlessly?
  - *Refinement:* Yes, if `existingRecord` is undefined, the OR statement short-circuits and safely adds the new object without attempting to read `undefined.bestWPM`.
- **Pathing Mistakes (Feedback UI Lock):**
  - *Risk:* In Mastery Mode Level 5, we call `UI.updatePacePulse(true)` to trigger the gold perfect pulse. Does this get correctly wiped before the next word?
  - *Refinement:* Yes, `App.startNewRoom()` inherently calls `UI.updatePacePulse(false)`, which removes the `perfect-pulse` class. This pathing is secure.
- **Vague Instructions (Modal DOM State):**
  - *Risk:* If a user opens the modal in Endless Run, closes it, switches to Mastery, and opens it again, does the old list persist for a split second?
  - *Refinement:* `UI.renderLibrary()` is called *every time* `UI.toggleLibrary()` opens the modal. It explicitly does `this.elements.libraryList.innerHTML = ""` before rebuilding, ensuring no visual ghosting.

## 6. Execution Steps
1. Update `index.html` with the `library-title` ID.
2. Update `UI.elements` in `script.js` to map the new ID.
3. Refactor `State.loadLibrary()` and `State.saveLibrary()` for dynamic keys and migration.
4. Update `App.setMode()` to trigger `State.loadLibrary()`.
5. Update `App.handleCompletion()` to support Level 5 collection in Mastery mode.
6. Update `UI.renderLibrary()` to dynamically set the `textContent` of the title.