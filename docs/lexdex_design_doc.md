# LexDex Design Document

## 0. Nomenclature & Identity
*   **The Name:** "LexDex" is a portmanteau of **Lexicon** and **Index** (or Pokedex).
    *   **Lex (Lexicon):** Represents the "word" or "vocabulary" aspect of the game. It signifies that the game's world is built entirely from language.
    *   **Dex (Index):** Represents the "collection" and "cataloging" aspect. It implies a high-stakes journey to identify, encounter, and perfectly master every word to complete a personal master index.
*   **The Vision:** To transform the mechanical act of typing into a high-stakes, roguelike collection journey.

## 1. Visual Aesthetics (The "Look")
*   **Color Palette:**
    *   **Background:** Absolute Black (`#000000`) for zero distractions and total focus.
    *   **Target Word:** Muted Grey (`#444444`) to provide a clear but non-distracting guide.
    *   **Typed Characters (Correct):** Pure White (`#FFFFFF`).
    *   **Typed Characters (Incorrect):** Sharp Red (`#FF0000`).
    *   **Cursor:** A solid white block (non-blinking) that highlights the current character. The character inside the block is displayed in black (`#000000`).
*   **Typography:**
    *   A clean, modern Monospace font (e.g., *JetBrains Mono* or *Roboto Mono*) to ensure each character occupies the same space, making the rhythm feel more mechanical and predictable.
*   **Layout:**
    *   The target word is perfectly centered vertically and horizontally.
    *   **Subtle HUD (Heads-Up Display):** A low-opacity indicator at the bottom: `Level 1/5 | Target: 20-30 WPM`. This stays dim to avoid clutter, only brightening briefly when a level is cleared or failed.

## 2. Interaction Model (The "Feel")
*   **The "Spark":** No "Start" button or menu. The session begins as soon as the first character is typed.
*   **Typing Logic:**
    *   **Accuracy First:** Only correct characters are accepted.
    *   **Penalty:** If you type an incorrect character, the **cursor turns red** and the **word shakes**. The character is not typed, and the cursor does not advance. You must type the correct character to continue.
*   **Completion:** The WPM is calculated the moment the last character of the word is correctly typed.
*   **Success/Failure Feedback:**
    *   **Success (Within range):** The word briefly flashes gold, then resets for the next level.
    *   **Failure (Outside range):** The word shakes slightly (a subtle "haptic" visual), and a small indicator shows "Too Fast" or "Too Slow" alongside your actual WPM, then resets the current level.

## 3. Functional Logic (The "Flow")
*   **WPM Calculation:** WPM = `(Characters / 5) / (Time in Minutes)`. We will measure the exact time between the *first keydown* and the *final correct keydown*.
*   **The 5-Level System:**
    *   Each word has 5 target "speed pockets" with a 10 WPM window. For example:
        *   Level 1: 20–30 WPM
        *   Level 2: 40–50 WPM
        *   Level 3: 60–70 WPM
        *   Level 4: 80–90 WPM
        *   Level 5: 100–110 WPM
    *   *Note: These tight 10-WPM windows turn the tool into a rhythm/tempo trainer.*
*   **Progression:** Once Level 5 is cleared, the current word fades out, and a new word fades in at Level 1.

## 4. Technical Stack
*   **HTML:** A single `index.html` with a minimal container.
*   **CSS:** Pure CSS for the layout and smooth transitions.
*   **JS:** Pure JavaScript handling the state (current word, level, timer, and calculation logic).
