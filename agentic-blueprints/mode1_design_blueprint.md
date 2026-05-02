# Design Blueprint: Mode 1 - The Roguelike Run (LexDex v0.1.0)

## 1. Overview
Mode 1, "The Roguelike Run," is the core progression system of LexDex. It transforms a standard typing test into a high-stakes collection journey where precision is the only currency. Players progress through a series of "rooms," encountering words that must be mastered at specific speeds to be "Collected" into their permanent LexDex library.

## 2. Core Mechanics

### 2.1 The Run Loop
- **Start:** Player begins a new run.
- **Rooms:** Each word represents a "Room."
- **Persistence (Run-time):** A run ends if the player loses all "Lives" (Hearts).
- **Completion:** A run continues indefinitely or until a specific "Final Boss" word (to be defined in later versions).

### 2.2 Gated Collection (The "Perfect Hit")
- **The Target:** Each word has a specific Target WPM (e.g., 65 WPM).
- **The "Perfect" Window:** A word is ONLY collected if hit with **Perfect WPM** (Dead on the target, or +/- 0.5 WPM for rounding).
- **Success vs. Collection:** 
    - **Success:** Hitting within the allowed room range (e.g., 60-70 WPM). This allows the player to advance to the next room.
    - **Collection:** Hitting the *exact* target. This adds the word to the permanent library.
    - **Failure:** Hitting outside the range or "too slow" results in a lost life.

### 2.3 Lives & Permadeath
- **Hearts:** The player starts with 3 Hearts.
- **Loss:** Failing a room (missing the WPM range or typing too slowly) costs 1 Heart.
- **Game Over:** 0 Hearts ends the run. Collected words remain in the Library, but current run progress is lost.

### 2.4 Word Library (The "LexDex")
- A persistent storage of all "Perfected" words.
- Each entry tracks:
    - Word name.
    - Date perfected.
    - Best WPM achieved.

## 3. Visuals & HUD (Roguelike Specific)

### 3.1 Room Progress
- A progress bar or room counter (e.g., "Room 14 / ??").
- Heart icons (❤️) representing remaining lives.

### 3.2 Target Feedback
- The Target WPM is prominently displayed.
- A "Perfect" indicator that pulses when the user's current pace (calculated mid-word) is on track for a perfect hit.

### 3.3 Post-Word Result
- A brief screen showing:
    - **Actual WPM.**
    - **Target WPM.**
    - **Result:** "SUCCESS," "PERFECT / COLLECTED," or "FAILURE."

## 4. Technical Constraints & Assumptions
- **Storage:** Use `localStorage` for the Library and High Scores.
- **RNG:** Word selection pulled from a predefined list (start with a basic dictionary).
- **Difficulty Scaling:** As room numbers increase, the WPM targets get higher and the success window gets narrower.

## 5. Explicit QA Review & Refinements (Protocol Second Pass)

This section stress-tests the blueprint against the phase protocol's mandatory checks to prevent friction in the implementation phase.

- **Contradictions:** 
    - *Risk:* The original doc said "Only correct characters are accepted", but Mode 1 also says failing to meet a WPM range results in a lost life. If only correct chars are accepted, how do we track a failure?
    - *Refinement:* Failure is strictly time-based. If the user stops typing, time elapses and WPM drops below the target. If WPM drops below the `Target WPM - Success Window` while typing, or if time expires, it's a failure (lose 1 heart). A wrong character press still prevents progression and turns the cursor red, implicitly hurting the WPM time.
- **Vague Instructions:** 
    - *Risk:* "Success window will be +/- 5 WPM... narrows by 0.5 WPM every 5 rooms". This requires floating-point precision which can be messy in UI.
    - *Refinement:* We will use integer ranges. Room 1 starts with a `[Target - 5, Target + 5]` window. Every 5 rooms, the window shrinks by 1 (e.g., Room 6 is `+/- 4`), bottoming out at `+/- 1` (which effectively requires near perfection).
- **Risky Assumptions:** 
    - *Risk:* Calculating "mid-word pace" based on `current_char_index / 5` is volatile in the first few characters.
    - *Refinement:* The "Perfect" indicator will only start pulsing *after* the first 3 characters are typed to avoid erratic UI flashing at the start of a word.
- **Pathing Mistakes & Flow:**
    - *Risk:* After a "Post-Word Result" screen, how does the user start the next room?
    - *Refinement:* Pressing `Enter` or `Space` on the Result Screen advances to the next room to maintain flow without needing mouse clicks.
- **Asset / Dependency Gaps:** 
    - *Risk:* Where do the words come from?
    - *Refinement:* We will hardcode a JSON array of 200+ common/challenging words inside the Javascript to avoid external API dependencies for Phase 1.
- **Hidden Implementation Risks:**
    - *Risk:* How exactly is `localStorage` structured?
    - *Refinement:* The LexDex library will be saved as a stringified JSON object: `{ "word_string": { datePerfected: timestamp, bestWPM: number } }`.
- **Density / Scope Creep:**
    - *Risk:* Designing the entire "LexDex" gallery UI might be too large for this specific Mode 1 run engine implementation.
    - *Refinement:* The UI for viewing the *full* library will be minimal for now (a simple list modal accessible from the start screen), focusing primary effort on the core Run Loop.

## 6. Version History & Changelog
- **v0.1.0 (Initial Blueprint):** Defining the core Roguelike Run structure, Perfect Hit logic, and Library persistence.
- **v0.1.1 (QA Pass):** Added explicit QA section addressing contradictions (time-based failure), vague instructions (integer scaling), risky assumptions (pace volatility), pathing (keyboard flow), and scope management.

---
*End of Design Blueprint*
