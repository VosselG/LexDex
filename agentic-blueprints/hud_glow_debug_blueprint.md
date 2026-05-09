# LexDex: HUD Glow Debug & Logic Refactor

## 1. Objective
Fix the HUD "juice" logic so that Room/Level and Target glows trigger precisely when their values change during gameplay, and are suppressed when initially loading a game mode.

## 2. Investigative Findings
- **The "Glow on Load" Bug:** `startNewRoom(true)` is called when switching modes. It scrapes the current DOM text (which belongs to the *previous* mode), calls `UI.renderHUD()`, and then compares. Since they are different, it triggers a glow immediately.
- **The "No Glow on Change" Bug:** `handleCompletion()` increments `State.room` or `State.masteryLevel` and *immediately* calls `UI.renderHUD()`. Then, `startNewRoom(false)` is called 1000ms later. Because the DOM was already updated in `handleCompletion`, `startNewRoom` sees no difference between the "old" and "new" text.

## 3. Debug Strategy
- **Decouple from DOM:** Stop using `textContent` scraping for change detection. It is fragile and prone to the race conditions identified above.
- **Explicit Triggers:** 
    - Move `UI.triggerFlash(UI.elements.target, "pulse-glow")` directly into the `Engine.scaleDifficulty()` logic or immediately after it is called in `startNewRoom`.
    - Create an explicit `UI.triggerRoomGlow()` function or similar that is called when `State.room` or `State.masteryLevel` increments.
- **Suppress on Init:** Add a check to ensure no glows fire if `isNewRun` is `true`.

## 4. Implementation Path
1.  **Refactor `startNewRoom`**: Remove the `oldRoomText` and `oldTargetText` scraping logic.
2.  **Update `handleCompletion`**:
    - When `State.room++` occurs, call `UI.triggerFlash(UI.elements.room, "pulse-glow")`.
    - When `State.masteryLevel++` occurs, call `UI.triggerFlash(UI.elements.room, "pulse-glow")`.
    - When `State.wordsCleared++` (Marathon) occurs, call `UI.triggerFlash(UI.elements.room, "pulse-glow")`.
3.  **Update `startNewRoom` Scaling**:
    - Inside the `else` block (non-new run), call `UI.triggerFlash(UI.elements.target, "pulse-glow")` only if the WPM actually changed.

## 5. QA Pass Notes (Internal Review)
- *Risk:* Calling `triggerFlash` before `renderHUD` might animate old text.
- *Resolution:* `triggerFlash` handles the animation, but the text is updated by `renderHUD`. I will ensure `renderHUD()` is called *immediately* after the state change and *before* or *simultaneously* with the flash trigger.
- *Risk:* Duplicate pulses if `scaleDifficulty` and `room++` both fire.
- *Resolution:* This is actually desirable; it makes the entire top HUD feel like it's "leveling up."
- *Refinement:* Ensure the `pulse-target` class is completely replaced by `pulse-glow` for visual consistency.
