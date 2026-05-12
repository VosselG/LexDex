# LexDex Changelog

All notable changes to this project will be documented in this file.

## [v0.9.26] - 2026-05-12
### Added
- **Practice Mode:** Added a 5th game mode called "Practice".
- **Interactive Targets:** In Practice mode, users can manually adjust their target WPM and success window by clicking and dragging vertically on the HUD values. The cursor seamlessly locks and hides during adjustment for a smooth scrolling experience.
- **Practice State Persistence:** Custom WPM and window targets in Practice mode are now automatically saved to local storage and restored across sessions.
- **Quick Reset:** Double-clicking the interactive target values in Practice mode instantly resets them to their defaults (20 WPM, +/- 5).
- **Practice Counter:** The HUD in Practice mode now dynamically tracks and displays "Cleared: X" instead of static text. This counter automatically resets to 0 whenever a new run is started or whenever the custom targets are adjusted.

### Changed
- **Immediate Miss Penalty:** Updated the core typing mechanic so that typing an incorrect letter instantly triggers a failure (acting as a "Miss" and immediately resetting the word), matching the punishment for falling outside the WPM window.

### Fixed
- **Practice Mode Skip:** Fixed an issue where the Spacebar "Skip" function did not properly generate a new word in Practice mode. It now properly triggers a failure, resets the current progress (including the "Cleared" counter), and generates a new word.

## [v0.9.25] - 2026-05-10
### Fixed
- **LexDex Access on Game Over:** Fixed a bug where pressing the `TAB` key was incorrectly blocked during Marathon and Survival Game Over screens.
- **Marathon Time Decay:** Fixed a logic error where Marathon time rewards decayed based on total run duration instead of remaining banked time. Rewards now properly "rubber-band" based on the time left on the clock (100% at <= 60s banked, decaying to 10% at 10 minutes banked).

### Changed
- **Navigation Reordering:** Swapped the "Survival" and "Trials" tabs. Modes are now logically grouped by mechanic: Level-based (Daily, Trials) on the left, and Continuous (Survival, Marathon) on the right. Arrow-key navigation respects this new flow.
- **Top-Left Header:** The top-left UI (LexDex logo and navigation tabs) no longer dims to 0.3 opacity during idle/gameplay, staying fully visible at all times.
- **Late-Game Dynamic WPM Ramp (Marathon & Survival):** Replaced static and room-based success windows with a late-game dynamic ramp (the previous dynamic ramp was deemed too lenient early on). The target window remains a strict +/- 10 WPM for the majority of the run to preserve the rhythm challenge, but now acts as an "enrage valve" at extreme speeds—widening by +2 WPM for every 20 WPM increment past 120 WPM.
- **Marathon Mode Balancing:** Reduced the time reward multipliers for clearing words in Marathon mode to tighten pacing. 1st attempt now rewards 2x time (down from 3x), 2nd attempt rewards 1x (down from 2x), and 3rd+ attempt rewards 0.5x (down from 1x).

## [v0.9.24] - 2026-05-09
### Added
- **Non-Repeating Daily Words:** Overhauled the Daily Word generator to use a seeded shuffle algorithm. Words now cycle through the entire dictionary without repeating until every word has been featured once.
- **Removed 2-letter words:** Removed 2 letter words and replaced them with a variety of other rarities (3-10+ letters).
- **Daily Practice Mode:** Implemented logic to allow unlimited practice of the Daily Word once the initial challenge is complete. 
  - Subsequent clears are flagged as "(Practice)" and do not update card conditions or best WPM.

### Changed
- **Help Modal Finalization:** Polished the paginated onboarding experience with a reactive example card and fixed header navigation.
- **Condition Logic Refinement:** Explicitly restricted Daily card upgrades to the *first attempt of the day* to maintain the high-stakes nature of the challenge.

## [v0.9.23] - 2026-05-09
### Changed
- **Help Modal Redesign:** Converted the static, scrolling "How LexDex Works" modal into a clean, paginated onboarding experience to eliminate vertical scrolling.
  - Implemented a two-column layout with instructional text on the left and a permanently visible, interactive example card on the right.
  - The example card dynamically reacts to the current page (e.g., cycling through star rarities and condition states) to visually reinforce learning.
  - Locked modal dimensions strictly in CSS to prevent any UI jumping during navigation.

## [v0.9.22] - 2026-05-09
### Added
- **Daily Challenge Mode:** Introduced a new game mode ("Daily") featuring a globally shared, seeded "Word of the Day".
  - Operates on a 5-level mastery progression similar to Trials mode.
  - The skip functionality is disabled in Daily mode, enforcing the challenge constraints.
  - Successfully clearing Level 5 collects the card into a dedicated `lexdex_library_daily` collection.
- **Seeded Word Generator:** Implemented `getDailyWord` which uses a stable hash of the local date to ensure a consistent word selection for the day across all sessions.
- **Arrow Key Navigation:** Users can now seamlessly switch between game modes (Daily, Survival, Trials, Marathon) using the Left/Right arrow keys while idle.

### Changed
- **Mode Deep-Links & Persistence:** Normalized the new "daily" mode for deep linking and persistent state management, ensuring a smooth flow across page refreshes.
- **Dynamic Default Mode:** `index.html` now intelligently defaults to the Daily mode. If the player has already completed their daily word, it automatically defaults back to Survival mode.

## [v0.9.21] - 2026-05-09
### Changed
- **Unified Sorting Engine:** Refactored the library sorting logic to handle discovery status dynamically based on the active sort mode:
  - **Global Mix:** Alphabetical and Rarity modes now mix discovered and undiscovered cards together, providing a global view of collection progress.
  - **Segmented Priority:** Most Recent and Condition modes maintain the "Discovered First" rule, keeping your achievements at the top of the list.
- **Deterministic Sort Fallbacks:** Enhanced sorting stability with multi-tier fallbacks (e.g., Condition ➔ Rarity ➔ Alphabetical) to ensure a consistent UI.
- **Interaction Stability:** Reverted the background and scaling changes for the sorting buttons while keeping the options list fully opaque for optimal legibility.

## [v0.9.20] - 2026-05-09
### Changed
- **Sort UI Structural Refinement:** Restructured the sorting row DOM to make the order toggle a sibling of the custom dropdown. This stabilizes the layout and ensures the options list width perfectly matches the dropdown trigger.
- **Precision Alignment:** Applied `stretch` alignment to the sorting row, forcing the dropdown and toggle button to maintain identical heights for a cleaner "control strip" look.
- **Aesthetic Restoration:** Restored sharp tactical borders and semi-transparent backgrounds to the sorting components, solidifying their "Tech-Noir" visual identity.

## [v0.9.19] - 2026-05-09
### Added
- **Library Sort Order Toggle:** Added a tactile button to the right of the sorting dropdown to toggle between Ascending and Descending orders.
- **Custom Direction Definitions:** Implemented specific "Ascending" definitions for each sort mode:
  - **Alphabetical:** A -> Z (Asc) / Z -> A (Desc)
  - **Most Recent:** Newest -> Oldest (Asc) / Oldest -> Newest (Desc)
  - **Rarity:** Least Rare -> Most Rare (Asc) / Most Rare -> Least Rare (Desc)
  - **Condition:** Poor -> Mint (Asc) / Mint -> Poor (Desc)
- **Visual Feedback:** The toggle button features a directional arrow and follows the "Tech-Noir" monochromatic styling with square edges.

## [v0.9.18] - 2026-05-09
### Added
- **Custom Tactical Dropdown:** Replaced the native HTML select with a fully custom, div-based dropdown component. This allows for:
  - **Perfectly Square Edges:** 0px border-radius on all components, including the popup list.
  - **Monochromatic Styling:** A "dark-on-dark" stealth theme that strictly avoids gold accents in the sorting menu.
  - **Custom Interaction Logic:** Options now darken on hover and lighten when selected, with a smooth backdrop-blur on the container.
- **Improved UX:** Integrated "click-outside" and `ESC` key logic for closing the custom dropdown, ensuring it behaves like a native application component.

## [v0.9.17] - 2026-05-09
### Added
- **Tactical Sort UI:** Refined the Library Sorting dropdown into a high-fidelity component. It now features a custom `lexdex-select-wrapper` with a sharp tech-gray border, monospace typography, and a signature gold glow on hover/focus to match the game's aesthetic.
- **Custom Chevron:** Integrated a Material Symbol arrow into the sorting control for consistent cross-browser styling.

## [v0.9.16] - 2026-05-09
### Added
- **Dedicated Game Over Audio Cue:** Added a distinct procedural `gameOver` sound so end-of-run states have their own sonic identity.

### Changed
- **Game Over Audio Routing:** True `GAME OVER` states now trigger `playGameOver` instead of reusing the generic failure cue:
  - Survival when hearts hit 0 (including skip-to-zero).
  - Marathon when timer reaches 0.

##[v0.9.15] - 2026-05-09
### Added
- **Help Modal Example Card:** Added a 3rd column to the Help Modal featuring a fully interactive, 3D-tilting Example Card (Uncommon, Good condition) to visually demonstrate LexDex features.

### Changed
- **Help Modal Layout:** Expanded the Help Modal width and transitioned to a 3-column grid layout to accommodate the new example card. Maintains a responsive single-column stack on smaller screens.
- **LexDex Header Scroll Physics:** Upgraded the LexDex header shrink/expand animation on scroll. The header now elegantly collapses its padding and font sizes using a luxurious 0.4s `cubic-bezier` curve while maintaining a balanced visual "forehead" spacing.

### Removed
- **LexDex Header Legend:** Removed the redundant rarity/condition text legend from the top of the LexDex library. This information is now fully covered in the Help Modal, resulting in a much cleaner, minimalist library header.

## [v0.9.14] - 2026-05-09
### Changed
- **Mode-Aware Share Links:** Survival and Marathon share text now copies a deep link that includes the source mode (`?mode=survival` or `?mode=marathon`).
- **Mode Deep-Link Boot:** On load, LexDex now reads the `mode` query parameter and starts directly in that mode (supports aliases like `survival` and `trials`).
- **Public URL Mode Names:** Canonical URL mode names now match UI labels (`survival`, `trials`, `marathon`) while legacy internal aliases (`endless`, `mastery`) still resolve.
- **Help Modal Scope Rollback:** Removed the temporary "Card Spectrum" help panel addition and restored the prior 3-panel help layout.

## [v0.9.13] - 2026-05-09
### Changed
- **LexDex Collapsed Header Behavior:**
  - Reworked the scrolled legend hover behavior so the expanded legend appears as an overlay panel and no longer pushes the card grid.
  - Adjusted sticky-header geometry so the collapsed strip anchors to the modal top edge and expands downward on hover.

- **Legend Clarity:**
  - Added explicit arrow separators between all condition tiers in the expanded condition legend.
  - Normalized legend glyph text to stable symbols/arrows to avoid encoding artifacts.

- **Unified Card Footer Stat:**
  - Enlarged card footer now shows `Cond` for all modes (Survival, Marathon, Trials), using the existing visual-condition mapping.

## [v0.9.12] - 2026-05-09
### Added
- **Lerped 3D Tilt System (Smooth / No Snapping):**
  - Implemented a dt-based lerp (`requestAnimationFrame`) tilt engine so card tilt feels smooth and light even with fast cursor motion.
  - Enlarged card tilt is now driven by CSS variables (composed transform) instead of direct transform writes, preventing snapping and modal-transform conflicts.
  - Mini-cards now use the same lerp approach via a single global RAF loop (performance-safe).

- **Effect Synchronization (Shine/Foil/Glitter):**
  - Removed independent CSS easing on `background-position` for holo/legendary effect layers so all shine effects follow the exact lerped `--mouse-x/--mouse-y` motion.

- **Draggable Enlarged Card (Lerped Position + Physical Rotation):**
  - Added pointer-dragging for enlarged cards with lerped translation and a constrained drag area (40% viewport box).
  - Added combined pointer-position tilt + velocity/inertia tilt while dragging.
  - Drag pivot/transform-origin is based on the user’s grab point.

### Fixed
- **ESC enlarged-card close reliability:** ESC now correctly detects the enlarged overlay open state using the `.active` class (not inline `display`).

## [v0.9.11] - 2026-05-08
### Added
- **High-Fidelity HUD 'Pop' Animations:** Overhauled the visual feedback system for HUD particles and feedback text.
  - **Symmetrical Scaling:** Feedback text (Success/Perfect/Miss) and floating particles (+1/-1) now perform a snappy, elastic "pop" animation using an ease-in then ease-out scaling curve.
  - **Spring Overshoot:** Implemented a `cubic-bezier` overshoot effect, causing elements to briefly scale up to `1.2x` before settling, providing a more premium tactile feel.
  - **Animation Refresh Logic:** Refactored `UI.showFeedback` to ensure the pop animation restarts reliably every time a new message is displayed.

## [v0.9.10] - 2026-05-08
### Added
- **Smooth Modal Transitions:** Implemented high-fidelity entry and exit animations for all "pop-up" UI elements (Help, LexDex, and Enlarged Card).
  - **Symmetrical Ease-In-Out:** Modals now gracefully scale up from `0.9` to `1.0` while fading in, and reverse the effect when closed.
  - **Refined Physics:** Utilized a custom cubic-bezier curve to give the pop-ups a subtle, energetic overshoot feel.
  - **State-Based UI:** Refactored the modal engine to use `opacity` and `visibility` instead of `display: none`, ensuring transitions are never cut short.

## [v0.9.9] - 2026-05-08
### Fixed
- **Trials Reset Synchronization:** Fully synchronized the word-completion reset in Trials mode (Level 5 -> Level 1).
  - The level and target WPM now only reset when the next word appears, preventing premature HUD updates.
  - Completion-triggered resets now correctly fire the `pulse-glow` animation on both the Level counter and Target display.
  - Fixed a logic error where `State.masteryLevel` failed to reset to 1 after completion.

## [v0.9.8] - 2026-05-08
### Fixed
- **HUD-Word Synchronization:** Refactored progression logic to ensure HUD counters (Room, Level, Cleared) only update and pulse when the next word appears.
  - Delayed state increments and visual glows from the "completion" phase to the "new word" phase.
  - This ensures a unified visual state where the counter and the word change simultaneously, preventing early "spoiler" pulses while the success animation is still playing.
  - **Trials Target Glow:** Fixed a missing trigger that prevented the Target WPM display from glowing when mastery levels incremented in Trials mode.

## [v0.9.7] - 2026-05-08
### Fixed
- **Animation Reliability (Double-Buffering):** Implemented a robust 'Double-Buffer' reset for all HUD visual effects.
  - The `triggerFlash` engine now utilizes a nested `requestAnimationFrame` delay, forcing the browser to definitively register an animation's removal before a new one starts.
  - This resolves the issue where HUD glows (Room, Level, Target) would only fire once and then stop working until a page refresh.

### Files changed
- [src/script.js](src/script.js)

## [v0.9.6] - 2026-05-08
### Fixed
- **HUD Glow Timing:** Refactored visual feedback triggers to move them out of the fragile DOM-scraping engine and into explicit state hooks.
  - HUD elements (Room, Level, Cleared, Target) now glow exactly at the moment their values increment during gameplay.
  - Suppressed HUD glows during initial game mode loading to prevent "false" flashes on startup.

### Files changed
- [src/script.js](src/script.js)

## [v0.9.5] - 2026-05-08
### Added
- **Progression Glows:** The "Room/Level" and "Target WPM" displays now perform a vibrant, high-energy pulse animation whenever their values change, making progression feel more rewarding.
- **Enhanced Visual Feedback:** Updated the HUD flash system for maximum impact:
  - **Color-Shifting Flashes:** HUD elements now undergo a full color shift during events. Red events (damage/skips) turn text and icons bright red with a matching aura. Gold events (heals/collections) use a brilliant white-on-gold glow.
  - **Centered Particles:** Refined the physics of the floating "+1/-1" indicators. They are now perfectly horizontally centered over their respective HUD elements regardless of text length or display width.

### Changed
- **Animation Refactoring:** Migrated horizontal centering logic for particles into the CSS engine to eliminate positioning jitter and improve performance.

### Files changed
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.9.4] - 2026-05-08
### Added
- **UI Juice & Visual Feedback:** Implemented a reactive feedback system to make gameplay feel more dynamic:
  - **Floating Particles:** Spawning "+1/-1" text indicators that float and fade above relevant HUD elements (Hearts, Skips, LexDex Button) during key events.
  - **Element Flashes:** HUD buttons and displays now flash Gold (for positive events like collections/heals) or Red (for negative events like skip usage/damage).
  - **Target Pulse:** The WPM Target display now briefly pulses and brightens whenever the difficulty scales up between rooms.
- **UI Utility Engine:** Added centralized `triggerFlash` and `showParticle` methods to the UI renderer for consistent, reusable visual feedback across all game modes.

### Files changed
- [style.css](style.css)
- [src/script.js](src/script.js)

## [v0.9.0] - 2026-05-08
### Added
- **Run Summaries (Survival):** The Game Over screen for Survival mode now displays a detailed run summary, including the highest "Room Reached" and total "Perfects Scored" during that specific run.
- **Copy to Clipboard Sharing:** Replaced the hardcoded Twitter/X share button with a universal "Share Results" button. Clicking it instantly copies the detailed run summary (for both Marathon and Survival modes) directly to the user's clipboard for easy sharing anywhere. Includes visual confirmation ("Copied to clipboard").
- **First-Time User Onboarding:** The "How LexDex Works" help modal now automatically opens for first-time players the moment they dismiss the initial "Click to begin" overlay. This state is tracked via `localStorage`.
- **Trials Skip System:** Implemented a limited skip system for Trials mode to add resource management:
  - Players have a maximum of 5 skips.
  - Skipping a word costs 1 skip.
  - Completing a word (Level 5) grants +1 skip.
  - Skips regenerate automatically (+1 skip every 5 minutes).
  - Offline regeneration is supported; skips regenerate even while the game is closed.
- **Trials State Persistence:** The current word and progression level in Trials mode are now saved to `localStorage`. Refreshing the page or switching tabs will no longer generate a new random word.
- **Space Skip HUD:** Updated the primary skip shortcut from `Enter` to `Space`. The bottom HUD button and title tooltips now reflect this change.

### Changed
- **Help Modal Redesign:** Completely overhauled the "How to Play" modal. Replaced the dense bulleted text list with a clean, spaced-out CSS Grid layout featuring Material Symbol icons and section titles to visually separate core mechanics, game modes, and card collection rules.
- **Marathon Scaling:** Slowed down the target WPM scaling in Marathon mode to a fixed +1 WPM per cleared word (previously +2 to +5 WPM random).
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
- **Mode-specific skip behavior:** Skipping a word now behaves differently per mode:
  - **Trials (`mastery`)**: shows red "Skipped" feedback, plays failure audio, then resets to **Level 1 (20–40 WPM)** and advances to the next word (no collection).
  - **Survival (`endless`)**: deducts one heart on skip, displays "Skipped" feedback, and advances without increasing next-target difficulty.
  - **Marathon (`marathon`)**: deducts time equal to **(word length × 5 seconds)** on skip, displays a `-Ns` feedback, and advances; if time ≤ 0 this triggers Marathon Game Over. Skips do not increase the next-target difficulty.
- **Perfect reward (Survival):** Collecting a word with a PERFECT now also awards +1 heart (and updates the HUD).
- **Styling:** HUD skip button added to match the existing `TAB = LexDex` button for a consistent appearance.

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
- **Difficulty Curve Adjustment:** Slowed down the WPM scaling in Survival and Marathon modes. Target WPM now climbs by +1 to +3 WPM per room (previously +2 to +5 WPM per room). Additionally, the initial success window is now wider at ±7 WPM (previously ±5) and shrinks down to a minimum of ±1 WPM over 30 rooms instead of 20, providing a more forgiving early game.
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
