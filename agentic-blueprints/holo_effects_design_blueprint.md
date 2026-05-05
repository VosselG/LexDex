# Holographic Rarity Effects Design Blueprint

## Objective
Implement dynamic, mouse-reactive CSS effects for discovered library cards in LexDex, escalating in visual complexity based on the card's rarity to simulate physical trading card aesthetics (Foil, Secret Rare, Ghost/God).

## Context & Architecture
We already export `--mouse-x` and `--mouse-y` coordinates to the `.library-card` elements during interaction. We will use the `::after` pseudo-element on the cards to act as an overlay "glass" or "foil" layer. This layer will use complex `background-image` compositions, `mix-blend-mode`, and `background-position` mathematically tied to the mouse coordinates to create shifting holographic sheens.

### Prerequisites
- **Target:** `.library-card`
- **Updates:** Must add `position: relative;` and `overflow: hidden;` so the overlay layers are strictly contained within the card's rounded borders.

## 1. The Rarity Tiers

### Tier 1: Common (Rarity 1) & Uncommon (Rarity 2)
- **Effect:** Matte Finish. 
- **Implementation:** No `::after` layer required. They retain the subtle base gradient shifting already implemented. It feels clean and solid.

### Tier 2: Rare (Rarity 3)
- **Effect:** Standard Foil / Holo Gloss.
- **Implementation:** 
  - A diagonal, semi-transparent white/glass `linear-gradient` sweep.
  - `mix-blend-mode: overlay` or `soft-light`.
  - As the mouse moves, the shiny diagonal bar sweeps cleanly across the card's dark blue background.

### Tier 3: Epic (Rarity 4)
- **Effect:** Secret Rare / Prismatic.
- **Implementation:**
  - A `repeating-linear-gradient` using a rainbow of colors at low opacity.
  - `mix-blend-mode: color-dodge`.
  - The background size is significantly scaled up (e.g., 300%). As the mouse tracks, it creates an "oil-slick" or prismatic holographic reflection that dances across the purple background.

### Tier 4: Legendary (Rarity 5)
- **Effect:** Ghost / God / Cosmic Foil.
- **Implementation:**
  - Multiple `radial-gradient` "dots" to simulate a shattered glass or cosmic glitter texture, combined with a strong golden diagonal sweep.
  - Each layer of glitter moves at a slightly different speed (e.g., `calc(var(--mouse-x) * 1.5)` vs `* -0.5`) creating an extreme parallax/shimmering glitter effect.
  - `mix-blend-mode: color-dodge` to intensely catch the light against the dark gold background.

## Quality Assurance & Performance
- **Performance:** These effects are purely CSS-driven and utilize hardware-accelerated properties. `pointer-events: none` will be applied to all `::after` elements so they do not block clicks.
- **Undiscovered Cards:** We must ensure the `:not(.undiscovered)` selector is used, or the effects are only applied to `.rarity-X` when it lacks the `.undiscovered` class, so undiscovered cards remain flat matte gray placeholders.