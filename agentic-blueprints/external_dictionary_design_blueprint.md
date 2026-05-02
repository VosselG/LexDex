# Design Blueprint: External Dictionary Database (v0.5.0)

## 1. Overview
Currently, the game's dictionary is hardcoded into `script.js`. As we scale to hundreds or thousands of words, this will make the file unmanageable and slow to load. This update moves the dictionary into an external `data/dictionary.json` file and implements an asynchronous loading system at game startup.

## 2. Core Mechanics

### 2.1 JSON Data Structure
The `dictionary.json` will house an array of objects.
*Format:*
```json
[
  { "w": "apex", "d": "(n.) The top or highest part of something." },
  { "w": "zenith", "d": "(n.) The time at which something is most powerful." }
]
```
*(Optimization: Using single-letter keys "w" and "d" to reduce file size for a "huge" database.)*

### 2.2 Asynchronous Loading
- The game will initiate a `fetch()` request for the JSON file in `App.init()`.
- **Loading State:** While fetching, the game will display a "Loading Lexicon..." message. Input will be blocked.
- **Fail-safe:** If the fetch fails (e.g., file missing), the game will fall back to a minimal hardcoded "Emergency Dictionary" to remain playable.

### 2.3 Definition Routing
- `Engine.getRandomWord()` will pull from the loaded JSON array.
- `Engine.getWordDefinition()` will be updated to search the JSON array.
- All existing card rendering logic (Rarity, Stats, etc.) will remain compatible.

## 3. Visuals & HUD
- A subtle loading indicator in the center of the screen during initial data fetch.
- Once loaded, the game transitions seamlessly to the first word.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

- **Contradictions (Legacy Saves vs JSON):** 
  - *Risk:* If a user has a word in their `localStorage` that is removed from the new JSON file, will the definition break?
  - *Refinement:* Yes. We must ensure the "Huge" file is an additive expansion, or maintain the `Definition unknown` fallback UI.
- **Pathing Mistakes (Initial Word Pick):**
  - *Risk:* `App.init()` currently calls `startNewRoom(true)` immediately. If the dictionary hasn't finished fetching, `getRandomWord()` will return `undefined`, crashing the UI.
  - *Refinement:* `App.init()` must be an `async` function. It will `await` the dictionary load before calling `startNewRoom()`.
- **Hidden Implementation Risks (File Size):**
  - *Risk:* A "huge" file (e.g., 5,000+ words) could be several megabytes. Fetching this on a slow connection will hang the "Loading" screen.
  - *Refinement:* We should implement a "Progressive Loading" or simply a very lightweight JSON structure. For the MVP of this feature, we will aim for a ~500 word "Standard Lexicon" file and optimize for fast parsing.
- **Asset Gaps:**
  - *Risk:* We don't have a huge JSON file yet.
  - *Refinement:* I will generate a starter `dictionary.json` with a broad variety of words and definitions as part of Phase 3.

## 5. Version History & Changelog
- **v0.5.0 (Blueprint):** Defining Async JSON dictionary loading, loading states, and emergency fallback logic.