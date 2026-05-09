# Design Blueprint: Custom Tactical Sort Dropdown

## Objective
Replace the native HTML select with a custom-built "LexDex Tactical Dropdown" to achieve total control over geometry (perfectly square edges), interaction states (dark-on-dark), and visual fidelity (backdrop blurs).

## 1. Visual Identity & Aesthetic Goals
*   **Tactical Minimalism:** Strictly square corners (0px radius) for the trigger and the popup list.
*   **Monochromatic Stealth:** A "Tech-Noir" palette using only shades of black, charcoal, and white. **Strictly no gold accents.**
*   **Depth & Glassmorphism:** The options list will utilize `backdrop-filter: blur` to feel integrated into the LexDex UI rather than a floating OS window.
*   **Monospace Utility:** Heavy reliance on `JetBrains Mono` with uppercase tracking.

## 2. Component Structure
*   **Trigger (`.lexdex-select-trigger`):**
    *   Replaces the visible select box.
    *   Displays the currently selected option.
    *   Contains the custom `expand_more` chevron.
*   **Popup List (`.lexdex-select-options`):**
    *   A hidden container that reveals on click.
    *   Positioned absolutely below the trigger.
    *   Contains individual `.lexdex-option` items.
*   **Hidden Select (Optional):** Maintain a hidden native `<select>` for accessibility and to keep existing `onchange` logic intact if preferred, or move fully to a custom event model.

## 3. Styling Specs (Dark-on-Dark Theme)

| Element | State | Style |
| :--- | :--- | :--- |
| **Trigger** | Base | Background: `rgba(255, 255, 255, 0.03)`, Border: `1px solid rgba(255, 255, 255, 0.12)` |
| **Trigger** | Hover | Background: `rgba(255, 255, 255, 0.06)`, Border: `1px solid rgba(255, 255, 255, 0.3)` |
| **Popup List** | Base | Background: `rgba(10, 10, 10, 0.95)`, Blur: `8px`, Border: `1px solid rgba(255, 255, 255, 0.1)` |
| **Option** | Base | Background: Transparent, Color: `rgba(255, 255, 255, 0.7)` |
| **Option** | Hover | Background: `rgba(0, 0, 0, 0.4)` (Darkens), Color: `#fff` |
| **Option** | Selected | Background: `rgba(255, 255, 255, 0.08)` (Lighter), Color: `#fff` |

## 4. Interaction Design
*   **Toggle Behavior:** Clicking the trigger toggles the list. Clicking outside or pressing `ESC` closes the list.
*   **Selection:** Clicking an option updates the trigger text, closes the list, and fires the sorting logic.
*   **Transitions:** 
    *   List slide/fade: `0.15s cubic-bezier(0.4, 0, 0.2, 1)`.
    *   Hover brightness shifts: `0.1s ease`.

## 5. Phase 1 Quality Assurance (Self-Review)
*   **Contradictions:** Removed all "LexDex Gold" mentions as per user request. Confirmed "darker on hover, lighter if selected" logic.
*   **Vague Instructions:** Clarified that the chevron icon should rotate or shift opacity during open states.
*   **Implementation Risks:** Managing "click-outside" logic in a single-page app requires a clean event listener approach.
*   **Pathing:** Correctly targets `#library-sort-row`.
*   **Density:** The 0.7rem font size ensures the custom component doesn't overwhelm the header.

## 6. Next Steps
Upon approval of this Design Blueprint, I will move to **Phase 2: Logic & Implementation Blueprint** to detail the DOM structure and event handling.
