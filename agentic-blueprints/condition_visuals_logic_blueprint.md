# Logic Implementation Blueprint: Trials Card Condition Visuals (Material Integrity)

## 1. CSS Structure (`style.css`)

### 1.1 Base Card Adjustments
Update the base `.library-card` to support the new layering and transitions.
- Add `transition: border-radius 0.3s, filter 0.3s;`.
- Ensure `overflow: hidden` is active to clip the condition overlays.

### 1.2 Condition Tier Classes
Define the geometric and filter-based properties for each tier.
```css
/* Geometry & Ink Integrity */
.cond-0 { border-radius: 20px !important; filter: saturate(0.5) contrast(0.8) brightness(0.9); }
.cond-1 { border-radius: 12px !important; filter: saturate(0.7) contrast(0.9); }
.cond-2 { border-radius: 6px !important; } /* Baseline */
.cond-3 { border-radius: 4px !important; filter: saturate(1.1); }
.cond-4 { border-radius: 2px !important; filter: saturate(1.2) contrast(1.1); }
.cond-5 { border-radius: 0px !important; filter: saturate(1.3) contrast(1.15); }
```

### 1.3 Surface Finish Overlays (`.card-finish`)
A new element will be injected into every card to handle scuffs and glints.
```css
.card-finish {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 4; /* Sits above definition/content but potentially below holographic ::after */
    border-radius: inherit;
    overflow: hidden;
}

/* Tier 0-1: Scuffed Texture */
.cond-0 .card-finish, .cond-1 .card-finish {
    opacity: 0.15;
    background-image: repeating-linear-gradient(
        13deg,
        transparent,
        transparent 2px,
        rgba(255, 255, 255, 0.4) 2px,
        rgba(255, 255, 255, 0.4) 3px
    );
}

/* Tier 5: Liquid Gloss Glint */
.cond-5 .card-finish::after {
    content: "";
    position: absolute;
    top: -150%;
    left: -150%;
    width: 400%;
    height: 400%;
    background: linear-gradient(
        115deg,
        transparent 40%,
        rgba(255, 255, 255, 0.4) 45%,
        rgba(255, 255, 255, 0.6) 50%,
        rgba(255, 255, 255, 0.4) 55%,
        transparent 60%
    );
    transform: rotate(0deg);
    animation: glint-sweep 6s infinite ease-in-out;
    mix-blend-mode: soft-light;
}

@keyframes glint-sweep {
    0% { transform: translate(-20%, -20%) rotate(0deg); }
    15%, 100% { transform: translate(20%, 20%) rotate(0deg); }
}
```

## 2. JavaScript Logic (`src/script.js`)

### 2.1 Updating Card Generation
The `UI.renderLibrary` and `UI.showEnlargedCard` functions must be updated to inject the `.card-finish` element and apply the `.cond-X` class.

**Modified logic for `UI.renderLibrary`:**
```javascript
// Inside the card generation loop:
const cond = data.condition !== undefined ? data.condition : 2; // Default to Good (2) for legacy
const condClass = isDiscovered ? ` cond-${cond}` : "";

div.className = `library-card mini-card rarity-${rarity.stars}${isDiscovered ? "" : " undiscovered"}${condClass}`;
div.innerHTML = `
    <div class="card-finish"></div>
    <div class="card-word">${w}</div>
`;
```

**Modified logic for `UI.showEnlargedCard`:**
```javascript
const cond = data.condition !== undefined ? data.condition : 2;
const condClass = ` cond-${cond}`;

container.className = `library-card rarity-${rarity.stars}${condClass}`;
container.innerHTML = `
    <div class="card-finish"></div>
    <div class="card-header">...</div>
    ...
`;
```

## 3. Implementation Steps

1.  **CSS:** Add the new `.cond-X`, `.card-finish`, and `@keyframes` rules to `style.css`.
2.  **JS (Grid):** Modify `UI.renderLibrary` to include the `condClass` and the `<div class="card-finish"></div>` element.
3.  **JS (Enlarged):** Modify `UI.showEnlargedCard` to include the `condClass` and the `<div class="card-finish"></div>` element.
4.  **JS (Result):** Ensure any card preview shown in the result screen (if applicable) also respects these classes.

## 4. Integration with Rarity
- Since `.card-finish` has `z-index: 4`, it sits above the main content (`z-index: 3`).
- Rarity holographic effects currently use `::after` on `.library-card` with `z-index: 2`. I will need to check if the glint should be above or below the holo. 
- *Decision:* The glint should be the absolute top layer (except for UI interaction) to simulate the "protective case" or "glossy finish." I will set `.card-finish` to `z-index: 10` inside the library card context.

## 5. QA Review & Refinements (Second Pass)

### 5.1 Z-Index Conflict & Stacking Context
- **Risk:** Existing Rarity holographic effects use `::before` and `::after` on `.library-card`. If `.card-finish` has `z-index: 10`, it might block the holographic colors or make them look muddy if the glint is too opaque.
- **Refinement:** The glint uses `mix-blend-mode: soft-light` and the scuffs use `opacity: 0.15`. This ensures the underlying rarity colors and holographic effects remain visible. I will also explicitly set `z-index: 5` on the existing `.library-card::after` rarity overlays if they appear blocked during implementation.

### 5.2 Performance of Glint Animation
- **Risk:** Having 100+ cards in the LexDex grid all running a 6s infinite glint animation might cause frame drops on low-end devices.
- **Refinement:** I will only apply the glint animation to the `.cond-5` cards. Additionally, I will add `will-change: transform` to the glint sweep to promote it to its own GPU layer. I will also consider using an intersection observer or simple CSS `:hover` logic if performance becomes an issue, but for now, the 15% duty cycle (1s sweep, 5s pause) in the animation should be safe.

### 5.3 `!important` Flags on Border-Radius
- **Risk:** Overuse of `!important` can make future styling difficult.
- **Refinement:** The `!important` flags are necessary here because the `.library-card` class is applied to multiple types of cards (Mini, Enlarged) which might have their own radius rules. This ensures the *Condition* is always the supreme ruler of the card's geometry.

### 5.4 Legacy Data Logic
- **Risk:** If `data.condition` is `0`, the logic `data.condition || 2` would return `2`, incorrectly making Poor cards look Good.
- **Refinement:** I will use the nullish coalescing operator or an explicit `undefined` check: `const cond = (data.condition !== undefined) ? data.condition : 2;`. *Note: I already included this in the blueprint logic.*

### 5.5 Animation Timing
- **Risk:** 6s might be too frequent or too slow.
- **Refinement:** I will tune the animation to have a long "rest" period so the screen isn't constantly flashing. (1s active, 5s rest).
