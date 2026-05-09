# Design Blueprint: Library Sort UI Refinement

## Objective
Transform the "standard web" sorting dropdown into a cohesive "LexDex Tactical Component." The UI must feel like a deliberate part of the high-fidelity collection experience, using the project's signature monospace typography, sharp geometry, and "UI juice."

## 1. Visual Identity & Aesthetic Goals
*   **Tactical Monospace:** Stick to `JetBrains Mono`, using uppercase and tracked-out letters for a "data index" feel.
*   **Sharp Geometry:** Avoid roundness. Use `0px` or very minimal `2px` border-radius to match the `library-panel` and `mini-card` edges.
*   **Monochrome + Gold Accent:** Maintain a black/white/gray base, with `var(--success-color)` (Gold) reserved for active interactions.
*   **Consistency:** The dropdown should feel like a sibling to the "TAB = LexDex" and "Space = Skip" buttons in the HUD.

## 2. Proposed UI Changes

### A. Component Structure
*   **Wrapper:** Wrap the `<select>` in a `lexdex-select-wrapper` to provide a anchor point for a custom arrow icon.
*   **Iconography:** Replace the native OS arrow with a Material Symbol (`expand_more`) that matches the `close-help-btn` style.
*   **Visual Stack:** 
    *   Bottom layer: Subtle `backdrop-filter: blur` and semi-transparent background.
    *   Border layer: 1px tech-gray border.
    *   Interaction layer: Gold glow on hover/focus.

### B. Styling Specs

| Property | Value | Rationale |
| :--- | :--- | :--- |
| **Typography** | `JetBrains Mono`, 0.7rem, uppercase | Matches tech-noir aesthetic. |
| **Letter Spacing**| `0.08rem` | Enhances readability and "Pro" feel. |
| **Background** | `rgba(255, 255, 255, 0.03)` | Subtle depth without hiding the grid behind it. |
| **Border** | `1px solid rgba(255, 255, 255, 0.15)` | Sharp, tactical boundary. |
| **Hover Border** | `1px solid var(--success-color)` | Interactive feedback (LexDex Gold). |
| **Hover Glow** | `text-shadow: 0 0 8px rgba(255, 215, 0, 0.4)`| Adds "Juice" and focus. |
| **Padding** | `0.3rem 2rem 0.3rem 0.6rem` | Balanced space for text + icon. |

## 3. Interaction Design
*   **The Row Hover:** When hovering over the entire `library-sort-row`, the label and dropdown should both brighten to `1.0` opacity.
*   **Focus State:** When the dropdown is open (focused), the border should pulsate slightly or maintain the gold glow.
*   **Dropdown Menu (Native Limitation):** We will style the `option` tags with solid black backgrounds and white text to ensure they don't break the dark theme, though native styling is limited.

## 4. Phase 1 Quality Assurance (Self-Review)
*   **Contradictions:** None found.
*   **Vague Instructions:** Clarified font sizes and colors.
*   **Implementation Risks:** Native `<select>` styling varies by browser; the wrapper + `appearance: none` approach is chosen to mitigate this.
*   **Pathing:** Correctly identifies `library-header` as the target container.
*   **CTA / Routing:** No routing changes; purely visual.
*   **Density:** The small font size (0.7rem) prevents the header from feeling cluttered.

## 5. Next Steps
Upon approval of this Design Blueprint, I will move to **Phase 2: Logic & Implementation Blueprint** to detail the specific HTML/CSS changes.
