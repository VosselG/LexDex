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

## To Do
- A timed mode, where if you get it in the range of the correct wpm, time gets added based on how long the word is.
- it seems like a big part of the game is people typing the word fast, waiting till the end, then typing the last letter to get the right wpm, which is not what i want to encourage. I want to encourage people typing consistently... not sure how to do this... I just saw my friend play it and he typed every word really fast, waited for the yellow to be the brightest, then typed the last letter in.
- bring the target up under the word and move the too fast/slow above the word.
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
