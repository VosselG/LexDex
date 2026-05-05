# Holographic Rarity Effects Implementation Blueprint

## Objective
Implement the exact CSS definitions needed in `lexdex/style.css` to bring the Foil, Secret Rare, and Ghost/God holographic effects to life.

## 1. Prerequisites (`.library-card`)
- **Target Location:** Inside the `.library-card` block in `style.css`.
- **Change:** Add `position: relative;` and `overflow: hidden;`. This is critical to ensure the holographic `::after` layers do not spill out of the card's rounded boundaries.

## 2. Global Overlay Base
- **Target:** Create a new CSS block `.library-card:not(.undiscovered)::after`
- **Rules:**
  ```css
  .library-card:not(.undiscovered)::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none; /* Prevent blocking clicks */
      z-index: 2; /* Sit above the card background but under text if possible (text might need relative positioning if it gets obscured) */
      opacity: 0;
      transition: opacity 0.3s;
  }
  .library-card:not(.undiscovered):hover::after {
      opacity: 1; /* Only show the holo effect when actively hovering/tilting */
  }
  ```
  *(Note: To ensure text is readable above the foil, we will add `position: relative; z-index: 3;` to `.card-header`, `.card-def`, and `.card-footer`.)*

## 3. Rarity 3: Rare (Standard Foil)
- **Target:** `.library-card.rarity-3:not(.undiscovered)::after`
- **Rules:**
  ```css
  .library-card.rarity-3:not(.undiscovered)::after {
      background-image: linear-gradient(
          115deg, 
          transparent 20%, 
          rgba(255, 255, 255, 0.4) 45%, 
          rgba(255, 255, 255, 0.6) 50%, 
          rgba(255, 255, 255, 0.4) 55%, 
          transparent 80%
      );
      mix-blend-mode: overlay;
      background-size: 200% 200%;
      background-position: var(--mouse-x, 50%) var(--mouse-y, 50%);
  }
  ```

## 4. Rarity 4: Epic (Secret Rare / Prismatic)
- **Target:** `.library-card.rarity-4:not(.undiscovered)::after`
- **Rules:**
  ```css
  .library-card.rarity-4:not(.undiscovered)::after {
      background-image: repeating-linear-gradient(
          135deg, 
          rgba(255, 0, 128, 0.15) 0%, 
          rgba(0, 255, 128, 0.15) 10%, 
          rgba(0, 128, 255, 0.15) 20%, 
          rgba(255, 128, 0, 0.15) 30%, 
          rgba(255, 0, 128, 0.15) 40%
      ),
      linear-gradient(
          115deg, 
          transparent 20%, 
          rgba(255, 255, 255, 0.5) 50%, 
          transparent 80%
      );
      mix-blend-mode: color-dodge;
      background-size: 300% 300%, 200% 200%;
      background-position: calc(var(--mouse-x) * 1.5) calc(var(--mouse-y) * 1.5), var(--mouse-x, 50%) var(--mouse-y, 50%);
  }
  ```

## 5. Rarity 5: Legendary (Ghost / God / Cosmic)
- **Target:** `.library-card.rarity-5:not(.undiscovered)::after`
- **Rules:**
  ```css
  .library-card.rarity-5:not(.undiscovered)::after {
      /* Create a multi-layered starfield/glitter effect using radial gradients */
      background-image: 
          radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.8) 1px, transparent 2px),
          radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.9) 1px, transparent 2px),
          radial-gradient(circle at 80% 30%, rgba(255, 215, 0, 0.7) 2px, transparent 3px),
          radial-gradient(circle at 10% 20%, rgba(255, 255, 255, 0.6) 1px, transparent 2px),
          radial-gradient(circle at 90% 90%, rgba(255, 215, 0, 0.8) 1px, transparent 2px),
          linear-gradient(
              115deg, 
              transparent 20%, 
              rgba(255, 215, 0, 0.4) 50%, 
              transparent 80%
          );
      mix-blend-mode: color-dodge;
      /* Different sizes and extreme parallax scaling based on mouse-x/y to make it shimmer violently */
      background-size: 20px 20px, 35px 35px, 50px 50px, 15px 15px, 25px 25px, 200% 200%;
      background-position: 
          calc(var(--mouse-x) * 2) calc(var(--mouse-y) * 2),
          calc(var(--mouse-x) * -1.5) calc(var(--mouse-y) * 1.5),
          calc(var(--mouse-x) * 1) calc(var(--mouse-y) * -1),
          calc(var(--mouse-x) * 3) calc(var(--mouse-y) * 3),
          calc(var(--mouse-x) * -2) calc(var(--mouse-y) * -2),
          var(--mouse-x, 50%) var(--mouse-y, 50%);
  }
  ```

## Quality Assurance & Risk Review
- **Text Readability:** The `color-dodge` blend mode can be extremely bright. To ensure the white/gold text remains readable on Epic and Legendary cards, I have mandated adding `position: relative; z-index: 3;` to the card contents (`.card-header`, `.card-def`, `.card-footer`, and `.mini-card .card-word`). This will pop the text *above* the foil layer.
- **Undiscovered Targeting:** The `:not(.undiscovered)` pseudo-class ensures we don't accidentally turn the gray, blank placeholder cards into shiny ghost foils.