# LexDex Changelog

All notable changes to this project will be documented in this file.

## [v0.6.1] - Dynamic Rarity HUD Coloring
### Added
- **Reactive Rarity Display:** The rarity text and star ratings in the game HUD now dynamically change color to match the word's rarity tier (e.g., Legendary appears Gold, Epic appears Purple).
- **Glow Effects:** High-tier rarities (Epic and Legendary) now feature a subtle glowing text-shadow in the HUD to highlight their importance during a run.
- **Enhanced Legibility:** Optimized the "Common" rarity color to ensure it remains clearly visible against the black background at all opacity levels.

## [v0.6.0] - Massive Lexicon Expansion (Step 1)
### Added
- **Major Lexicon Expansion:** Increased the game's active vocabulary from ~40 words to 150 high-quality, hand-curated entries.
- **Rarity Diversity:** Balanced the distribution of words across all 5 rarity tiers, including 15+ "Legendary" (10+ characters) boss challenges to collect.
- **Alphabetical Database:** Overhauled the `data/dictionary.js` structure to be strictly alphabetized, making the external database significantly easier to manage and browse.
### Changed
- **Unified Formatting:** Standardized every definition to include part-of-speech tags and concise, Flavorful descriptions.

## [v0.5.1] - Script Injection Database (Bulletproof)
### Added
- **Script Injection Architecture:** Transitioned from the `fetch()` API to a standard script-include system for the external dictionary. This bypasses 100% of browser security (CORS) and MIME-type restrictions, making the external word database compatible with both local file loading and any server environment.
- **Loading Splash Screen:** Implemented an 800ms "Loading Lexicon..." splash screen during initialization to provide a smooth, professional game-entry experience.
### Fixed
- **Local Database Loading:** Resolved a common browser security block that prevented the game from reading local JSON files when opened directly from the desktop.

## [v0.5.0] - External Dictionary Database
### Added
- **Asynchronous Data Loading:** The game dictionary has been moved to an external `data/dictionary.json` file. The game now fetches this database on startup, allowing for a much larger and more expandable word list.
- **Loading State:** Introduced a minimalist "Loading Lexicon..." screen that displays while the dictionary is being fetched and parsed.
- **Emergency Fallback:** Implemented a robust fallback system. If the external JSON fails to load (e.g., due to browser security restrictions on local files), the game automatically switches to a built-in emergency lexicon to ensure uninterrupted gameplay.
### Changed
- **Async Engine:** Overhauled the game initialization and engine picks to be fully asynchronous, preventing "undefined" word crashes during data retrieval.

## [v0.4.6] - WPM Fairness: 2nd Key Start
### Added
- **Fairness Logic (Burst WPM):** To resolve volatility in 2-3 letter words, the game timer now starts on the **second** correct character typed instead of the first. This eliminates human reaction time from the WPM calculation, ensuring that short words are graded on typing speed rather than hand-eye coordination delay.

## [v0.4.5] - Centered Micro Cards
### Changed
- **Minimalist Grid View:** Stripped all stats, headers, and explicit rarity stars from the "Micro Cards" displayed in the LexDex grid. 
- **Centered Typography:** To utilize the new negative space, the collected words on the micro cards are now perfectly centered both vertically and horizontally, relying purely on the card's background gradient color to signify rarity at a glance.
- **Enlarged View Preservation:** The explicit stats (Best WPM / Condition) and exact rarity star ratings are now exclusively reserved for the Enlarged View overlay when you click a card to examine it.
### Fixed
- **CSS Centering Bug:** Applied missing flexbox alignments (`justify-content: center`, `align-items: center`) to `.mini-card` to ensure the words actually sit in the absolute center of the micro cards.
- **Escape Key Shortcut:** Ensured pressing the `Escape` key successfully closes the LexDex window (in addition to `Tab`) and updated the UI instruction text to explicitly say "Press ESC or TAB to close".

## [v0.4.4] - Micro Cards Layout
### Changed
- **Ultra-Compact Grid:** The LexDex library cards have been reduced by half again, dropping to a maximum width of 90px to create an ultra-dense grid.
- **Vertical Footer Stacking:** To fit the 90px width constraints, the Rarity Stars and Condition/WPM stats on the Micro Cards are now stacked vertically and centered. 
- **Aggressive Wrapping:** Implemented strict CSS `word-break` and font-scaling rules for the Micro Cards to ensure even the longest 14-letter dictionary words wrap beautifully without breaking the 5/7 aspect ratio.

## [v0.4.3] - Mini Cards & Enlarged LexDex
### Added
- **Enlarged Card Overlay:** Clicking on a Mini Card in the LexDex now opens a focused, full-sized view of the Trading Card in the center of the screen, revealing its complete dictionary definition and part of speech.
### Changed
- **Mini Cards Grid:** The LexDex library has been optimized. Collected words now display as densely packed "Mini Cards" (roughly half their original size). These Mini Cards preserve their rarity gradients and statistics but hide the lengthy definitions to keep the grid clean and easy to navigate.

## [v0.4.2] - Mode 1 Adjustments
### Removed
- **Time-Out Failure:** Removed the real-time pace checker from Mode 1. Players are no longer failed mid-word for typing too slowly; success or failure is now strictly evaluated upon completing the word.

## [v0.4.1] - TCG Layout & Dictionary Expansion
### Added
- **Parts of Speech:** Upgraded the internal dictionary definitions to include their part of speech (e.g., `(v.)`, `(n.)`, `(adj.)`) for a more authentic educational feel.
- **Legacy Compatibility:** Restored all original 32 prototype words to the active dictionary to ensure that words collected on older versions will properly load their definitions instead of displaying an error.
### Changed
- **Realistic Card Dimensions:** Enforced a strict `1 : 1.4` aspect ratio on the Trading Cards in the LexDex to perfectly mimic the dimensions of physical Trading Card Games (like Pokémon or Yu-Gi-Oh!).
- **Card Content Reordering:** Reordered the visual hierarchy of the Trading Cards. The Definition now takes up the large middle section of the card, while the Rarity Stars and Collection Stats have been moved to the bottom border to act as authentic "card footer meta-data".

## [v0.4.0] - Trading Cards, Rarities & Conditions
### Added
- **Trading Card UI:** Completely overhauled the LexDex Library. Words are now displayed as rich, CSS-styled playing cards instead of simple text blocks, complete with dynamic layout formatting for long texts.
- **Dictionary Definitions:** Upgraded the internal game dictionary from a simple array of strings to an array of objects containing flavorful, dictionary-style definitions. These definitions are displayed prominently on the bottom half of the new Trading Cards.
- **Rarity System (Global):** Every word now has an inherent rarity rating based on its character length (e.g., 2-3 letters = 1 Star Common, 10+ letters = 5 Star Legendary). The rarity is subtly displayed in the typing HUD and dictates the gradient background color of the collected card.
- **Card Conditions (Mode 2):** Mode 2 (Mastery) now grades your collections based on "Condition". 
  - The game tracks how many of the 5 levels were beaten on the *first try* without failing.
  - Conditions range from "Poor" (0 first tries) to "Mint Condition" (5/5 first tries).
  - Replaying a word and achieving a better condition will permanently upgrade the card in your library.
### Fixed
- **Mode 2 Permadeath Bug:** Patched an inherited issue where failing levels in Mode 2 would silently drain your global hearts and cause random Game Overs despite the HUD hiding the heart counter. Mode 2 is now strictly practice-oriented and will never trigger a Game Over.

## [v0.3.0] - Mode-Specific Libraries & Mastery Collection
### Added
- **Mode-Specific Storage:** Separated the LexDex collection logic so each game mode maintains its own isolated `localStorage` save file.
- **Context-Aware UI:** Pressing `TAB` to view the Library now dynamically loads the words and the title corresponding to the currently active mode.
- **Mastery Collection:** Implemented word collection for the 5-Level Mastery mode. Clearing Level 5 of a word now triggers a "Collected" event and saves the WPM high score for that mode.
### Changed
- **Legacy Migration:** Added a one-time migration script to ensure words collected in Endless Run during versions v0.1 and v0.2 are safely transferred to the new mode-isolated storage key without data loss.

## [v0.2.0] - Multi-Mode Architecture & 5-Level Mastery
### Added
- **Multi-Mode Support:** Implemented a new structural strategy pattern to support isolated game modes. Added a top header with the LexDex logo and a navigation bar to instantly switch between modes.
- **"5-Level Mastery" Mode:** Restored the original prototype's core gameplay loop as a dedicated mode. 
  - Features 5 static difficulty levels per word (ranging from 20 to 110 WPM).
  - Progresses to the next level on the same word upon success.
  - Removes the "Hearts" and Permadeath mechanics for pure practice.
  - Disables the real-time "Time Out" speedometer to match original behavior.
- **State "Kill Switch":** Added robust background timeout clearing when switching modes to prevent game state corruption.

## [v0.1.2] - UX Update: Seamless Success Flow
### Changed
- **Seamless Flow Reversion:** Removed the blocking result screen for "SUCCESS" and "PERFECT" states to restore the fast-paced nature of the game. 
- **Auto-Advance:** After successfully typing a word or getting a Perfect hit, the game now briefly pauses input for 1 second (displaying the WPM and an inline success/perfect animation) before automatically spawning the next word. The blocking screen is now exclusively used for "GAME OVER".
- **Dynamic Feedback Styling:** The inline feedback text now dynamically styles itself (White for Success, Gold for Perfect, Red for Errors) to ensure clarity without needing a full-screen interruption.

## [v0.1.1] - UX Hotfix: Failure Flow
### Changed
- **Failure UX Reversion:** Removed the blocking "FAILED" screen on non-fatal failures. When failing a word (but still having hearts remaining), the word now simply shakes red, shows a temporary error message ("Too Slow", "Time Out"), and instantly resets the input to let the player try again seamlessly. The full blocking screen is now reserved exclusively for "GAME OVER", "SUCCESS", and "PERFECT".

## [v0.1.0] - Mode 1: The Roguelike Run Implementation
### Added
- **Room Progression Engine:** Transitioned from a static 5-level system to an infinite room progression with dynamically scaling difficulty (targets increase by 2-5 WPM per room).
- **Permadeath & Hearts System:** Players start with 3 hearts. Failing a room deducts a heart. 0 hearts triggers a "Game Over" and resets the run.
- **Time-Out Failure:** Real-time mathematical check during typing that immediately fails the player if their current pace makes it impossible to reach the target WPM.
- **Gated Collection ("Perfect Hit"):** Hitting the exact target WPM (+/- 0.5 rounded) achieves a "Perfect" state.
- **LexDex Library:** Perfected words are saved permanently using browser `localStorage`.
- **Library UI Modal:** Pressing `TAB` before typing starts opens a modal displaying all collected words in a styled gallery.
- **Refined UI/UX:** 
  - Result screens for Success, Perfect, Failed, and Game Over states.
  - HUD updated to a clean "pill" design tracking Room, Hearts, and Target constraints.
  - Added real-time "Perfect Pulse" visual indicator when typing exactly on pace.

### Changed
- Refactored `script.js` architecture to properly handle state separation between individual runs and persistent library storage.
- Replaced floating-point WPM ranges with strict integer success windows that shrink as room numbers increase.

### Removed
- Removed the old 5-level static configuration per word.
