# Design Blueprint: Seamless Flow Reversion (v0.1.2)

## 1. Overview
The user found the blocking "SUCCESS" screen too jarring, disrupting the fast-paced flow of the original prototype. This update removes the blocking result screens for successful word completions and restores the original "flash and auto-advance" mechanic, adapted to support Mode 1's "Perfect" collection system.

## 2. Core Mechanics

### 2.1 Seamless Success
- **Trigger:** Completing a word within the `[Target - Window, Target + Window]` range (but not exact).
- **Visuals:** The word flashes (using the existing `success-flash` animation). The feedback text displays `Success! [X] WPM`.
- **Flow:** The game pauses input for 1 second, then automatically advances to the next room (difficulty scales, new word appears).

### 2.2 Seamless Perfect
- **Trigger:** Completing a word exactly on the Target WPM (rounded).
- **Visuals:** The word pulses with the gold `perfect-pulse` animation. The feedback text displays `PERFECT! [X] WPM (Collected)` in gold text.
- **Flow:** The word is added to the Library. The game pauses input for 1 second, then automatically advances to the next room.

### 2.3 Game Over (Unchanged)
- **Trigger:** Reaching 0 hearts.
- **Visuals:** This is the *only* state that will still use the full-screen blocking overlay ("GAME OVER"), as it requires a deliberate action (Enter/Space) to restart the entire run from Room 1.

## 3. UI & Asset Updates
- The `result-screen` DOM element will only be triggered by the `GAME OVER` state.
- The `feedback-display` will be utilized again for Success and Perfect messages, remaining non-intrusive.
- The 1-second `setTimeout` delay from the original version will be reintroduced for successful completions to allow the player to read their WPM before the next word instantly spawns.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against the phase protocol's mandatory checks to prevent flow state bugs during implementation.

- **Contradictions & Logic Gaps (The Library Tab):**
  - *Risk:* In v0.1.1, the Library can only be opened if `userInput.length === 0`. If we have a 1-second delay before the next room starts, what happens if the user presses `Tab` during that delay?
  - *Refinement:* Opening the library must be explicitly blocked during the `isComplete = true` transition phase. The game is in a "resolved" state, and opening a modal before the next room initializes will cause UI desync when the `setTimeout` fires.
- **Pathing Mistakes (Visual Inheritance):** 
  - *Risk:* After a "Success" or "Perfect", the word display gets CSS animation classes (`success-flash` or `perfect-pulse`). When the next room starts after 1 second, does the new word inherit these classes?
  - *Refinement:* The blueprint must explicitly mandate that `App.startNewRoom()` removes all success/perfect CSS classes from the `word-display` element and clears the `feedback-display` text, ensuring a clean slate for the next word.
- **Vague Instructions (Input Blocking):**
  - *Risk:* "The game pauses input for 1 second." How?
  - *Refinement:* The existing `State.isComplete = true` flag already ignores typing in `App.handleInput`. We simply maintain `State.isComplete = true` during the 1-second delay, and reset it to `false` inside `startNewRoom()`. No new flags are needed.
- **Risky Assumptions (Game Over state):**
  - *Risk:* If we remove `State.isResultScreen` for Success/Perfect, does it break Game Over?
  - *Refinement:* Game Over must explicitly re-enable the blocking screen (`result-screen`) and intercept the `Enter`/`Space` keys. We will retain `State.isResultScreen` *only* for the Game Over condition to handle this exact routing.
- **Missing Assets / Styling Details:**
  - *Risk:* The feedback text needs to visually distinguish between Success and Perfect without the giant screen.
  - *Refinement:* Add a dynamic CSS class to the feedback element. Success feedback will be standard text color; Perfect feedback will have a gold `color: var(--success-color)` and subtle text shadow to match the collected library theme.

## 5. Version History & Changelog
- **v0.1.2 (Blueprint):** Defining the removal of blocking success screens and the implementation of the auto-advance delay.
- **v0.1.2 (QA Pass):** Added deep QA addressing state locking during transitions, CSS animation cleanup, and explicit feedback styling distinctions.