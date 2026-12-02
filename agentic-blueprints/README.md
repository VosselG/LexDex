# Agentic Blueprints

Planning documents produced under the [phase protocol](../docs/phase-protocol.md). Each feature gets a **design blueprint** (what and why) and a **logic blueprint** (how), each reviewed and approved before any code is written.

## Naming

- `<feature>_design_blueprint.md` (or `<feature>_design.md`) — scope, UX, and behavior
- `<feature>_logic_blueprint.md` (or `<feature>_logic.md`) — implementation plan
- Debug / investigation notes use a descriptive name (e.g. `animation_retrigger_debug_blueprint.md`)

Both suffix styles exist because the convention changed over time; use `_design_blueprint.md` / `_logic_blueprint.md` for new work.

## Notes

- These are historical records of past decisions. Paths and names inside them may be out of date; don't edit them to match the current code.
- The shipped result of each feature is recorded in [../docs/CHANGELOG.md](../docs/CHANGELOG.md).
