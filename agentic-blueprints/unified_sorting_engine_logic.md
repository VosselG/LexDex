# Logic & Implementation Blueprint: Unified Library Sorting Engine

## Objective
Refactor the `UI.getSortedLibraryWords` method to implement mode-specific discovery handling. This ensures a more nuanced library experience where Achievement-focused modes prioritize discovered cards, while Utility-focused modes provide a global view of the collection.

## 1. Core Logic Refactor (`src/script.js`)

The `entries.sort()` logic will be restructured to follow a branching priority model.

### A. Phase 1: Shared Data Prep
Maintain the existing mapping of words to metadata (discovered status, timestamps, rarity, condition).

### B. Phase 2: Comparison Logic Branches

1.  **Alphabetical (Global Mix)**
    *   Sort directly by word string.
    *   Apply `dirMult`.
    *   *Result:* A unified A-Z list regardless of discovery.

2.  **Rarity (Global Mix)**
    *   Sort by `rarity` tier.
    *   Secondary sort: Alphabetical.
    *   Apply `dirMult`.
    *   *Result:* All 1★ together, all 2★ together, etc., with mixed discovered/undiscovered cards.

3.  **Most Recent (Segmented Priority)**
    *   **Primary:** `discoveredFirstCompare` (Discovered cards always at top).
    *   **Secondary:** `(b.discoveredAt - a.discoveredAt) * dirMult`.
    *   **Tertiary:** Alphabetical fallback.
    *   *Result:* Newest discoveries at top, followed by all undiscovered.

4.  **Condition (Segmented Priority)**
    *   **Primary:** `discoveredFirstCompare` (Discovered cards always at top).
    *   **Secondary:** `(a.condition - b.condition) * dirMult`.
    *   **Tertiary:** Rarity tier fallback.
    *   **Quaternary:** Alphabetical fallback.
    *   *Result:* Poor/Mint cards at top, followed by all undiscovered.

## 2. Code Implementation Detail

```javascript
entries.sort((a, b) => {
    // 1. Determine if this mode requires Segmented Priority
    const isSegmented = sortMode === "recent" || sortMode === "condition";

    if (isSegmented) {
        // Force discovered to top (This logic should NOT be affected by dirMult)
        const discOrder = discoveredFirstCompare(a, b);
        if (discOrder !== 0) return discOrder;
    }

    // 2. Apply Mode-Specific Logic
    if (sortMode === "recent") {
        return (b.discoveredAt - a.discoveredAt) * dirMult || alphaCompare(a, b);
    }

    if (sortMode === "rarity") {
        return (a.rarity - b.rarity) * dirMult || alphaCompare(a, b);
    }

    if (sortMode === "condition") {
        return (a.condition - b.condition) * dirMult || (a.rarity - b.rarity) * dirMult || alphaCompare(a, b);
    }

    // Default: Alphabetical
    return alphaCompare(a, b);
});
```

## 3. Phase 2 Quality Assurance (Self-Review)
*   **Contradictions:** Confirmed that `discoveredFirstCompare` only fires for "Recent" and "Condition".
*   **Vague Instructions:** Clarified that in Segmented modes, the "Discovered at top" rule is absolute and ignore the `dirMult` (otherwise Descending would put undiscovered at top, which is UX friction).
*   **Implementation Risks:** Alphabetical fallback must always be present to prevent random jitter when rarity/condition tiers are equal.
*   **Pathing:** Correctly targets the sorting loop.
*   **Asset Gaps:** Pure logic change, no assets needed.
*   **Drift:** Stick strictly to the user's requested logic mapping.

## 4. Next Steps
Upon approval, I will:
1.  Apply the logic refactor to `src/script.js`.
2.  Perform the Refinement Pass to verify sort stability.
3.  Update the Changelog.
