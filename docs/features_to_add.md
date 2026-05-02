# Features Roadmap: LexDex (The Dual-Mode Update)

The game is built around two distinct ways to play: the primary **Roguelike Run** and the secondary **Daily Challenge**.

## Mode 1: The Roguelike Run (Main Progression)
*   **The Run:** A room-by-room journey with permadeath.
*   **Gated Collection:** Words are ONLY "Collected" into the permanent library if hit with a **Perfect WPM** (Dead on the target).
*   **Perks & Upgrades:** Modular buffs discovered during the run (e.g., "Second Chance," "Window Expansion").
*   **Word Library:** A persistent showcase of all "Perfected" words, each tracking its own "Earned High Score."

## Mode 2: Daily Word Challenge (Global Event)
*   **Synchronized Play:** Every player globally gets the same word and same WPM targets for 24 hours.
*   **Daily Leaderboard:** Compete for the most "Perfect" hit or the closest accuracy on that specific day.
*   **Rarity Boost:** Daily words have a higher chance of being Rare, Epic, or Legendary.

## Implementation Tiers

### Tier 1: Quick Wins (Easiest)
*   **Perfect Hit Detection:** Logic to detect exact target WPM.
*   **Native Sound Generation:** Procedural audio for Perfect/Success/Fail.
*   **Basic HUD:** Displaying current target and "Perfect" status.

### Tier 2: Systems & Progression (Medium)
*   **The Run Engine:** Room progression, Lives/Permadeath, and RNG word spawning.
*   **Daily Challenge Logic:** Date-based seed to ensure everyone gets the same word.
*   **Library & Persistence:** `localStorage` for the Collected Library and Word High Scores.
*   **Spicy Difficulty:** Easy (10 WPM), Hard (5 WPM), Extreme (2 WPM), Impossible (Perfect Only).

### Tier 3: Advanced Infrastructure (Hardest)
*   **Global Leaderboards:** Backend for the Daily Challenge and Roguelike depth rankings.
*   **Cloud Sync:** Accounts to keep your "Perfected Library" across devices.

## Lexicon Infrastructure Roadmap (Current Focus)

### Step 1: Immediate Bulk Expansion
*   **Goal:** Hand-curate ~150 high-quality, interesting words.
*   **Distribution:** Ensure a balanced mix of all rarities (1-Star through 5-Star).
*   **Quality:** Every entry must include its part of speech and a concise definition.

### Step 2: External "Paster" Script
*   **Goal:** Create a standalone helper script.
*   **Utility:** This tool will allow the user to easily format and bulk-insert new words into `data/dictionary.js` without needing to manually edit JS syntax.

### Step 3: Public API Integration
*   **Goal:** Research and implement a live dictionary API connection.
*   **Impact:** Moves the game from a fixed list to a potentially infinite vocabulary by fetching definitions for any word in real-time.
