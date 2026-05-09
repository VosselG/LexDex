# Design Blueprint: Unified Library Sorting Engine

## Objective
Refactor the LexDex sorting engine to support dynamic "Discovery Awareness." The engine will shift between "Global Mixing" (mixing discovered/undiscovered cards) and "Segmented Priority" (forcing discovered cards to the top) depending on the selected sort mode.

## 1. Visual & Organizational Goals
*   **Gap Visualization:** In Global Mix modes, undiscovered placeholders will serve as visual indicators of collection progress within the alphabetical list or rarity tiers.
*   **Achievement Focus:** In Segmented Priority modes, the user's collection will be front-and-center, with undiscovered content acting as a secondary "back-fill."
*   **Directional Integrity:** The recently implemented Ascending/Descending toggle must work seamlessly across both logic types.

## 2. Dynamic Logic Mapping

| Sort Mode | Discovery Logic | Interaction Rules |
| :--- | :--- | :--- |
| **Alphabetical** | **Global Mix** | Sorts all words A-Z or Z-A. Discovered status is ignored for positioning. |
| **Rarity** | **Global Mix** | Sorts by Stars. Within each star tier, discovered and undiscovered cards are mixed. |
| **Most Recent** | **Segmented Priority** | Discovered cards are sorted by timestamp at the top. Undiscovered cards follow at the bottom. |
| **Condition** | **Segmented Priority** | Discovered cards are sorted by Condition (Poor-Mint) at the top. Undiscovered cards follow at the bottom. |

## 3. Sorting Algorithm Design

### A. The "Discovered First" Guard
Currently, `UI.getSortedLibraryWords` uses a global `discoveredFirstCompare` check. This must be moved **inside** the mode-specific logic branches so it only applies when "Segmented Priority" is required.

### B. Fallback Stability
*   In all modes, if the primary criteria (e.g., rarity or timestamp) results in a tie, the engine will fallback to **Alphabetical** sorting to ensure a deterministic and stable UI.
*   The `dirMultiplier` (1 for Asc, -1 for Desc) will apply to both the primary criteria and the fallback alphabetical sort.

## 4. Phase 1 Quality Assurance (Self-Review)
*   **Contradictions:** Verified that Alphabetical and Rarity now mix cards, while Recent and Condition keep them separated.
*   **Vague Instructions:** Clarified that within a Rarity tier (e.g. 3 stars), discovered and undiscovered words are mixed alphabetically.
*   **Implementation Risks:** Ensuring that the `asc/desc` toggle doesn't accidentally move undiscovered cards to the top in "Segmented" modes.
*   **Pathing:** Correctly targets `UI.getSortedLibraryWords` in `src/script.js`.

## 5. Next Steps
Upon approval, I will move to **Phase 2: Logic & Implementation Blueprint** to provide the specific JavaScript code for the new sorting branches.
