# LexDex: Smooth Modal Transitions Blueprint

## 1. Objective
Refine the entry and exit animations for all "pop-up" UI elements (Help Modal, LexDex Library, and Enlarged Card) to feel fluid, intentional, and high-fidelity. Move from "instant pop-ins" to smoothed "ease-in/out" transitions.

## 2. Interaction Design
- **Entry Animation (Ease In):**
    - **Scale:** Start at `0.9` or `0.95` and animate to `1.0`.
    - **Opacity:** Fade from `0` to `1`.
    - **Backdrop:** The blurred backdrop should fade in simultaneously.
- **Exit Animation (Ease Out):**
    - **Scale:** Animate from `1.0` down to `0.9` or `0.95`.
    - **Opacity:** Fade from `1` to `0`.
    - **Backdrop:** Fade out simultaneously.
- **Curve:** Use a custom `cubic-bezier(0.34, 1.56, 0.64, 1)` for a slight "overshoot" effect on entry, making it feel springy and alive.

## 3. Implementation Strategy
To avoid "fighting" between JavaScript `display: none` and CSS animations, we will refactor the modals to use the `opacity` and `visibility` approach.

### A. CSS Updates (`style.css`)
- Define a base `.modal-overlay` class for all pop-ups.
- Use `opacity: 0`, `visibility: hidden`, and `pointer-events: none` as the default state.
- Define an `.active` class: `opacity: 1`, `visibility: visible`, `pointer-events: auto`.
- Apply `transition: opacity 0.3s ease, visibility 0.3s, transform 0.3s cubic-bezier(...)`.
- The inner "cards" (`#help-card`, `#library-panel`, etc.) will have their own transform transitions for scaling.

### B. JS Updates (`src/script.js`)
- Update `UI.showHelp`, `UI.hideHelp`, `UI.toggleLibrary`, etc.
- Instead of setting `style.display = 'flex'/'none'`, toggle the `.active` class on the overlay.
- This allows CSS to handle both the opening and closing transitions gracefully.

## 4. Components to Refactor
1.  **Help Modal:** (`#help-modal` / `#help-card`)
2.  **LexDex Library:** (`#library-modal` / `#library-panel`)
3.  **Enlarged Card:** (`#enlarged-card-overlay` / `#enlarged-card-container`)

## 5. QA Pass Notes (Internal Review)
- *Risk:* `visibility: hidden` might not properly stop interactions if not paired with `pointer-events: none`.
- *Resolution:* Combine all three (`opacity`, `visibility`, `pointer-events`) to ensure a completely inert state when closed.
- *Risk:* Initial page load might show the modals briefly.
- *Resolution:* Ensure the CSS default state is explicitly set and loaded before any JS logic triggers.
- *Refinement:* Use `transform: scale(0.95)` for the card contents to keep the "pop" subtle but professional.
