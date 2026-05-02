# LexDex Procedural Audio + Source Reorg Design Blueprint

## Phase
- Protocol phase: 1 (Design Blueprint)
- Scope target: Native procedural audio, source-folder reorganization, and roadmap document split into `To Do` / `Finished`

## Outcome Vision
LexDex should feel more responsive and tactile by generating lightweight in-app procedural sounds for key gameplay outcomes, while keeping the codebase cleaner by isolating audio configuration/logic in a dedicated `audio.js` module and moving runtime source files into a `src/` directory.

## User-Facing Experience Goals
1. A clear, immediate audio cue should play for:
1. Perfect outcomes
1. Non-perfect success outcomes
1. Fail outcomes (including misses and speed failures)
2. Sounds should feel distinct enough that players can identify result type without reading text.
3. Audio should not require external assets; all tones are generated at runtime using native Web Audio APIs.
4. The app should remain playable without audio if browser autoplay rules block sound until first user interaction.

## Architectural Direction

### A) File/Path Reorganization
1. Create a new `src/` folder.
2. Move current `script.js` to `src/script.js`.
3. Move current `data/` folder to `src/data/`.
4. Add new `src/audio.js`.
5. Update `index.html` script tags to:
1. `src/data/dictionary.js`
1. `src/audio.js`
1. `src/script.js`
6. Keep `style.css` and `index.html` at root for now to minimize CSS path churn.

### B) Audio Module Design (`src/audio.js`)
1. Expose a single global object (example: `window.LexDexAudio`) to avoid module-loader complexity.
2. Keep all audio tuning values in one configuration object:
1. Master volume
1. Per-event volume multipliers
1. Tone frequencies
1. Envelope timings (attack/decay/release)
3. Lazy-initialize `AudioContext` on first allowed interaction.
4. Provide small procedural helper primitives:
1. `playTone(frequency, duration, type, gain)`
1. `playSweep(startFreq, endFreq, duration, type, gain)`
5. Provide semantic event methods:
1. `playPerfect()`
1. `playSuccess()`
1. `playFailure()`
1. `playMiss()`
6. Fail safely:
1. No thrown errors if Web Audio is unavailable
1. Graceful no-op behavior when context is suspended/blocked

### C) Gameplay Event Wiring (`src/script.js`)
1. Add small guard helper in app/controller to call audio methods only if available.
2. Trigger mapping:
1. Key mismatch (`Miss`) -> `playMiss()`
1. Perfect result -> `playPerfect()`
1. Success (non-perfect) -> `playSuccess()`
1. Failure (`Too Slow`, `Too Fast`, or generic fail) -> `playFailure()`
3. Initialize/unlock audio on first meaningful key press so mobile/desktop autoplay policies are respected.
4. Preserve existing gameplay timing and HUD behavior; sound is additive only.

## Roadmap Documentation Restructure (`docs/features_to_add.md`)
1. Keep original feature ideas, but reorganize under two explicit sections:
1. `Finished`
1. `To Do`
2. Classify based on current implementation evidence in code/changelog.
3. Keep wording concise and non-destructive so future roadmap work remains clear.

## Feature Classification Strategy

### Likely `Finished` (subject to implementation verification)
1. Perfect hit detection
2. Basic HUD target/perfect feedback
3. Run engine and progression
4. Library persistence
5. Mode split foundations

### Likely `To Do`
1. Procedural native sounds (this task will implement)
2. Daily synchronized challenge
3. Daily leaderboard
4. Rarity boost logic for daily mode
5. Spicy difficulty presets
6. External paster script
7. Public API integration
8. Global leaderboard backend
9. Cloud sync

## Constraints and Compatibility
1. No external audio files, no third-party sound libraries.
2. Keep browser support aligned with modern Chromium/Firefox/Safari Web Audio baseline.
3. Avoid introducing build tooling; maintain plain HTML/CSS/JS runtime.
4. Keep existing save-data keys unchanged so users do not lose library progress.

## Risks and Mitigations
1. Autoplay restrictions may suppress audio initially.
1. Mitigation: resume/unlock context on first key interaction and silently continue if blocked.
2. Global namespace collisions from new audio object.
1. Mitigation: single namespaced export (`window.LexDexAudio`) and defensive existence checks.
3. Path breakage after moving `script.js` and `data/`.
1. Mitigation: update `index.html` in one commit and verify references with a static path grep.
4. Overly harsh sounds fatiguing players.
1. Mitigation: central config for fast post-tuning.

## Acceptance Criteria
1. App loads and dictionary still populates via new `src/data/dictionary.js` path.
2. `script.js` is relocated to `src/script.js` and still boots.
3. `src/audio.js` exists with centralized config and procedural playback helpers.
4. Perfect, success, fail, and miss each produce distinct procedural audio cues.
5. `docs/features_to_add.md` contains clear `Finished` and `To Do` sections with accurate categorization.

## Second-Pass QA Review (Completed)
1. Contradictions check:
1. Verified no contradiction between "no build tooling" and "new file structure"; both stay vanilla script tags.
2. Vague instruction check:
1. Tightened event trigger mapping to exact existing game events.
3. Hidden risk check:
1. Added explicit autoplay/unlock strategy for browser audio policies.
4. Pathing check:
1. Explicitly listed final script tag order to avoid load-order regressions.
5. Scope-creep check:
1. Deferred optional UI controls (mute button/settings menu) out of this scope to keep delivery focused.

## Approval Gate
This design blueprint has completed its QA pass and is ready for your Phase 1 approval.
