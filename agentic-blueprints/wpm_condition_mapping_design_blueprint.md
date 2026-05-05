# Design Blueprint: WPM-to-Condition Visual Mapping (Survival/Marathon)

## 1. Overview
This update expands the "Material Integrity" visual system to cards earned in Survival and Marathon modes. Since these modes do not use the 5-level Trial system, the visual condition will be dynamically derived from the card's `bestWPM`. This ensures the LexDex library remains visually cohesive regardless of how a card was captured.

## 2. Dynamic Mapping (WPM to Tier)
For cards without an explicit `condition` property, the UI will apply a condition class based on the following WPM buckets:

| WPM Range | Tier | Visual Label | Characteristics |
| :--- | :---: | :--- | :--- |
| 0 – 19 | 0 | Poor | Rounded (20px), faded, scuffed. |
| 20 – 39 | 1 | Worn | Rounded (12px), muted, light scuffs. |
| 40 – 59 | 2 | Good | Sharp (0px), standard ink. |
| 60 – 79 | 3 | Excellent | Sharp, vibrant ink. |
| 80 – 99 | 4 | Near Mint | Sharp, high saturation. |
| 100+ | 5 | Mint | Sharp, max vibrancy, Aura + Glint. |

## 3. Logic Hierarchy
The rendering engine (`UI.renderLibrary` and `UI.showEnlargedCard`) will resolve the condition class using the following priority:
1. **Explicit Condition:** If `data.condition` is defined (Trials mode), use it.
2. **Derived Condition:** If `data.bestWPM` is defined (Survival/Marathon), calculate tier using buckets.
3. **Legacy Default:** Fallback to Tier 2 (Good).

## 4. Technical Implementation
- **Mode Identification:** The UI check must remain data-driven, not mode-driven, as the LexDex can be viewed while in any mode.
- **Helper Function:** Introduce `Engine.getVisualCondition(data)` to encapsulate the logic and ensure consistency between grid and enlarged views.
- **Zero Mutation:** The underlying `State.library` objects will NOT be modified. This is a purely visual UI layer implementation.

## 5. UI/UX Refinement
- The Enlarged Card view will continue to show "Cond: [Label]" for Trial cards.
- For Survival/Marathon cards, it will continue to show "Best: [WPM] WPM", but the card's physical appearance (corners/glow) will now clearly "match" that speed.
