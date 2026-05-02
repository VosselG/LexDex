# Design Blueprint: WPM Fairness - 2nd Key Start (v0.4.6)

## 1. Overview
WPM calculation for short words (2-3 characters) is currently volatile because the human reaction time (the delay between seeing the word and pressing the first key) accounts for a massive percentage of the total time. This update shifts the timer's start point to the **second** character typed, effectively measuring "typing speed" rather than "reaction + typing speed."

## 2. Core Mechanics

### 2.1 Delayed Timer Start
- Currently: `startTime` is set on the first valid key press.
- **New Logic:** 
    - The first valid key press registers the character but does **not** set `startTime`.
    - The **second** valid key press sets `startTime = Date.now()`.
    - WPM calculation remains `(Chars / 5) / Minutes`, but the time measured is only the interval between the 1st and last character.

### 2.2 Calculation Adjustment
Since we are skipping the time spent on the first character, we must adjust the "Characters" count used in the final calculation to be `(Total Chars - 1)` to maintain mathematical accuracy, or simply accept the slightly higher WPM as a "fairness buffer."
- *User Decision:* To keep it simple and "feel" better, we will keep the character count as `State.word.length` but calculate it against the shortened time. This acts as a natural buffer for short words.

## 3. Technical Implementation
- Modify `App.handleInput(e)`:
    - Change the condition for setting `State.startTime`.
    - Use `State.userInput.length === 1` as the trigger to set the timer (meaning 1 char is already there, and the 2nd is arriving).

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section stress-tests the fairness logic against edge cases.

- **Contradictions (1-Letter Words):**
    - *Risk:* If a word is only 1 letter long (unlikely in current dictionary but possible), the 2nd key start will never trigger, and `startTime` will remain `null`.
    - *Refinement:* Add a guard clause. If `State.word.length === 1`, start the timer on the first key as a fallback.
- **Pathing Mistakes (Pace Loop):**
    - *Risk:* The real-time speedometer (`startPaceLoop`) depends on `startTime`. If `startTime` is null during the first character, will the loop crash or behave weirdly?
    - *Refinement:* The loop already has a guard `if (!State.startTime) return;`. It will simply wait until the 2nd character is typed before starting the "Perfect Pulse" visual feedback, which is actually more stable.
- **Vague Instructions (WPM Formula):**
    - *Risk:* `Engine.calculateWPM(State.word.length, duration)`. If `duration` is now the time between char 1 and char N, is it technically WPM?
    - *Refinement:* It is technically "Burst WPM." For a 2-letter word, we are now measuring the speed of 1 keystroke. This is much fairer for the player as it eliminates the 200ms-500ms reaction delay.

## 5. Version History & Changelog
- **v0.4.6 (Blueprint):** Defining "2nd Key Start" logic to fix WPM volatility in short words.
- **v0.4.6 (QA Pass):** Added 1-letter word fallback and verified pace loop stability.