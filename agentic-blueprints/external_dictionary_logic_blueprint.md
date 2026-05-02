# Logic Implementation Blueprint: External Dictionary Database (v0.5.0)

## 1. Overview
This blueprint details the technical implementation of asynchronous dictionary loading. We will move word data to an external JSON file, update `script.js` to fetch this data on startup, and handle the transition from a "Loading" state to active gameplay.

## 2. Technical Updates (`script.js`)

### 2.1 Config & Initialization
- **Config Change:** Remove the large `dictionary` array from `Config`.
- **Placeholder:** Initialize `Config.dictionary = []` as an empty array.
- **Async Init:** Refactor `App.init()` to be an `async` function.

### 2.2 The Fetch Logic (`Engine`)
Add `Engine.loadDictionary()`:
```javascript
async loadDictionary() {
    try {
        const response = await fetch('data/dictionary.json');
        if (!response.ok) throw new Error("Fetch failed");
        const data = await response.json();
        // Map "w" and "d" back to "word" and "def" for engine compatibility
        Config.dictionary = data.map(item => ({ word: item.w, def: item.d }));
    } catch (e) {
        console.warn("Dictionary load failed, using fallback.", e);
        Config.dictionary = [
            { word: "is", def: "(v.) Third person singular present of be." },
            { word: "zen", def: "(n.) A state of focus or total togetherness." }
            // Add 3-5 more essential words for fallback
        ];
    }
}
```

### 2.3 Application Flow (`App`)
Update `App.init()`:
```javascript
async init() {
    State.loadLibrary();
    
    // 1. Show Loading State in UI
    UI.showLoading(true);
    
    // 2. Fetch data
    await Engine.loadDictionary();
    
    // 3. Hide Loading State
    UI.showLoading(false);
    
    // 4. Continue with standard setup
    window.addEventListener("keydown", (e) => this.handleInput(e));
    // ... rest of init logic (nav buttons, etc.)
    this.startNewRoom(true);
}
```

## 3. UI Updates (`index.html` & `style.css`)

### 3.1 Loading Screen
- Add a simple `#loading-screen` to `index.html` that covers the typing area.
- Style it in `style.css` to be minimalist and centered.

### 3.2 UI Methods
Add `UI.showLoading(isLoading)`:
- Toggles visibility of `#loading-screen`.
- While loading, `State.isComplete` should be `true` (or a new `isLoading` flag) to block all input.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section stress-tests the implementation plan against potential bugs.

- **Contradictions (Input Blocking):**
    - *Risk:* If a user types while the "Loading" screen is up, will the game start?
    - *Refinement:* `App.init()` will NOT attach the `keydown` event listener until *after* the `await Engine.loadDictionary()` has completed. This provides a physical block on all typing logic until data is ready.
- **Pathing Mistakes (Mode Switching):**
    - *Risk:* If a user switches modes while the dictionary is loading (unlikely but possible if UI is fast), will it crash?
    - *Refinement:* The Nav Bar buttons will be hidden or disabled via `display: none` in the CSS `#header` until `UI.showLoading(false)` is called.
- **Risky Assumptions (Same-Origin Policy):**
    - *Risk:* Browsers block `fetch()` requests for local files (`file://`) for security. If the user opens `index.html` directly from their desktop without a local server, the dictionary will fail to load.
    - *Refinement:* This is a known browser limitation. The "Emergency Fallback" dictionary is critical here. I must ensure the fallback includes a healthy variety of words so the game remains fun even when the fetch is blocked by browser security.
- **Vague Instructions (JSON Mapping):**
    - *Risk:* The Design Blueprint uses `{w, d}` but the current logic uses `{word, def}`.
    - *Refinement:* The `map()` function in `Engine.loadDictionary()` explicitly normalizes the short JSON keys into the long keys used by the rest of the app, ensuring 0 breakages in the TCG rendering logic.

## 5. Execution Steps
1. Create `data/dictionary.json` with a substantial starter word set.
2. Add `#loading-screen` to `index.html`.
3. Update `style.css` for the loading view.
4. Refactor `script.js` to make `init()` async and implement the `fetch` and `map` logic.
5. Move the dictionary definition lookup and random selection to use the fetched data.
6. Verify the Emergency Fallback dictionary works by temporarily renaming the JSON file.