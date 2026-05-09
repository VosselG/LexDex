# LexDex: Trials HUD Reset & Glow Fix Blueprint

## 1. Objective
Synchronize the Trials HUD reset (Level 5 -> Level 1) so it only happens when the next word appears, and ensure it correctly triggers a progression glow.

## 2. Investigative Findings
- **Instant Reset:** `handleCompletion` currently sets `State.masteryLevel = 1` immediately after clearing Level 5. Because `UI.renderHUD()` is called at the end of `handleCompletion`, the HUD resets while the user is still looking at the current word.
- **Glow Suppression:** `startNewRoom(true)` (used for Level 5 resets) explicitly skips difficulty scaling and HUD glows to avoid "false" flashes during tab switching. This prevents the intentional "reset glow" when finishing a word.

## 3. Debug Strategy
- **Delay State Change:** Move `State.masteryLevel = 1` out of `handleCompletion` and into `startNewRoom`.
- **Conditional Reset Glow:** In `startNewRoom`, if `isNewRun` is true, check if `State.lastResult === "SUCCESS"`. If so, it means we are resetting because of a win, so we SHOULD trigger the glows.
- **Unified Sync:** Ensure all Trials level increments (1->2, 2->3, etc.) and word resets (5->1) follow the same "update with the next word" logic.

## 4. Implementation Path
1.  **Refactor `handleCompletion`**:
    - Remove `State.masteryLevel = 1`.
    - (Optional) Suppress the final `UI.renderHUD()` call if only room/level changed, but keep it if hearts changed.
2.  **Refactor `startNewRoom`**:
    - If `mode === "mastery"` and `isNewRun` is true:
        - If `State.lastResult === "SUCCESS"`:
            - Set `State.masteryLevel = 1`.
            - Trigger `pulse-glow` on Room and Target displays.
    - If `mode === "mastery"` and `isNewRun` is false:
        - Handle standard increments (1->2, etc.) as already implemented.

## 5. QA Pass Notes (Internal Review)
- *Risk:* If a user clicks the "Trials" tab while a success animation is playing, the logic might get confused.
- *Resolution:* `setMode` already clears all pending timeouts, so it's safe.
- *Risk:* The target WPM display in Trials mode uses `Config.masteryLevels`.
- *Resolution:* `UI.renderHUD()` will correctly fetch the Level 1 range (20-40) after `State.masteryLevel` is reset to 1.
- *Refinement:* I will ensure the `saveTrialsState()` call happens *after* the reset/increment in `startNewRoom` to keep the persistent storage in sync.
