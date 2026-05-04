# Investigation Blueprint: The "Short Word" WPM Paradox

## 1. The Reported Issue
Players are noticing that for very short words (2 or 3 characters, like "is" or "zen"), they have to physically type **much slower** than their normal cadence to hit the target WPM. If they type at their normal speed, the game registers them as "Too Fast".

## 2. Root Cause Analysis: The Mathematical Desync
The issue stems from a mismatch between **when the timer starts** and **how many characters the player is credited for**.

In `v0.4.6`, a feature called **"WPM Fairness: 2nd Key Start"** was introduced to eliminate human reaction time from the WPM calculation. Let's look at the current logic in `App.handleInput()`:

*   **For words 1-2 characters long:** The timer starts *after* the 1st correct key is pressed.
*   **For words 3+ characters long:** The timer starts *after* the 2nd correct key is pressed.

However, when the word is finished, `App.handleCompletion()` calculates the final WPM using the **total character length of the entire word**:
`const wpm = Engine.calculateWPM(State.word.length, duration);`

### Why this breaks the math:
You are removing the *time* it takes to type the first 1 or 2 characters from the clock, but you are still crediting the player for *typing* those characters. This artificially inflates the WPM, and the shorter the word, the more extreme the inflation.

## 3. Practical Examples
Let's assume a player has a perfectly steady physical typing cadence of exactly **60 WPM** (which equates to exactly **200ms per keystroke**).

### Example A: "zen" (3 Letters) - Target 60 WPM
1.  Player sees "zen".
2.  Player types 'z' (Timer is NOT started).
3.  Player types 'e' (200ms later) -> **Timer Starts at 0ms**.
4.  Player types 'n' (200ms later) -> **Word Complete. Timer stops at 200ms**.
*   **The Math:** The game calculates WPM for a 3-character word completed in 200ms.
*   `WPM = (3 chars / 5) / (200ms / 60,000) = 180 WPM`
*   **Result:** The player typed at a physical speed of 60 WPM, but the game registered **180 WPM** ("Too Fast"). To actually register 60 WPM, the player is forced to wait a full 600ms between typing 'e' and 'n'.

### Example B: "is" (2 Letters) - Target 60 WPM
1.  Player sees "is".
2.  Player types 'i' -> **Timer Starts at 0ms**.
3.  Player types 's' (200ms later) -> **Word Complete. Timer stops at 200ms**.
*   **The Math:** The game calculates WPM for a 2-character word completed in 200ms.
*   `WPM = (2 chars / 5) / (200ms / 60,000) = 120 WPM`
*   **Result:** The player typed at 60 WPM, but the game registered **120 WPM** ("Too Fast"). The player must intentionally wait 400ms before hitting 's' to pass.

### Example C: "momentum" (8 Letters) - Target 60 WPM
*   Timer starts on 2nd key ('o'). Leaves 6 keystrokes measured.
*   Duration = `6 intervals * 200ms = 1200ms`.
*   `WPM = (8 chars / 5) / (1200ms / 60,000) = 80 WPM`.
*   **Result:** The inflation still exists for long words, but it's far less punishing (80 WPM instead of 180 WPM), which is why it feels "normal" on long words but broken on short ones.

## 4. Proposed Solution (Do Not Code Yet)
To fix this, the time measured must perfectly match the characters credited. If we trim the reaction time (the first 1 or 2 keystrokes) off the clock, we must also trim those "free" characters out of the WPM calculation.

Instead of passing `State.word.length` to `Engine.calculateWPM()`, we should pass the **effective length** that was actually timed.
*   If the timer started on key 1, the effectively timed characters = `State.word.length - 1`.
*   If the timer started on key 2, the effectively timed characters = `State.word.length - 2`.

*(Alternatively, we can revert the delayed timer start and accept that reaction time will naturally lower WPM slightly on short words, which is how standard typing tests work).*