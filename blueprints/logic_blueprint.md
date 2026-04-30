# Logic Blueprint: Scalable Architecture for LexDex

## 1. Core Principles
*   **Separation of Concerns:** Keep the typing logic (the "Engine") separate from the visual representation (the "UI").
*   **Mode-Based Logic:** The engine toggles between "Run" state (sequential, RNG-based) and "Daily" state (static, date-based).
*   **The "Perfect" Gate:** Word collection only triggers on a 0-delta WPM hit.
*   **Event-Driven Flow:** The UI reacts to changes in the state, rather than the logic directly poking the DOM.
*   **Local-First Persistence:** All library data is stored in `localStorage` until Cloud Sync is implemented.

## 2. The Modular Structure (JavaScript)

### A. State Management (`State`)
*   **`gameMode`**: Enum (RUN, DAILY).
*   **`activeRun`**: Room number, Lives, Multiplier, and Active Perks/Buffs.
*   **`wordLibrary`**: Map/Object { word: { collected: bool, highScore: num, rarity: str } }.
*   **`points`**: Currency earned during runs to unlock rare word spawns.

### B. The Engine (`Engine`)
*   **`getWord(mode)`**: 
    *   If RUN: Use RNG and weights to spawn a word based on rarity.
    *   If DAILY: Use a Date-based seed to pick a synchronized word of the day.
*   **`checkPrecision()`**: Logic to determine if a hit was "Within Range" (Success) or "Dead On" (Perfect Collection).
*   **`applyPerk(perkID)`**: Modifies game variables (like window size) for the duration of a run.

### C. The Renderer (`UI`)
*   **`mainMenu()`**: Simple toggle between "Start Run" and "Daily Challenge."
*   **`renderWord()`**: Inverts colors for the block cursor and handles the "Perfect" visual flair.
*   **`renderRunStats()`**: Displays lives, current room, and active buffs in a minimalist HUD.

## 3. Scalability Pathways
*   **Modular Perks:** Perks are stored as a list of functions, making it easy to add 50+ unique items later.
*   **Modular Mode Injections:** Easily add new modes (like "The Hunt" or "Boss Rush") by adding a new `getWord` branch.
*   **Persistent Storage:** The `wordLibrary` is designed to be exported as JSON for future Cloud Sync.
