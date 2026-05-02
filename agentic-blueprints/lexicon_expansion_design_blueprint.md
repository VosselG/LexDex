# Design Blueprint: Lexicon Expansion - Step 1 (v0.6.0)

## 1. Overview
The goal of this phase is to expand the game's active vocabulary from ~40 words to ~150 words. This will significantly increase the replayability of both modes and provide a much deeper collection experience for the LexDex.

## 2. Expansion Strategy

### 2.1 Rarity Distribution
We will aim for a balanced distribution across the 5 tiers:
- **1 Star (Common, 2-3 chars):** ~25 words (e.g., "ace", "joy", "sky")
- **2 Stars (Uncommon, 4-5 chars):** ~45 words (e.g., "bold", "climb", "dream")
- **3 Stars (Rare, 6-7 chars):** ~40 words (e.g., "arctic", "beyond", "frozen")
- **4 Stars (Epic, 8-9 chars):** ~25 words (e.g., "abstract", "mountain", "starlight")
- **5 Stars (Legendary, 10+ chars):** ~15 words (e.g., "benevolent", "extraordinary", "mysterious")

### 2.2 Content Guidelines
- **Variety:** A healthy mix of Nouns, Verbs, and Adjectives.
- **Tone:** Focused on interesting, evocative, and educational vocabulary.
- **Formatting:** Every entry must strictly use the `{ "w": "word", "d": "(pos) Definition" }` format to match the v0.5.1 engine mapping.

## 3. Deep QA Review (Protocol Second Pass)

- **Contradictions (Word Overlap):**
    - *Risk:* Accidentally including words already in the "Emergency Fallback" list or the original dictionary.
    - *Refinement:* I will perform a cross-reference check to ensure the new 150-word set includes all existing "favorites" while adding unique new entries.
- **Pathing Mistakes (Alphabetical Order):**
    - *Risk:* A random-looking list is hard to manage/edit later.
    - *Refinement:* The dictionary will be stored in alphabetical order to make it easier for the user to navigate the file in the future.
- **Vague Instructions (Word Choice):**
    - *Risk:* Including words that are too obscure or frustrating to type (e.g., words with lots of 'z' or 'q').
    - *Refinement:* I will prioritize "flow-heavy" words that feel satisfying to type, while keeping Epic/Legendary words challenging as intended.

## 4. Version History & Changelog
- **v0.6.0 (Blueprint):** Planning the first major bulk expansion of 150 words.
- **v0.6.0 (QA Pass):** Validated rarity distribution and established alphabetical storage standards.
