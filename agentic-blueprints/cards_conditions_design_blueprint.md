# Design Blueprint: LexDex Cards & Conditions (v0.4.0)

## 1. Overview
This update transforms LexDex collections from simple text lists into a rich, visual "Trading Card" experience. Words now have inherent Rarities (based on length), and words collected in Mode 2 (Mastery) now have Conditions (based on first-try performance). The LexDex UI will be overhauled to resemble a digital binder of playing cards.

## 2. Core Mechanics

### 2.1 Rarity & Stars (Global)
Every word has a static rarity based on its character length:
- **1 Star (Common):** 2-3 letters
- **2 Stars (Uncommon):** 4-5 letters
- **3 Stars (Rare):** 6-7 letters
- **4 Stars (Epic):** 8-9 letters
- **5 Stars (Legendary):** 10+ letters
*Visuals:* Represented subtly on the card UI with a star count (★) and a muted rarity text label.

### 2.2 Mode 2 Condition System
In Mode 2, you play 5 levels per word. The "Condition" of the collected card is determined by how many of those 5 levels were beaten on the *first try* (without failing/retrying).
- **Tracking:** The engine will track `firstTryCount` (0-5) during a Mode 2 run. Failing a level flags that level as "retried".
- **Collection Trigger:** The word is still added to the LexDex upon clearing Level 5.
- **Condition Tiers:**
  - 0/5 First Tries: **Poor**
  - 1/5 First Tries: **Worn**
  - 2/5 First Tries: **Good**
  - 3/5 First Tries: **Excellent**
  - 4/5 First Tries: **Near Mint**
  - 5/5 First Tries: **Mint Condition**

### 2.3 Dictionary Expansion
To support the new "Playing Card" UI, the static dictionary string array must be upgraded to an array of objects containing definitions.
*Format:* `{ word: "rhythm", def: "A strong, regular, repeated pattern of movement or sound." }`

## 3. UI & Asset Updates

### 3.1 The Card UI (LexDex Modal)
The LexDex grid will be updated to display CSS-styled playing cards.
- **Top:** The Word (capitalized, bold).
- **Middle-Left:** Rarity Label + Stars.
- **Middle-Right:** Card Condition (Mode 2 only) or Best WPM (Mode 1).
- **Bottom:** The word's definition in a subtle, italicized font.
- *Styling:* Subtle borders, gradients based on rarity/condition, and a clean card layout.

### 3.2 In-Game HUD Subtlety
While typing, the rarity of the current word should be visible but very subtle (e.g., a faint 3-star icon near the target display) so the player knows what "tier" of card they are trying to catch.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against the phase protocol's mandatory checks to prevent data corruption and layout breakage during implementation.

- **Contradictions (Legacy Save Data vs. New Dictionary):**
  - *Risk:* In v0.3.0, the `localStorage` saves the word string as the key (e.g., `"rhythm"`). If we change `Config.dictionary` from an array of strings to an array of objects `{word, def}`, `State.word` becomes an object. If the engine tries to look up `State.library[State.word]` using an object as a key, it will return `undefined` or create a `[object Object]` key, corrupting the save file.
  - *Refinement:* `State.word` must remain a STRING. The engine will randomly select an object from the dictionary, set `State.word = obj.word`, and we will create a helper function `Engine.getWordDefinition(wordString)` to look up the definition when rendering the card. This preserves 100% backward compatibility with existing v0.3.0 `localStorage` saves.
- **Pathing Mistakes (First-Try Tracking State Leak):**
  - *Risk:* Mode 2 condition tracking relies on knowing if a level was beaten on the first try. If a user fails level 1, then succeeds on retry, then starts level 2, the "failed" state might carry over to level 2 if not explicitly reset.
  - *Refinement:* We need two new state variables: `State.firstTryCount = 0` (resets to 0 only on Room 1 / New Word) and `State.hasFailedCurrentLevel = false` (resets to `false` at the start of *every* level). If they succeed and `!State.hasFailedCurrentLevel`, increment `firstTryCount`.
- **Vague Instructions (Condition Upgrades vs. WPM Upgrades):**
  - *Risk:* In Mode 2, the current logic saves if `finalWPM > existingRecord.bestWPM`. If we add Conditions, which takes priority? If a user gets "Mint Condition" but lower WPM, does it overwrite a "Poor Condition" with higher WPM?
  - *Refinement:* Condition is the supreme metric for Mode 2 cards. The save logic must be: `if (!existing || newCondition > existing.condition) { save() } else if (newCondition === existing.condition && finalWPM > existing.bestWPM) { save() }`.
- **Hidden Implementation Risks (CSS Card Layout):**
  - *Risk:* A definition can be 10 words or 30 words. If the LexDex uses CSS Grid with a set height, long definitions will overflow the card boundaries and look broken.
  - *Refinement:* The `.library-item` (Card) CSS must be updated to `display: flex; flex-direction: column;`. The definition text area must have `flex-grow: 1; overflow-y: auto;` with custom minimal scrollbars so long text is safely contained within the uniform card height.
- **Missing Assets/Dependencies:**
  - *Risk:* We don't have definitions. Generating them dynamically is not possible for the standalone HTML file without an API.
  - *Refinement:* We will curate a new, slightly smaller dictionary of ~15-20 words for v0.4.0 that are hardcoded with exact, flavorful dictionary definitions, ensuring all length tiers (2 to 10+ letters) are represented.

## 5. Version History & Changelog
- **v0.4.0 (Blueprint):** Defining Rarity mechanics, Mode 2 Condition tracking, Dictionary definitions, and the Playing Card UI overhaul.
- **v0.4.0 (QA Pass):** Added deep QA addressing dictionary object vs string key corruption, strict boolean state resets for condition tracking, save priority logic (Condition > WPM), and CSS overflow protection for card definitions.