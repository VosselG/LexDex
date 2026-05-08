# LexDex Changelog

All notable changes to this project will be documented in this file.

## [v0.9.0] - 2026-05-08
### Added
- **Run Summaries (Survival):** The Game Over screen for Survival mode now displays a detailed run summary, including the highest "Room Reached" and total "Perfects Scored" during that specific run.
- **Copy to Clipboard Sharing:** Replaced the hardcoded Twitter/X share button with a universal "Share Results" button. Clicking it instantly copies the detailed run summary (for both Marathon and Survival modes) directly to the user's clipboard for easy sharing anywhere. Includes visual confirmation ("Copied to clipboard").
- **First-Time User Onboarding:** The "How LexDex Works" help modal now automatically opens for first-time players the moment they dismiss the initial "Click to begin" overlay. This state is tracked via `localStorage`.

### Changed
- **Help Modal Redesign:** Completely overhauled the "How to Play" modal. Replaced the dense bulleted text list with a clean, spaced-out CSS Grid layout featuring Material Symbol icons to visually separate core mechanics, game modes, and card collection rules.
- **CSS Architecture:** Refactored multiple inline HTML styles introduced during recent feature additions into properly scoped selectors within `style.css`.

### Files changed
- [index.html](index.html)
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.8.10] - 2026-05-06
### Changed
- **Short Word WPM (Cadence-Based):** WPM for short words (≤3 letters) is now computed from average inter-key cadence intervals instead of word-duration/"effective length" heuristics, stabilizing 3-letter scoring and removing the high-WPM short-word cliff.
- **Live Pace Glow Consistency:** Real-time pace color feedback now uses the same cadence-based pace model for short words.

### Files changed
- [src/script.js](src/script.js)

## [v0.8.9] - 2026-05-06
### Changed
- **Legendary Glow Refinement:** Removed the default `box-shadow` and `text-shadow` glow from Legendary (5★) cards. Glowing effects are now strictly reserved for card conditions (e.g., Mint Condition aura) and high-performance WPM feedback to maintain visual hierarchy.

### Files changed
- [style.css](style.css)

## [v0.8.8] - 2026-05-05
### Added
- **Trials Condition Visuals (Material Integrity):** Implemented a purely visual system to communicate card condition (Poor to Mint) based on Trials performance.
- **Physical Geometry:** Card corners now dynamically reflect their condition:
  - Mint: Razor-sharp (0px radius) factory-cut look.
  - Near Mint/Excellent: Sharp to standard (2px - 4px radius).
  - Good: Standard (6px radius).
  - Worn/Poor: Soft, rounded corners (12px - 20px radius) representing physical wear.
- **Ink Integrity Filters:** Applied CSS filters to simulate ink quality over time:
  - Mint: High-vibrancy "Deep Ink" effect (`saturate(1.3)`).
  - Poor: Sun-faded, desaturated look (`saturate(0.5)`).
- **Surface Finish Overlays:**
  - **Scuff Texture:** Poor and Worn cards feature a subtle micro-scratch overlay.
  - **Liquid Gloss Glint:** Mint Condition cards feature a high-speed periodic "Liquid Gloss" light sweep, simulating a protective casing or pristine finish.
- **Legacy Compatibility:** Existing cards in the library default to "Good" condition visuals unless upgraded through Trials.

### Files changed
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.8.7] - 2026-05-05
### Added
- **Holographic Card Effects:** Added dynamic, mouse-reactive 3D tilt and holographic "foil" overlays to discovered cards in the library.
- **Rarity Holo Tiers:** High-rarity cards now feature intense holographic effects when tilted:
  - Rare (3★): Standard Gloss/Foil sweep.
  - Epic (4★): Secret Rare/Prismatic rainbow sheen.
  - Legendary (5★): Ghost/God Cosmic Glitter parallax effect.
- **Enlarged 3D Tilt:** The 3D tilt and holographic sheen effects have been applied to the enlarged card view for full-scale inspection.

### Changed
- **Undiscovered Cards:** Removed the background gradient from undiscovered cards, using flat solid color backgrounds to emphasize their "locked" state via grayscale styling.

### Files changed
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.8.6] - 2026-05-05
### Added
- **Portfolio Integration:** LexDex is now fully integrated into the main Vossel portfolio homepage as project `06`.
- **404 Page:** Added a dedicated, stylized `404.html` page to catch missing routes within the `/lexdex/` directory, using absolute paths for safe CSS/asset loading.
- **Hosting Headers:** Added `_headers` configuration to ensure proper cache-control across the `/src/assets/` directory.
- **Sitemap SEO:** Added a direct entry for `/lexdex/` to the root site's `sitemap.xml`.

### Fixed
- **Pathing Standardization:** Reverted the `index.html` link for LexDex to use a root-relative path (`/lexdex/`) to ensure it routes exactly like all other sub-projects in the portfolio.
- **Deployment/Submodule Issue:** Fixed a deployment failure where LexDex was being tracked as a Git submodule (`160000` mode, appearing as a right arrow on GitHub). Untracked the submodule and re-added LexDex as a standard directory so hosting providers can pull the full source code.

### Files changed
- [404.html](404.html)
- [_headers](_headers)

## [v0.8.5] - 2026-05-05
### Added
- **Enter skip HUD:** `Enter = Skip` button added to the bottom HUD and wired to a centralized skip handler (`App.skipCurrentWord()`).
- **Keyboard shortcut:** Pressing `Enter` now invokes skip behavior to match the HUD button.

### Changed
- **Mode-specific skip behavior:** Skipping a word now behaves differently per mode:
  - **Trials (`mastery`)**: shows red "Skipped" feedback, plays failure audio, then resets to **Level 1 (20–40 WPM)** and advances to the next word (no collection).
  - **Survival (`endless`)**: deducts one heart on skip, displays "Skipped" feedback, and advances without increasing next-target difficulty.
  - **Marathon (`marathon`)**: deducts time equal to **(word length × 5 seconds)** on skip, displays a `-Ns` feedback, and advances; if time ≤ 0 this triggers Marathon Game Over. Skips do not increase the next-target difficulty.
- **Perfect reward (Survival):** Collecting a word with a PERFECT now also awards +1 heart (and updates the HUD).
- **Styling:** `Enter = Skip` is styled to match the existing `TAB = LexDex` button for a consistent HUD appearance.

### Fixed
- Prevent skips in Survival and Marathon from scaling the next-word difficulty/target.
 - **Marathon result navigation:** Pressing `Enter` or `Space` on the Marathon "GAME OVER" screen now fully restarts the run (resets timer, target, and cleared counters). Implemented fix in `src/script.js` to ensure a fresh run begins on confirm.

### Files changed
- [index.html](index.html)
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.8.4] - 2026-05-05
### Changed
- **Success animation (UI):** On successful word completion the active word now scales up and stays enlarged instead of bouncing back. The animation uses an easeOutExpo-like easing (`cubic-bezier(0.19, 1, 0.22, 1)`) and runs for 2s to provide a smooth, lingering visual confirmation.

### Files changed
- [style.css](style.css)

## [v0.8.3] - 2026-05-04
### Added
- **Dictionary expansion:** Increased the external dictionary to 1000 curated words. Updated the packaged dictionary file and adjusted rarity distributions to accommodate the larger lexicon (see `src/assets/data/dictionary.js`).

## [v0.8.2] - 2026-05-04
### Changed
- **Trials (Mastery) windows:** Increased each level's WPM window to 20 WPM: Level 1: 20–40, Level 2: 40–60, Level 3: 60–80, Level 4: 80–100, Level 5: 100–120. Updated `Config.masteryLevels` in `src/script.js`.
- **Marathon success window:** Doubled base success window from ±5 to ±10 and changed decay cadence to decrease by 1 every 10 cleared words (minimum ±1). Fixed bug where decay used `room` instead of `wordsCleared`. Updated `src/script.js`.
- **Survival success window:** Increased base success window from ±7 to ±10 and updated decay to reduce by 1 every 5 rooms (minimum ±1). Updated `src/script.js`.
- **Fix:** Ensured marathon window reduction is tied to cleared words so the window now decreases as intended.

### Files changed
- [src/script.js](src/script.js)

### Notes
- Adjusts difficulty pacing and fairness across Trial, Marathon, and Survival modes. Playtest across modes recommended.

## [v0.8.1] - High WPM Short Word Fix
### Changed
- **Short Word Scaling:** Adjusted WPM calculation for short words (3 letters or fewer) to count all letters when the target WPM is 70 or higher. This prevents the speed requirement for short words from becoming physically impossible at high WPM targets.

## [v0.8.0] - Marathon Mode
### Added
- **Marathon Mode:** Added a new time-attack survival mode ("Marathon") where players race against a globally ticking countdown timer (starts at 60 seconds).
- **Time Extension Mechanics:** Successfully hitting the WPM pocket adds time to the clock based on the word's length and the number of attempts it took to clear the word (1st attempt: length × 3s, 2nd: length × 2s, 3+: length × 1s).
- **Live Timer UI:** Replaced the hearts display with a live `MM:SS` timer in the HUD during Marathon mode. The timer pulses red when under 10 seconds.
- **Time Feedback Animations:** Added floating text animations (e.g., `+25s`) near the main feedback display to visually reinforce time rewards.
- **Marathon Stats Screen:** The game over screen now displays the total "Words Cleared" and total "Time Survived" instead of just the final WPM.

### Changed
- **Difficulty Curve Adjustment:** Slowed down the WPM scaling in Survival and Marathon modes. Target WPM now climbs by +1 to +3 WPM per room (previously +2 to +5). Additionally, the initial success window is now wider at ±7 WPM (previously ±5) and shrinks down to a minimum of ±1 WPM over 30 rooms instead of 20, providing a more forgiving early game.
- **WPM Math Consistency:** Fixed a mathematical desync where removing the human reaction time (1-2 keystrokes) from the stopwatch artificially inflated the WPM. The WPM formula now uses "Effective Length", meaning you are only graded on the exact letters that were timed. This massive fix ensures you can physically type 2-3 letter words at your normal cadence without failing for being "Too Fast."
- **Pace Loop & Timer Integration:** The global timer runs independently via `requestAnimationFrame`, correctly pausing during modal overlays (LexDex/Help) and inter-word transition animations to prevent unfair time drain.
- **Navigation Layout:** Swapped the order of the Marathon and Trials buttons in the top navigation bar.
- **Social Highlights:** The Ko-fi support link is now kept at 100% opacity continuously to stand out, while the other social links dim when idle.

## [v0.7.16] - Enlarged Card Overlay Layer Fix
### Fixed
- **Scroll-Independent Enlarged Overlay:** Moved enlarged card overlay out of the scrollable library panel so it now layers over the LexDex modal itself instead of anchoring to the scrolled content area.

## [v0.7.15] - Project README
### Added
- **Comprehensive Root README:** Added a full `README.md` covering gameplay modes, controls, outcomes (`Perfect`, `Success`, `Uneven Pace`, `Stalled`), LexDex library behavior, audio system, anti-exploit rules, project structure, and local run instructions.

## [v0.7.14] - Anti-Stall Pace Integrity
### Added
- **Near-End Stall Protection:** In Survival mode, pausing too long near the end of a word now triggers a `Stalled` failure, preventing last-letter timing abuse.
- **Perfect Consistency Gate:** Exact-target finishes now require reasonable key cadence consistency to qualify as `PERFECT`.

### Changed
- **Fair Success Downgrade:** If target WPM is exact but cadence is inconsistent, the run now awards a normal success (`Uneven Pace`) instead of a perfect collect.
- **Timing Telemetry:** Added per-word key interval tracking and reset-safe cadence state for rhythm validation.
- **Adaptive Stall Threshold:** Stall detection now scales using recent real typing cadence in addition to target pace, with later trigger timing and higher idle tolerance to reduce false `Stalled` fails during steady typing.

## [v0.7.13] - Stronger Start Overlay Blur
### Changed
- **Startup Gate Visual Depth:** Increased blur and dimming on the `Click to begin` overlay to further obscure gameplay background before session start.

## [v0.7.12] - Click-To-Begin Start Gate
### Added
- **Startup Blur Gate:** After loading completes, LexDex now shows a centered `Click to begin` overlay with blurred background.
- **One-Click Session Start:** Clicking the overlay dismisses the gate and starts interactive gameplay.

### Changed
- **Audio Unlock Timing:** Start interaction now provides a clean first-click point that reliably unlocks audio context for subsequent cues.

## [v0.7.11] - LexDex Overlay Close Behavior
### Added
- **Outside-Click Close:** The LexDex library now closes when users click outside the modal panel.

### Changed
- **Blurred Gameplay Backdrop:** Opening LexDex now adds a subtle blur over the game background.
- **Visual Preservation:** Restored the existing LexDex modal look while adding the new close interaction.

## [v0.7.10] - Cryptic Undiscovered Cards
### Changed
- **Undiscovered Card Labels:** Replaced static `UNDISCOVERED` text with 7-letter cryptic strings.
- **Hover Scramble Effect:** Undiscovered cards now randomize their 7-letter text continuously while hovered.
- **CPU-Safe Behavior:** Scrambling is paused immediately when hover ends and fully stopped when LexDex closes, avoiding background loops during gameplay.

## [v0.7.9] - Utility Icon Visual Cleanup
### Changed
- **Top-Right Icon Styling:** Updated help/sound icons to render in white so they remain visible while dimmed.
- **Bare Icon Buttons:** Removed surrounding circular button chrome (borders/background/radius) so the only circle shown is the built-in help icon glyph.
- **Muted Speaker Tone:** Kept muted state distinct using a softer white icon instead of a dark/gray tone.

## [v0.7.8] - Help + Audio Controls
### Added
- **Top-Right Utility Buttons:** Added dim-on-idle control buttons for sound and help in the top-right corner.
- **How-To Modal:** Added a centered help modal with concise guidance on core gameplay, star rarity, card conditions, and the two modes.
- **Audio Toggle Control:** Added a speaker toggle button with icon state switching (`volume_up` / `volume_off`) and saved preference persistence.

### Changed
- **Input Gating for Overlays:** Keyboard typing input now pauses while the help modal is open, and `Escape` closes help first.

## [v0.7.7] - Short-Word Fairness + LexDex Counter Polish
### Changed
- **2-Letter WPM Fairness:** Updated typing timer behavior so 1-2 letter words start timing on the first correct key (instead of the second), preventing near-zero-duration WPM spikes.
- **LexDex Counter Presentation:** Moved the collection counter to align with the title row and card-grid left margin, changed format to `Collected: x/total`, and dimmed its visual prominence.
- **Undiscovered Label Orientation:** Fixed `UNDISCOVERED` text orientation so placeholder labels are readable while cards remain flipped.

## [v0.7.6] - Full LexDex Grid + Discovery Counter
### Added
- **Discovery Counter:** Added a top-left LexDex counter showing discovered cards versus total available cards for the active mode (for example, `3/165`).
- **Undiscovered Card Placeholders:** The library now renders undiscovered words as flipped, non-clickable placeholder cards labeled `UNDISCOVERED`.

### Changed
- **Mode Naming in LexDex Modal:** Updated LexDex modal mode labels to match the renamed game modes (`Survival` and `Trials`).
- **Full Alphabetical Card Grid:** LexDex now displays the full card set (not only discovered cards), sorted alphabetically, for both modes.

## [v0.7.5] - Failure Cue Retune
### Changed
- **Failure Sound Pattern:** Reworked the failure cue into two same-frequency hits with a deliberate gap (`du ... dud`) instead of a descending sweep.
- **Failure Tone Envelope:** Tightened the failure envelope for clearer, dash-like articulation.

## [v0.7.4] - Continuous Pace Color Feedback
### Changed
- **Live Pace Guidance:** Replaced the old pulse-on-perfect pace indicator with continuous color feedback on the active word.
- **Closeness Gradient:** The word now smoothly shifts from white toward gold as live WPM approaches the target WPM, providing stable real-time correction cues.
- **Pulse Cleanup:** Removed unused pulse animation styles tied to the previous perfect-pace behavior.

## [v0.7.3] - Noise-Based Typing Click
### Added
- **Noise Burst Support:** Added procedural noise-burst playback to the audio engine using buffer sources, filters, and cue envelopes.

### Changed
- **Type Cue Sound Design:** The typing click now uses a filtered noise burst (with optional tonal layer) for a more tactile/mechanical keypress feel.
- **Per-Cue Pattern Flexibility:** Cue configs can now include `noiseBursts` in addition to `tones` and `sweeps`.

## [v0.7.2] - Per-Cue Audio Envelopes
### Changed
- **Per-Sound Config Isolation:** Refactored procedural audio config so each cue (`type`, `miss`, `failure`, `success`, `perfect`) now has its own independent tuning block.
- **Independent Controls Per Cue:** Each cue now supports separate `envelope`, `gain`, `cooldownMs`, and `waveform` settings.
- **Pattern-Level Tuning:** Cue structures now support editable tone/sweep pattern arrays per sound, making each effect easier to shape without touching engine logic.

## [v0.7.1] - Typing Click Audio
### Added
- **Per-Keystroke Typing FX:** Added a native procedural "click" cue that plays whenever typing input advances by one character.

### Changed
- **Audio Cue Expansion:** Extended the procedural audio module with a dedicated `playType()` path and independent tuning/cooldown settings for high-frequency keypress feedback.
- **Input Hook Integration:** Wired typing click playback into `handleInput` with a guard that only triggers on actual character advancement (avoids noise from non-character key events).

## [v0.7.0] - Procedural Audio + Source Refactor
### Added
- **Native Procedural Audio System:** Added a Web Audio based sound engine that generates built-in cues for `Miss`, `Failure`, `Success`, and `Perfect` outcomes without any external sound files.
- **Dedicated Audio Module:** Added `src/audio.js` to isolate sound configuration and playback logic from gameplay logic.

### Changed
- **Source Structure Upgrade:** Created a new `src/` runtime folder and moved:
  - `script.js` -> `src/script.js`
  - `data/` -> `src/data/`
- **Runtime Script Wiring:** Updated `index.html` script loading order to:
  - `src/data/dictionary.js`
  - `src/audio.js`
  - `src/script.js`
- **Gameplay Audio Integration:** Wired sound hooks directly into key gameplay branches:
  - wrong key input (`Miss`)
  - non-perfect success
  - perfect completion / collection
  - failures (`Too Slow`, `Too Fast`, and game-over path)

### Docs
- **Roadmap Status Split:** Reorganized `docs/features_to_add.md` into explicit `Finished` and `To Do` sections so completed work and remaining scope are clearly separated.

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
