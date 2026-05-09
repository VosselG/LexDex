# Design Blueprint: Library Sort Order Toggle

## Objective
Add a tactile toggle button to the Library Sorting UI that allows users to switch between Ascending and Descending order. This button must align with the "Tactical Minimalism" aesthetic (square edges, monochromatic, dark-on-dark) and provide clear directional feedback via a custom arrow icon.

## 1. Visual Identity & Aesthetic Goals
*   **Tactical Consistency:** The button will be a perfect sibling to the `lexdex-select-trigger`. It will share the same height, border-style, and background.
*   **Monochromatic Stealth:** No gold. Uses grayscale brightness shifts for interaction.
*   **Geometry:** Strictly square (0px radius).
*   **Directional Feedback:** Uses Material Symbols (`arrow_upward` / `arrow_downward`) to indicate the active sort direction.

## 2. Component Structure
*   **Container:** The button will be placed to the right of the `#custom-sort-dropdown` inside the `#library-sort-row`.
*   **Button (`#lexdex-sort-order-btn`):**
    *   Contains a single `material-symbols-outlined` span.
    *   Features a tooltip or `aria-label` for "Toggle Sort Order".
*   **State Management:**
    *   Internal `State.librarySortDirection` ("asc" or "desc").
    *   Persists to `localStorage` under `lexdex_library_sort_direction`.

## 3. Logical Mapping (Ascending vs Descending)
The user has defined "Ascending" (default) as follows. I will adjust the engine to match these baseline definitions:

| Sort Mode | Ascending (Default) | Descending |
| :--- | :--- | :--- |
| **Alphabetical** | A -> Z | Z -> A |
| **Recent** | Current -> Past (Newest First) | Past -> Current (Oldest First) |
| **Rarity** | Common (1★) -> Legendary (5★) | Legendary (5★) -> Common (1★) |
| **Condition** | Poor (0) -> Mint (5) | Mint (5) -> Poor (0) |

## 4. Interaction Design
*   **Toggle:** Clicking the button swaps the state, rotates the arrow (or swaps the icon), and immediately re-renders the library.
*   **Hover State:** Brightens the border and background slightly, matching the dropdown's hover behavior.
*   **Transition:** Icon swap/rotation: `0.15s cubic-bezier(0.4, 0, 0.2, 1)`.

## 5. Phase 1 Quality Assurance (Self-Review)
*   **Contradictions:** Strictly follows the user's specific definitions for ascending order (inverted current Rarity/Condition logic).
*   **Vague Instructions:** Defined the exact icon set and placement.
*   **Implementation Risks:** The sorting algorithm in `UI.getSortedLibraryWords` needs careful refactoring to handle the toggle state without becoming unreadable.
*   **Pathing:** Correctly identifies the sibling relationship to the custom dropdown.
*   **Z-Index:** Not an issue as it's a sibling, but ensures it stays within the sticky header.

## 6. Next Steps
Upon approval, I will move to **Phase 2: Logic & Implementation Blueprint** to detail the JS sorting logic and CSS button styling.
