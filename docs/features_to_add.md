# LexDex Feature Status

## Finished
- Mode 1 run loop is implemented (`Survival`): room progression, hearts, and permadeath.
- Gated collection is implemented: words are collected only on perfect hits.
- Perfect-hit detection is implemented.
- Native procedural sound generation is implemented (type, miss, fail, success, perfect).
- Basic HUD is implemented (target/range, mode status, rarity feedback).
- Word library persistence is implemented with `localStorage`.
- Library card tracking is implemented (best WPM and Trials condition upgrades).
- Mode 2 challenge flow is implemented (`Trials`): 5-level progression and collection logic.
- Rarity system is implemented (star tiers, card gradients, HUD rarity coloring).
- Lexicon expansion Step 1 is implemented (bulk expanded dictionary with rarity spread).
- Make glowing a feature of the card's condition. So remove it from legendary.
- A timed mode, where if you get it in the range of the correct wpm, time gets added based on how long the word is.
- Make the UI react when you add a new word to the lexdex, like a "+1 collected" comes out of the lexdex button + the button glows a bit in a theme appropriate way (and the same for skips, have the skip glow red with a -1 skip coming out of it) (and the same for when a target updates)
- Make marathon mode move the target up by 1 wpm every time a word is cleared (right now it moves a bit too fast)
- animate the hud when a card gets added to the lexdex.
- Make it so the share button copies a link to the game mode its sharing from too so the person who clicks the link goes to that game mode too.
- In the How LexDex works, using the same style, add a 4th panel to the right side that has an example card (with the effects) + the rarities + conditions.

## To Do
- **Settings Modal:** Add a settings modal to the top right corner (replacing the standalone audio toggle icon). It should include:
  - Audio slider + toggle.
  - UI visibility/dimming toggle (controls top-left, top-right, and bottom-right elements).
  - **Focus Mode:** An option where, during an active typing session, everything except the bottom HUD disappears until the user moves their mouse.
- **Letter-Specific Audio:** Update the typing sound engine so that each specific letter has its own unique, consistent frequency, creating a distinct "melody" for each word rather than random pitches and filter effects to simulate real key clicks.
- Perks and upgrades during runs (e.g., "Second Chance", "Window Expansion").
- Daily Challenge mode with synchronized daily seed/targets.
- Daily leaderboard for global comparison.
- Daily rarity boost behavior for rare/epic/legendary weighting.
- Difficulty preset system (Easy/Hard/Extreme/Impossible).
- Lexicon Step 2: external paster helper for bulk word insertion.
- Lexicon Step 3: live public dictionary API integration.
- Global leaderboard backend infrastructure.
- Cloud account sync for cross-device collection progress.
- Special holographic/foil modifiers for Mint Condition or exceptionally high WPM scores (separate from base Rarity effects).
- Add Mythic (idk what color, but have its inside be more of a 3d effect with stars that move upwards and dissolve) and Godly (white + subtle solar flair rainbow + particles outside of the card)
- waiiitttt I can add a 1v1 mode where users can create decks from the cards they've collected. Not sure how it'll work but one way can be to make it so each person is given a prompt with a blank word and they have to use a word to make the sentence make sense, the more the sentence makes sense AND the higher the rarity and condition of the card, the more points they get. I can get an AI to judge their grammar and such.

### Trials Card Condition Visuals (Material Integrity)
A system to communicate a card's condition (Poor to Mint) through its physical and material properties rather than HUD text or badges.
- **Metric:** Driven by `firstTryCount` (0-5) in Trials mode.
- **Physical Geometry (Corners):**
    - **Poor/Worn:** Large, soft `border-radius` (e.g., 20px) representing "soft corners."
    - **Good/Excellent:** Standard `6px` radius.
    - **Mint Condition:** Sharp `0px` radius (factory-cut look).
- **Ink Integrity (Filters):**
    - **Poor:** Sun-faded look using `saturate(0.5) contrast(0.8)`.
    - **Mint:** "Deep Ink" look using `saturate(1.2) contrast(1.1)`.
- **Surface Finish (Overlays):**
    - **Poor/Worn:** Micro-scratch texture or "scuffs" using subtle CSS patterns.
    - **Mint Condition:** "Liquid Gloss" finish with a sharp, high-speed white light sweep animation to simulate a protective glass casing.
