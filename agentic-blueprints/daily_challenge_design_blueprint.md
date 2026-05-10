# Daily Challenge Design Blueprint

## 1. Core Concept & Identity
- **Name:** Daily Challenge (internal identifier: `daily`).
- **Placement:** The 4th game mode, positioned as the *first* tab on the far left of the main navigation bar.
- **Objective:** The user must clear a specific, globally shared "Word of the Day" across 5 escalating difficulty levels (similar to Trials/Mastery mode).
- **The Catch:** It is a daily attempt. The word changes every 24 hours (based on local time or a simple seeded randomizer based on the date).

## 2. Visual Aesthetics & UI Integration
- **Navigation Bar:** 
  - Current: `[Survival] [Trials] [Marathon]`
  - New: `[Daily] [Survival] [Trials] [Marathon]`
  - The "Daily" button will use the exact same `.nav-btn` styling to seamlessly integrate with the site's design language.
- **HUD & Typography:**
  - Will mirror the Trials mode HUD: `Level X/5` instead of Rooms/Hearts.
  - The target WPM ranges will follow the same escalating 5-level scale as Mastery/Trials.
- **Result Screen:**
  - Standard success/fail screens apply.
  - If they clear Level 5, the card is "Collected" and standard Rarity/Condition logic applies.
  - *Constraint:* Once cleared or failed (if we decide to limit attempts), the result screen should reflect the finality of the daily challenge. Wait, the prompt says "must get all 5 levels correct". If they fail a level, can they retry? The blueprint needs to specify whether retries are allowed for the daily word.
    * *Decision:* Let's allow retries on the daily word so they can keep trying to achieve the 5-level clear, just like normal Trials, but they only have one word to work with that day.

## 3. Interaction Model
- **Mode Switching:** Clicking "Daily" or using the newly implemented Left/Right arrow keys will navigate to it.
- **The Word Generator:** Instead of `Engine.getRandomWord()`, the Daily mode will use `Engine.getDailyWord()`, which uses the current date (e.g., `YYYY-MM-DD`) as a seed to pick a consistent word from the dictionary.
- **Completion State:** If the user has already cleared Level 5 for today's word, starting the mode should probably show a "Daily Complete" message or just let them practice it again without upgrading condition.

## 4. Risks, Assumptions & QA Considerations (Second-Pass Review)
- **Assumption:** The daily word resets at local midnight. A simple date string (`new Date().toDateString()`) is sufficient for seeding.
- **Risk:** What happens if the dictionary size changes? The seeded index might shift. We'll use a stable seeded randomizer function.
- **Vague Instruction:** Does the Daily Challenge limit attempts? Standard Trials lets you retry a level if you fail. Let's assume standard Trials retry behavior applies to the Daily word to avoid over-complicating the penalty system.
- **Pathing / Arrow Navigation:** The recently updated `handleInput` arrow navigation array `["endless", "mastery", "marathon"]` must be updated to `["daily", "endless", "mastery", "marathon"]`.

## 5. Scope
This phase focuses *strictly* on adding the Daily mode structure, the daily word selector, the nav button, and hooking it into the existing Mastery 5-level logic.

---
**Status:** Awaiting User Approval (Phase 1).