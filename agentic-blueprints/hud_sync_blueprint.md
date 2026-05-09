# LexDex: HUD Sync Fix Blueprint

## 1. Objective
Synchronize the "Room", "Level", and "Cleared" HUD counters so they only update and pulse when the next word actually appears, matching the behavior of the "Target WPM" display.

## 2. Investigative Findings
- **The Desync Bug:** Currently, `handleCompletion()` increments `State.room` (or `masteryLevel`/`wordsCleared`) and calls `UI.renderHUD()` immediately. This causes the counter to jump to the next number *while* the current word's success animation is still playing.
- **The Target Behavior:** The `Target WPM` display updates inside `startNewRoom()`, which is called after a 1000ms delay. This is why it feels "correct" compared to the other counters.

## 3. Implementation Logic
- **Delayed Increment/Render:** Move the HUD-related state increments and `renderHUD()` calls out of `handleCompletion()` and into `startNewRoom()`.
- **Logic Refinement:**
    - `handleCompletion()` will still mark the run as successful, but won't touch the room counter.
    - `startNewRoom()` will check if the previous word was a success and *then* increment the room/level/cleared count right before rendering the new word.

## 4. JS Modifications (`src/script.js`)

### A. Refactor `handleCompletion()`
- Remove `State.room++`, `State.masteryLevel++`, and `State.wordsCleared++`.
- Remove the `UI.renderHUD()` and `UI.triggerFlash(...)` calls for these counters.
- Store a temporary flag (e.g., `State.pendingProgression = true`) if needed, or simply rely on the existing logic in `startNewRoom`.

### B. Refactor `startNewRoom()`
- At the start of the function, check if `State.lastResult === "SUCCESS"`.
- If true, perform the increments:
    - `State.room++`
    - `State.masteryLevel++`
    - `State.wordsCleared++`
- Call `UI.renderHUD()` and `UI.triggerFlash(...)` immediately after the increment, but before the new word is displayed.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Double increments if `startNewRoom` is called manually.
- *Resolution:* Clear the success state/flag immediately after the increment to ensure it only happens once per clear.
- *Risk:* Breaking the Survival Mode heart gain (which happens on Perfect).
- *Resolution:* Keep the reward logic (Hearts gain) in `handleCompletion` as it's an immediate reward, but delay the *counter* display to keep the visual flow consistent.
- *Refinement:* I will ensure that the `wordsCleared` and `room` counters are updated *first* in `startNewRoom` before the new word generation so they appear simultaneously.
