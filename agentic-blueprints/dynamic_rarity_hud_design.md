# Design Blueprint: Dynamic Rarity HUD Coloring (v0.6.1)

## 1. Overview
Currently, the rarity of the current word is displayed in a neutral color in the HUD. This update will dynamically color the rarity text and stars to match the visual theme of the rarity tier (e.g., Legendary appears Gold, Epic appears Purple), providing immediate visual feedback on the value of the word being typed.

## 2. Core Mechanics

### 2.1 Rarity Color Mapping
We will utilize the existing colors established in the LexDex cards for consistency:
- **1 Star (Common):** White / Light Gray
- **2 Stars (Uncommon):** Green
- **3 Stars (Rare):** Blue
- **4 Stars (Epic):** Purple
- **5 Stars (Legendary):** Gold

### 2.2 Dynamic HUD Rendering
- The `UI.renderHUD()` function will be updated to calculate the current word's rarity.
- It will then apply a corresponding CSS class to the `#rarity-display` element.
- The CSS class will change the `color` and `text-shadow` of the element to match the tier.

## 3. Technical Requirements
- **CSS:** Add utility classes for HUD rarity colors (`.hud-rarity-1` through `.hud-rarity-5`).
- **JavaScript:** Update `UI.renderHUD()` to toggle these classes based on the current word's length.

## 4. Deep QA Review & Refinements (Protocol Second Pass)

- **Contradictions (HUD Hover):**
  - *Risk:* The HUD has a low default opacity (0.4) and fades in on hover. Will strong colors like Gold or Purple look bad at low opacity?
  - *Refinement:* No, the low opacity will actually help the colors look subtle and integrated when the HUD is "quiet," and they will pop vibrantly when the user hovers over it.
- **Pathing Mistakes (Class Stacking):**
  - *Risk:* When moving from a 5-star word to a 1-star word, the `.rarity-5` class might stick to the element if not explicitly removed.
  - *Refinement:* `UI.renderHUD()` must reset the `className` of the rarity display element before applying the new tier class.
- **Vague Instructions (Text Shadow):**
  - *Risk:* Just changing the text color might not be enough to make "Epic" or "Legendary" feel special in the HUD.
  - *Refinement:* We will add a subtle `text-shadow` (glow) to the HUD rarity text for tiers 4 and 5 to mirror the "high-value" feel of the cards.

## 5. Version History & Changelog
- **v0.6.1 (Blueprint):** Planning dynamic HUD coloring for rarity tiers.
- **v0.6.1 (QA Pass):** Validated class cleanup logic and refined "high-tier glow" effects for the HUD.
