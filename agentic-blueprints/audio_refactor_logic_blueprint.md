# Logic Implementation Blueprint: Procedural Audio + Source Refactor + Roadmap Status Split (Target v0.7.0)

## 1) Phase Context
- Protocol phase: 2 (Logic / Implementation Blueprint)
- Prerequisite: Phase 1 design blueprint approved
- This document defines exact implementation steps for:
1. Native procedural sound system (no external assets)
2. File-structure refactor into `src/`
3. `docs/features_to_add.md` split into explicit `Finished` and `To Do` sections

## 2) Current Baseline (Before Implementation)
1. Runtime scripts are currently loaded from:
1. `data/dictionary.js`
1. `script.js`
2. Main game loop and UI are in a single `script.js`.
3. There is no procedural audio subsystem yet.
4. Roadmap file (`docs/features_to_add.md`) is organized by modes/tiers, not by completion state.
5. Latest changelog entry is `v0.6.1`.

## 3) Implementation Plan

### Step A: Source Tree Refactor

#### A.1 Create/Move
1. Create new directory: `src/`
2. Move root `script.js` -> `src/script.js`
3. Move root `data/` -> `src/data/`
4. Create new audio file: `src/audio.js`

#### A.2 Rewire `index.html`
Update script tag order to preserve runtime dependencies:
1. `src/data/dictionary.js`
2. `src/audio.js`
3. `src/script.js`

Reasoning:
1. `script.js` depends on dictionary being injected (`window.LEXDEX_DATABASE`).
2. `script.js` will call audio APIs, so `audio.js` must be loaded first.

#### A.3 Validation Checks
1. Grep for stale runtime paths:
1. `data/dictionary.js`
1. `script.js` (root reference)
2. Confirm only new `src/...` references remain in `index.html`.

---

### Step B: Implement Audio Module (`src/audio.js`)

#### B.1 Module Interface
Expose a single global namespace:
- `window.LexDexAudio`

Public methods:
1. `unlock()` (safe no-op if already unlocked)
2. `playMiss()`
3. `playFailure()`
4. `playSuccess()`
5. `playPerfect()`

#### B.2 Config Block (Centralized Tuning)
Define one internal config object for:
1. `masterVolume`
2. Event-specific gain multipliers
3. Envelope timings
4. Base frequencies
5. Optional limiter for burst sounds (short cooldown per cue)

Example cue direction (values are implementation targets, not strict):
1. `miss`: very short muted blip (low volume)
2. `failure`: descending sweep / two-tone down
3. `success`: quick ascending two-note cue
4. `perfect`: richer three-note arpeggio + subtle sparkle tone

#### B.3 Web Audio Safety
1. Attempt `AudioContext || webkitAudioContext`.
2. If unsupported, return no-op behavior silently.
3. On `unlock()`, initialize and resume context.
4. Every `play*()` call should:
1. Check context availability
2. Avoid throwing on suspended/closed contexts
3. Exit gracefully if playback cannot run

#### B.4 Internal Primitives
Private helpers:
1. `ensureContext()`
2. `withGainEnvelope(...)`
3. `playTone(...)`
4. `playSweep(...)`

Implementation notes:
1. Use per-note `OscillatorNode` + `GainNode`.
2. Use short linear/exponential ramps to avoid clicks.
3. Schedule by `audioContext.currentTime` for consistent timing.

---

### Step C: Integrate Audio with Game Flow (`src/script.js`)

#### C.1 Safe App-level Wrapper
Add a lightweight helper in app controller for guarded calls, e.g.:
- `this.playSound(eventName)`

Behavior:
1. Validate `window.LexDexAudio` existence.
2. Validate target method exists.
3. Wrap calls in `try/catch` to prevent gameplay disruption.

#### C.2 Unlock Trigger
Call `LexDexAudio.unlock()` on first user key interaction in `handleInput(e)` before branching returns, so autoplay restrictions are handled early.

#### C.3 Event Mapping (Exact)
1. In `handleInput(e)`: when `newInput === null` -> `playMiss()`
2. In `triggerFailure(...)`: before or alongside feedback/result -> `playFailure()`
3. In endless mode completion:
1. `finalWPM === target` -> `playPerfect()`
2. In-window success -> `playSuccess()`
4. In mastery mode completion:
1. `Level 5 cleared` collection branch -> `playPerfect()`
2. Other level success -> `playSuccess()`

Rule:
1. Do not alter existing gameplay timing, scoring, or state transitions.
2. Audio is additive and non-blocking.

---

### Step D: Update Roadmap Status File (`docs/features_to_add.md`)

#### D.1 New Structure
Replace current structure with:
1. `## Finished`
2. `## To Do`

#### D.2 Classification Logic
Use implementation evidence from current code/changelog.

Expected `Finished` entries:
1. Roguelike run engine (room progression + hearts/permadeath)
2. Perfect hit detection / gated collection behavior
3. Word library persistence (`localStorage`)
4. Basic HUD status display
5. Native procedural sound generation (this implementation)

Expected `To Do` entries:
1. Perks & upgrades system
2. Daily synchronized challenge mode
3. Daily leaderboard
4. Daily rarity-boost behavior
5. Spicy difficulty presets
6. External paster script for bulk lexicon insertion
7. Live dictionary API integration
8. Global backend leaderboards
9. Cloud account sync

#### D.3 Tone Rule
Keep wording directional and concise; avoid deleting ideas that are still planned.

---

### Step E: Versioning + Changelog (`docs/CHANGELOG.md`)
After coding and refinement are complete:
1. Bump version from `v0.6.1` -> `v0.7.0` (minor feature + architecture shift).
2. Add changelog section with:
1. `Added`: procedural audio system, new `src/audio.js`
2. `Changed`: runtime file layout (`src/`), updated script paths
3. `Changed` or `Docs`: roadmap split into `Finished`/`To Do`
4. `Fixed` (if applicable): any path/reference regressions discovered during verification

## 4) Ordered Execution Sequence (When Phase 3 Starts)
1. Move files into `src/` and update `index.html` paths.
2. Create `src/audio.js` with config + playback API.
3. Integrate sound calls into `src/script.js`.
4. Update roadmap doc (`docs/features_to_add.md`).
5. Smoke-check for path regressions and syntax issues.
6. Run refinement pass focused on cue feel, copy clarity, and minor polish.
7. Update changelog with version bump.

## 5) Verification Strategy
1. Static verification:
1. `rg` for old script/data paths
2. `rg` for `LexDexAudio` call sites to ensure all required hooks exist
3. Quick read-through for load order correctness
2. Behavioral verification (manual):
1. Mistype a letter -> miss cue plays
2. Hit in-window success -> success cue plays
3. Hit perfect -> perfect cue plays
4. Force fail (too slow/fast) -> failure cue plays
5. Switch modes and repeat success/perfect checks
3. Resilience verification:
1. Ensure app still runs if audio is blocked or unsupported

## 6) Non-Goals for This Pass
1. No mute/settings UI panel
2. No external audio files or audio asset pipeline
3. No backend/service work for leaderboard/cloud
4. No new build tooling or packaging system

## 7) Rollback Strategy
If an issue appears during implementation:
1. Keep `index.html` path rewiring as a single minimal edit for quick rollback.
2. Keep audio integration in isolated call points so disabling sound means removing a few lines, not restructuring game logic.
3. Preserve dictionary schema and localStorage keys to prevent player data loss.

## 8) Protocol QA Pass (Second-Pass Stress Test Completed)

### 8.1 Contradictions
1. Checked for conflict between "source refactor" and "no build tooling": none.
2. Checked for conflict between "audio on key input" and existing input gating: resolved by placing `unlock()` at top of `handleInput`.

### 8.2 Vagueness / Underspecification
1. Tightened event mapping to exact existing function branches (`handleInput`, `triggerFailure`, `handleCompletion`).
2. Specified script load order explicitly to prevent drift.

### 8.3 Hidden Implementation Risks
1. Risk: duplicate or noisy audio on repeated misses.
1. Mitigation: include lightweight cue throttling/cooldown in audio config.
2. Risk: autoplay policy blocks first cue.
1. Mitigation: proactive `unlock()` on first key interaction + silent failure path.
3. Risk: path break after moving files.
1. Mitigation: static `rg` verification and post-move path audit.

### 8.4 Scope Control
1. Deferred advanced audio UI controls and DSP complexity.
2. Kept roadmap edit scoped to structure/classification, not strategy rewrite.

### 8.5 Final QA Verdict
Blueprint is implementation-ready, internally consistent, and scoped for Phase 3 execution without hidden blockers.

## 9) Approval Gate
Phase 2 deliverable is complete and QA-reviewed. Awaiting approval to begin Phase 3 coding.
