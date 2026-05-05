# Pathing Fix Design Blueprint

## Objective
Standardize the LexDex project link in `index.html` so it is wired *exactly* like all other sub-websites in the portfolio. 

## Context
In a previous attempt to fix local `file:///` testing, the LexDex link was modified to use relative paths (`./lexdex/`). This caused the browser to display a raw directory listing instead of serving the `index.html` file. The other sub-sites (e.g., `/video-to-srt/`, `/veil/`) use root-relative absolute paths. To maintain consistent behavior across all environments (including production deployments which rely on root-relative paths), the LexDex link must match the established convention.

## 1. Homepage Modification (`index.html`)
- **Action:** Revert the `href` and `data-url` attributes for the LexDex entry in the `project-browser` dropdown list.
- **Target Link:** The anchor tag for `06 // LEXDEX`.
- **Change:** 
  - Update `data-url="./lexdex/"` to `data-url="/lexdex/"`
  - Update `href="./lexdex/"` to `href="/lexdex/"`

## Quality Assurance Review
- **Pathing Mistake Check:** Does this match the other sub-websites? Yes. Veil uses `/veil/`, Video to SRT uses `/video-to-srt/`, and AI TTS uses `/ai-tts/`. 
- **Assumption Check:** The assumption is that by matching the exact format of the other functioning sub-websites, the routing behavior will normalize to the user's expected hosting/serving environment (which handles the root-relative trailing slash resolution correctly).
- **Risk:** This means the links will again fail on a raw local `file:///` double-click if the user's root is their C: drive, but this is expected behavior for the established project convention, and resolving it via standardizing is the explicit request.