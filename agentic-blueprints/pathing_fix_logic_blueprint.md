# Pathing Fix Implementation Blueprint

## Objective
Execute the pathing standardization for the LexDex entry in `index.html` to align with the rest of the portfolio.

## 1. Homepage Modification (`index.html`)
- **Target File:** `index.html` (root directory)
- **Changes:**
    - Locate the anchor tag for LexDex under the `id="project-browser"` div.
    - Specifically, target the block containing `06 // LEXDEX`.
    - Find the `data-url` attribute currently set to `"./lexdex/"` and replace it with `"/lexdex/"`.
    - Find the `href` attribute currently set to `"./lexdex/"` and replace it with `"/lexdex/"`.

## Quality Assurance & Risk Review
- **Exact Matching:** The other sub-sites (e.g. `05 // STREAM BASKETBALL`) are wired as `data-url="/stream-basketball/"` and `href="/stream-basketball/"`. Updating LexDex to `data-url="/lexdex/"` and `href="/lexdex/"` guarantees an exact structural match.
- **Safety:** This is a localized string replacement. There are no cascading logic risks to the wider site architecture.

This blueprint provides the exact string replacement instructions required.