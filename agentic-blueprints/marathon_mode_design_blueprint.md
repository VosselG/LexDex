# LexDex: Marathon Mode - Design Blueprint

## 1. Core Concept & Identity
**Marathon Mode** is a high-octane, time-attack survival mode. Instead of relying on a finite number of hearts (Endless) or achieving specific condition ratings over 5 tiers (Trials), players race against a globally ticking countdown timer. Success buys more time; failure bleeds the clock dry.

## 2. Gameplay Mechanics
*   **The Constraint:** The player starts with an initial time limit (e.g., 60 seconds). If the timer reaches 00:00, the game immediately ends ("GAME OVER").
*   **The Objective:** Type the presented word within a randomly assigned or steadily scaling WPM target pocket (similar to Trials/Endless mechanics).
*   **The Reward (Time Extension):** Successfully hitting the WPM pocket adds time to the clock based on the word's length and the number of attempts it took to clear the word:
    *   **1st Attempt Clearance:** `(Word Length × 3)` seconds added.
    *   **2nd Attempt Clearance:** `(Word Length × 2)` seconds added.
    *   **3+ Attempts Clearance:** `(Word Length × 1)` seconds added.
*   **Failure Penalty:** Finishing a word outside the target WPM pocket does not directly subtract time, but the player is forced to retry the *same* word while the clock continues to tick down. This inherently burns time.
*   **Collection (LexDex):** Hitting a "PERFECT" (exact WPM target with consistent cadence) will collect the word, maintaining consistency with Endless mode.

## 3. Visual & UI Additions
*   **Navigation Bar:** A new `<button class="nav-btn" data-mode="marathon">Marathon</button>` added to the top-left navigation menu alongside Survival and Trials.
*   **HUD Elements:**
    *   **The Timer:** A prominent `<span id="timer-display">01:00</span>` will be added to the bottom HUD. It replaces the Hearts (`❤️❤️❤️`) display used in Survival mode.
    *   **Feedback/Floating Text:** When time is added, a visual indicator (e.g., `+25s`) should briefly animate near the timer or feedback display to reinforce the reward.
*   **Game Over Screen:** The result screen will display the total number of words cleared and the final time survived, alongside the standard "GAME OVER" state.

## 4. Technical / State Considerations
*   **Independent Timer Loop:** The timer must run independently of the typing animation loop (`requestAnimationFrame`). It requires its own interval or timestamp-based check that triggers a `Game Over` the exact moment time runs out, interrupting the player even mid-word.
*   **Attempt Tracking:** A new state variable (e.g., `State.currentWordAttempts`) will track how many times the player has tried the current word to calculate the correct time multiplier.

---

## 5. Phase 2: Quality Assurance & Review Pass
*The following issues were identified and resolved during the QA pass of this blueprint:*

1.  **Contradiction / Edge Case - Mid-word Timer Expiration:**
    *   *Risk:* The player is halfway through typing a long word and the timer hits 0. The original logic only checks success/failure *after* the word is complete.
    *   *Resolution:* The timer loop must have the authority to forcibly call `App.triggerFailure()` and transition to the `Result Screen` the moment `timeLeft <= 0`, immediately freezing input.
2.  **Assumption - Difficulty Scaling:**
    *   *Risk:* The prompt states "given a target like the one we have in the trials mode". Trials mode uses static 10-WPM pockets for levels 1-5 on the *same* word.
    *   *Resolution:* To keep the mode dynamic ("Marathon"), it will behave like Survival mode: random words with a steadily increasing WPM target (+2 to 5 WPM per room). The target *window* will shrink as rooms progress.
3.  **Vague Instruction - Initial Time:**
    *   *Risk:* An initial time is required but wasn't specified.
    *   *Resolution:* We will default to `60` seconds. This provides a tight, urgent start while allowing skilled players to quickly build a buffer.
4.  **UI Balance - Timer Formatting:**
    *   *Risk:* A purely seconds-based timer (e.g., `125s`) might look less intense than a standard clock.
    *   *Resolution:* The timer will format as `MM:SS` (e.g., `02:05`). When time drops below 10 seconds, it should visually pulse or turn red (`var(--error-color)`) to heighten tension.