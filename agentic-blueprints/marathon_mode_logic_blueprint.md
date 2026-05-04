# LexDex: Marathon Mode - Implementation Blueprint

## 1. HTML / CSS Updates
*   **`index.html`:**
    *   Add `<button class="nav-btn" data-mode="marathon">Marathon</button>` to `#nav-bar`.
    *   Add `<span id="timer-display" style="display: none;">01:00</span>` to `#hud`.
    *   Add `<span id="time-added-feedback" class="time-feedback"></span>` near the center feedback display or HUD.
    *   Update `#result-screen` to conditionally show "Words Cleared: X" and "Time Survived: M:SS" for Marathon mode.
*   **`style.css`:**
    *   Style `#timer-display`. Add a `.danger` class that pulses red when time `< 10s`.
    *   Style `#time-added-feedback` with an upward floating/fading CSS animation for when time is added.

## 2. State Management (`State` object)
*   **New Variables:**
    *   `marathonEndTime`: A timestamp (`Date.now() + timeRemainingMs`) used to calculate remaining time accurately.
    *   `currentWordAttempts`: Integer, defaults to `1`.
    *   `wordsCleared`: Integer, tracks total words completed in the current run.
    *   `runStartMs`: Timestamp, tracks when the run actually started for the final result screen.
    *   `marathonLoopId`: Stores the `requestAnimationFrame` ID for the global timer loop.

## 3. Engine & Timer Logic (`App` object)
*   **Timer Architecture:**
    *   Relying on `setInterval` is inaccurate. Instead, when the first key is pressed, set `State.marathonEndTime = Date.now() + 60000` (60 seconds).
    *   Create an `App.startMarathonLoop()` function running via `requestAnimationFrame`.
    *   Every frame, calculate `timeLeftMs = State.marathonEndTime - Date.now()`.
    *   Call `UI.renderTimer(timeLeftMs)`.
    *   **Failure Condition:** If `timeLeftMs <= 0`, cancel the loop, freeze input (`State.isComplete = true`), and call `App.triggerMarathonGameOver()`.
*   **Time Addition Logic:**
    *   If the user succeeds: `timeToAddMs = Word Length * Multiplier * 1000`.
    *   `State.marathonEndTime += timeToAddMs`.

## 4. Typing Resolution Logic (`App.handleCompletion`)
*   Add a branch for `State.currentMode === "marathon"`:
    *   Calculate WPM and check if it falls within the `targetWPM ± successWindow`.
    *   **If EXACT (Perfect):**
        *   Save to library (LexDex collection logic).
        *   Trigger success logic.
    *   **If SUCCESS (within window):**
        *   Determine multiplier: `Attempts === 1 ? 5 : (Attempts === 2 ? 3 : 1)`.
        *   Calculate time added and add to `marathonEndTime`.
        *   Increment `State.wordsCleared++`.
        *   Reset `State.currentWordAttempts = 1`.
        *   Trigger UI feedback (e.g., `+15s`).
        *   Increase difficulty (`Engine.scaleDifficulty()`) and fetch next word.
    *   **If FAILED (outside window):**
        *   Do NOT fetch a new word.
        *   Increment `State.currentWordAttempts++`.
        *   Trigger brief error feedback and reset typing state via `State.resetTyping()`, forcing the player to retry the word while the clock ticks.

## 5. UI Updates (`UI` object)
*   **HUD Rendering:** `UI.renderHUD()` must hide `#hearts-display` and show `#timer-display` when in Marathon mode.
*   **Timer Rendering:** `UI.renderTimer(ms)` formats `ms` into `MM:SS`. If `ms <= 10000`, add the `.danger` class.
*   **Result Screen:** `UI.showResult()` needs to conditionally inject "Words Cleared: [count]" and "Time Survived: [MM:SS]" instead of just showing the WPM.

---

## 6. Phase 4: Quality Assurance & Review Pass
*The following issues were identified and resolved during the QA pass of this implementation blueprint:*

1.  **Risk: Timer Pausing on Result Screen / Delays:**
    *   *Problem:* In Endless mode, there is a `1000ms` delay (`setTimeout`) between succeeding a word and the next word loading. If we use an absolute timestamp (`State.marathonEndTime`), the player burns 1 second of clock time just watching the success animation before they can type the next word.
    *   *Resolution:* The timer loop *must pause* during transition states. When a word is successfully completed, we will calculate the remaining time, pause the loop, wait the 1000ms for the animation, and then recalculate `State.marathonEndTime = Date.now() + remainingTime` when the next word spawns.
2.  **Assumption: Initial Timer Start:**
    *   *Problem:* When does the 60 seconds start? The timer shouldn't start ticking while the user is reading the very first word.
    *   *Resolution:* The clock remains paused at `01:00` until the user types the *first correct character* of the first word, matching the existing pace loop initialization in `App.handleInput`.
3.  **Visual Friction: Time Added Feedback:**
    *   *Problem:* Replacing the main feedback text with "+25s" might overwrite the "Success!" or "Perfect!" messaging.
    *   *Resolution:* The time added feedback will be a separate, dedicated floating element (`#time-added-feedback`) that appears above the timer, ensuring both the typing feedback and the time reward are clearly communicated simultaneously.
4.  **UI Conflict: Library / Help Modals:**
    *   *Problem:* If the user presses `[TAB]` to open the library mid-run, does the timer keep ticking?
    *   *Resolution:* Currently, `[TAB]` is disabled mid-typing, but if a player opens a menu, the clock should freeze to prevent unfair deaths. I will ensure `State.marathonEndTime` is frozen when modals are open and resumed when closed.