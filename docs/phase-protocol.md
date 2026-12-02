# Phase Protocol

## Status
- Document state: Draft
- Approval state: Awaiting user approval
- Purpose: Define the staged workflow prompt to use whenever the user says to implement something using the phase protocol

## Meaning
When the user says:

`Implement this using the phase protocol`

it means the work should follow this exact staged process:

1. Write a comprehensive design blueprint in the `agentic-blueprints` folder as a Markdown file.
2. After writing that blueprint, do a second-pass quality-assurance review on the blueprint itself.
3. Use that QA pass to deliberately look for contradictions, vague instructions, hidden implementation risks, missing assumptions, bad pathing decisions, asset gaps, CTA / routing ambiguity, density problems, and anything else that could create friction in the next phase.
4. Tighten the blueprint if needed, then stop and wait for approval.
5. After approval, write a comprehensive logic / implementation blueprint.
6. After writing that blueprint, do the same second-pass quality-assurance review on the implementation plan itself.
7. Use that QA pass to deliberately look for places where Phase 3 could drift, break, overbuild, or make bad assumptions.
8. Tighten the implementation blueprint if needed, then stop and wait for approval.
9. After that approval, begin coding the actual implementation.
10. After implementation, do a dedicated refinement pass.
11. Use that refinement pass to deliberately look for visual polish issues, spacing problems, awkward hierarchy, clunky copy, wrong emphasis, rough transitions, small UX friction, component styling mismatches, and any details that weaken the finished product even if the core implementation is correct.
12. Keep the refinement pass tightly scoped to polish and fit-and-finish unless the user explicitly asks to reopen the structure.
13. Once the implementation and refinement passes are complete, explicitly bump the project version and document exactly what was implemented in the docs/CHANGELOG.md file.

## Original Prompt
Below is the exact prompt pattern from the beginning of this chat that defines the protocol:

```text
Hey is it possible to make a chess trainer? i want you to code it in html/css/js and i want it to have an advanced AI i can play against.

one problem i noticed with learning chess is that there are too many tiles to keep track of, so i want to make it so i can segment the tiles or something.... idk....

if its possible to do all this then can you do the following:

1- write a comprehensive design blueprint in the 'agentic-blueprints' folder as a markdown file of what you'll include in the trainer then wait for my approval.
2- after writing that design blueprint, do a second pass of quality assurance on it, fix any contradictions, complications, or unclear parts, then wait for my approval.
3- once approved, write a comprehensive logic implementation blueprint on how you'll code it all.
4- after writing that implementation blueprint, do a second pass of quality assurance on it, fix any contradictions, complications, or unclear parts, then wait for my approval.
5- once approved, you may begin coding the whole thing.

this will be the initial scaffolding version 0.0.1

always keep a version you can bump along with an area where you keep track of the different things changed/implemented per version.
```

## Reusable Protocol Form
Use this form when applying the same workflow to future tasks:

```text
Use the phase protocol for this task.

1- write a comprehensive design blueprint in the agentic-blueprints folder as a markdown file for what you'll include, then wait for my approval.
2- after writing that design blueprint, do a second pass of quality assurance on it, specifically to catch contradictions, vague instructions, risky assumptions, pathing mistakes, missing assets, and anything that could complicate the next phase, then wait for my approval.
3- once approved, write a comprehensive logic implementation blueprint for how you'll build it.
4- after writing that implementation blueprint, do a second pass of quality assurance on it, specifically to catch contradictions, vague instructions, risky assumptions, pathing mistakes, missing assets, and anything that could complicate the coding phase, then wait for my approval.
5- once approved, begin coding the whole thing.
6- after the implementation is done, do a dedicated refinement pass focused on polish rather than re-architecting.
7- use that refinement pass to catch visual imbalance, awkward spacing, weak copy tone, hierarchy issues, CTA emphasis problems, styling inconsistencies, small UX friction, and other finish-level problems that only become obvious after the build exists.
8- once the implementation and refinement passes are complete, you must bump the project version and explicitly write a log of everything that was implemented in the docs/CHANGELOG.md file.

Use Semantic Versioning (SemVer) from the start (e.g., v0.1.0).
```

## Operational Rules
- Do not skip directly to coding.
- Do not merge phase 1 and phase 2 into one approval step unless the user explicitly changes the protocol.
- Each blueprint should be written to `agentic-blueprints/` as a Markdown file.
- Do not write blueprint content directly in chat.
- Do not output large blocks of implementation code in the chat window. Write code directly to the appropriate project files, and use the chat strictly for short status updates, reasoning, and confirming completion.
- In chat, only provide a short status update, the blueprint file path in `agentic-blueprints/`, and a request for approval.
- After each blueprint is written, perform a deliberate second-pass QA review before asking for approval.
- The intent of this QA pass is to stress-test the blueprint, not just skim it.
- The QA pass should specifically look for:
  - contradictions
  - vague or underspecified directions
  - hidden implementation risks
  - risky assumptions
  - pathing / linking mistakes
  - asset or dependency gaps
  - density or scope creep that could overcomplicate the next phase
  - anything likely to cause drift, confusion, or rework later
- After that QA pass, tighten the blueprint if needed, then stop and wait for the user's approval.
- Only start implementation after the second approval.
- After implementation, perform a dedicated refinement pass before considering the work finished.
- The intent of the refinement pass is to improve the shipped experience, not to redo the strategy from scratch.
- The refinement pass should specifically look for:
  - visual polish problems
  - spacing and vertical-rhythm issues
  - awkward emphasis or hierarchy
  - copy that sounds too internal, robotic, or unnatural
  - weak CTA prominence
  - component styling mismatches
  - hero or section density that feels too cramped or too empty
  - small usability friction that only shows up once the real page exists
  - anything that makes the finished version feel less intentional than it should
- Keep refinement changes scoped to polish, clarity, and fit-and-finish unless the user explicitly asks to reopen structure or content strategy.
- Do not consider the job finished until the version has been bumped and the docs/CHANGELOG.md file has been updated. Use standard categorizations for the changelog (e.g., Added, Changed, Fixed, Removed).

## Expected Output Flow

### Phase 1
- Deliverable: Design blueprint
- Location: `agentic-blueprints/`
- Required follow-up: Perform a second-pass QA review of the design blueprint, tighten it if needed, then stop and wait for approval

### Phase 2
- Deliverable: Logic / implementation blueprint
- Location: `agentic-blueprints/`
- Required follow-up: Perform a second-pass QA review of the implementation blueprint, tighten it if needed, then stop and wait for approval

### Phase 3
- Deliverable: Actual implementation
- Required follow-up: Verify and summarize outcomes, then perform a dedicated refinement pass focused on polish and fit-and-finish

### Refinement Pass
- Deliverable: Targeted polish updates after the built version exists
- Intent: Improve clarity, visual balance, hierarchy, spacing, tone, and interaction quality without reopening the whole architecture
- Typical targets:
  - header and hero polish
  - spacing and section rhythm
  - CTA treatment
  - customer-facing copy tone
  - component consistency
  - subtle UX friction
- Final Action: Once refinement is complete, bump the project version and record all changes and implemented features in docs/CHANGELOG.md.