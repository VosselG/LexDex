# Design Blueprint: Card UI Overhaul & Dictionary Expansion (v0.4.1)

## 1. Overview
This update addresses missing legacy definitions, restructures the LexDex Trading Cards to match a realistic physical card layout and aspect ratio, and enriches the dictionary with parts of speech.

## 2. Core Mechanics & Updates

### 2.1 Dictionary Restoration & Expansion
The "Definition unknown" bug occurred because legacy `localStorage` saves contained words from the original 32-word array (like "apex"), which were omitted from the v0.4.0 15-word dictionary. 
- **Fix:** Restore all original 32 words to `Config.dictionary`.
- **Enhancement:** Update all definitions to include their part of speech (e.g., `(n.)`, `(v.)`, `(adj.)`).
  *Example:* `{ word: "apex", def: "(n.) The top or highest part of something, especially one forming a point." }`

### 2.2 Realistic Card Aspect Ratio
Playing cards (like Pokemon or Yu-Gi-Oh!) typically use a 2.5 by 3.5 inch ratio, which simplifies to an aspect ratio of **1 : 1.4** (or 5:7).
- The CSS Grid will dictate a set width for the cards (e.g., `240px`).
- We will enforce the height using CSS `aspect-ratio: 5 / 7;`, effectively making the card `336px` tall.

### 2.3 Visual Card Layout Shift
The content flow inside the `.library-card` will be reordered to match standard TCG formats:
1. **Top:** Word (Header).
2. **Middle (Expanded):** The Definition + Part of Speech. This section will now take up the majority of the card space.
3. **Bottom (Footer):** The Rarity Stars and the Stat (Condition or WPM). These will be anchored to the bottom edge of the card, acting as the "card meta-data" footer.

## 3. Deep QA Review & Refinements (Protocol Second Pass)

This section rigorously stress-tests the design blueprint against potential flow issues and logic gaps.

- **Contradictions (Scrollbars vs Aspect Ratio):**
  - *Risk:* If we force a strict `aspect-ratio` and the definition is very short, will the footer float awkwardly in the middle of the card? If the definition is very long, will it overflow the strict aspect ratio?
  - *Refinement:* The `.library-card` must use `display: flex; flex-direction: column; justify-content: space-between;`. The middle definition section `.card-def` will use `flex-grow: 1; overflow-y: auto;`, ensuring short text leaves empty space while anchoring the footer to the bottom, and long text scrolls neatly without breaking the 1:1.4 ratio.
- **Pathing Mistakes (Missing Legacy Words):**
  - *Risk:* If a user had a completely random word collected from a weird bug or earlier prototype that isn't in the 32-word list, it will still show "Definition unknown".
  - *Refinement:* Keep the `Engine.getWordDefinition` fallback logic (`return obj ? obj.def : "(?) Definition unknown.";`), but guarantee all original 32 words are hardcoded into the new dictionary.
- **Hidden Implementation Risks (Flexbox Gap):**
  - *Risk:* With the new reordering, the `card-middle` (now definition) and `card-footer` (now rarity/stats) need distinct visual separation so they don't blur together.
  - *Refinement:* The definition area must remove its top border and add a bottom border `border-bottom: 1px solid rgba(255,255,255,0.1);`, padding its bottom so the footer sits cleanly separated at the base of the card.

## 4. Version History & Changelog
- **v0.4.1 (Blueprint):** Defining Dictionary expansion, 1:1.4 Aspect Ratio, and TCG Card Layout reordering.
- **v0.4.1 (QA Pass):** Ensured flexbox layout constraints protect the strict aspect ratio, updated border styling for the new layout order, and reinforced the fallback definition logic.