# Design Blueprint: Trials Card Condition Visuals (Material Integrity)

## 1. Overview
This feature introduces a visual communication system for card "Conditions" in Trials mode. Instead of relying on HUD text or numeric scores, the condition is communicated through the physical and material properties of the card itself, mimicking real-world TCG grading (corners, ink surface, and finish). This system is designed to work harmoniously with the existing Rarity system.

## 2. Condition Tiers & Visual Mapping
The condition is driven by the `firstTryCount` (0-5) achieved during a Trials run.

| Tier | Label | First Tries | Visual Characteristics |
| :--- | :--- | :--- | :--- |
| 0 | **Poor** | 0 | Soft corners (20px), Sun-faded ink, Scuffed surface |
| 1 | **Worn** | 1 | Soft corners (12px), Muted ink, Light scuffs |
| 2 | **Good** | 2 | Slight rounded corners (6px), Standard ink |
| 3 | **Excellent** | 3 | Standard rounded corners (4px), Vibrant ink |
| 4 | **Near Mint** | 4 | Sharp corners (2px), Deep ink |
| 5 | **Mint Condition** | 5 | Razor sharp corners (0px), Deep ink, Liquid gloss glint |

## 3. Visual Layering Strategy

### 3.1 Physical Geometry (Corners)
- **Implementation:** Driven by `border-radius` on the `.library-card` container.
- **Hierarchy:** Overrides any default rounding to ensure the condition-based geometry is the primary indicator of physical age.

### 3.2 Ink Integrity (Saturation & Contrast)
- **Implementation:** CSS `filter` applied to the entire card.
- **Poor (0):** `filter: saturate(0.5) contrast(0.8) brightness(0.9)` (Faded look).
- **Mint (5):** `filter: saturate(1.2) contrast(1.1)` (Freshly printed look).
- **Compatibility:** Enhances or mutes the rarity colors (Common Gray, Legendary Gold) without hiding them.

### 3.3 Surface Finish (Overlays)
- **Poor/Worn (0-1):** **The "Scuff" Layer**. A static, low-opacity CSS texture (e.g., `repeating-linear-gradient` with 1px semi-transparent white lines at a 13-degree angle) simulating micro-scratches.
- **Mint (5):** **The "Liquid Gloss" Glint**. A periodic, high-speed white light sweep using a `linear-gradient` and `mix-blend-mode: soft-light`.
- **Layering:** These effects will use `::before` or `::after` pseudo-elements to sit on top of the Rarity "Holographic" effects without muddying them.

## 4. UI/UX Considerations
- **Subtlety:** The effects should be noticeable but not distracting. A Mint Common card should look "cleaner" than a Poor Legendary card, but the Legendary card should still look more "special" due to its intrinsic rarity effects.
- **Consistency:** The visual rules will apply to both the mini-cards in the LexDex grid and the Enlarged Card view.
- **Performance:** CSS filters and simple gradients are low-overhead and will not impact the game's performance.

## 5. Metadata Update
- The existing text labels (Poor, Worn, etc.) will remain in the Enlarged Card view footer to provide confirmation of the visual state, but the visual cues should eventually make the text redundant for experienced players.

## 6. QA Review & Refinements (Second Pass)

### 6.1 Conflict with Holographic Effects
- **Risk:** The Rarity holographic effects (Rare, Epic, Legendary) currently use `::after` and `::before` pseudo-elements. If the Condition system also uses these, they will overwrite each other.
- **Refinement:** The Rarity effects are specific to `.rarity-3`, `.rarity-4`, and `.rarity-5`. The Condition system will use classes `.cond-0` through `.cond-5`. 
- **Solution:** We will use a separate container or a stacked background approach. Since `.library-card` is the main container, we will move the "Scuff" and "Glint" layers to a new dedicated child element `.card-overlay` or utilize the existing structure carefully. 
- **Refined Strategy:** The "Scuff" and "Glint" effects will be implemented using a new `::before` on a child element if necessary, or by appending another background layer to the main container. *Note: Using `mix-blend-mode` on the condition overlays is critical to ensure rarity colors shine through.*

### 6.2 Undiscovered Cards
- **Risk:** Should undiscovered cards show conditions?
- **Refinement:** No. Undiscovered cards should remain flat, matte gray as they are now. The condition logic will only be applied to cards that have been successfully discovered and exist in the `State.library`.

### 6.3 "Good" (Tier 2) as the Baseline
- **Risk:** If a card has no condition (e.g. legacy save), what is the default?
- **Refinement:** "Good" (Tier 2) will be the visual baseline. If a card exists in the library but lacks a `condition` property (legacy), it will render with Tier 2 visuals (Standard corners, standard ink).

### 6.4 Transition Smoothness
- **Risk:** Sharp jumps between 20px and 0px border-radius might feel jarring if upgraded.
- **Refinement:** Since cards are only "seen" in the LexDex or Result screen after a run, the upgrade is technically an "instant" swap. No complex transitions are needed, though a simple `transition: all 0.3s` on the `.library-card` class will make the hover and state changes feel premium.
