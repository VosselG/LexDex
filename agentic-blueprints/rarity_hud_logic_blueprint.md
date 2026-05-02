# Logic Implementation Blueprint: Dynamic Rarity HUD Coloring (v0.6.1)

## 1. Overview
This blueprint details the technical implementation of dynamic coloring for the rarity display in the game HUD. We will add specific CSS classes for each rarity tier and update the rendering logic in `script.js` to apply them.

## 2. CSS Updates (`style.css`)
We will add five new classes to handle the HUD rarity coloring. These match the colors used in the LexDex cards.

```css
/* HUD Rarity Coloring */
.hud-rarity-1 { color: #aaaaaa; } /* Common */
.hud-rarity-2 { color: #4caf50; } /* Uncommon */
.hud-rarity-3 { color: #2196f3; } /* Rare */
.hud-rarity-4 { 
    color: #9c27b0; 
    text-shadow: 0 0 5px rgba(156, 39, 176, 0.4); 
} /* Epic */
.hud-rarity-5 { 
    color: var(--success-color); 
    text-shadow: 0 0 8px rgba(255, 215, 0, 0.6); 
} /* Legendary */
```

## 3. JavaScript Updates (`script.js`)

### 3.1 Update `UI.renderHUD()`
We will modify the end of the `renderHUD` function to handle class switching.

```javascript
renderHUD() {
    // ... existing mode-specific logic ...

    const rarity = Engine.getWordRarity(State.word);
    
    // Update text content
    this.elements.rarityDisplay.textContent = `${rarity.label} ${"★".repeat(rarity.stars)}`;
    
    // Update dynamic coloring
    this.elements.rarityDisplay.className = ""; // Reset old classes
    this.elements.rarityDisplay.classList.add(`hud-rarity-${rarity.stars}`);
}
```

## 4. Deep QA Review (Protocol Second Pass)

- **Risk (Class Reset):**
    - *Risk:* If we use `this.elements.rarityDisplay.className = "";`, will we accidentally remove the base layout styling?
    - *Refinement:* Looking at the current `style.css`, `#rarity-display` is an ID selector for layout, not a class. Therefore, clearing `className` is completely safe as it won't affect the ID-based layout rules.
- **Risk (Visibility):**
    - *Risk:* Common words (Gray) might be too hard to see against the black background at 0.4 opacity.
    - *Refinement:* I've set the Common color to `#aaaaaa` (slightly brighter than the default target color) to ensure it remains legible.
- **Risk (Consistency):**
    - *Risk:* Does the rarity update when a new word is picked?
    - *Refinement:* Yes, `startNewRoom()` calls `UI.renderHUD()`, and `setMode()` also calls `startNewRoom()`. The coloring will stay perfectly in sync with the current word.

## 5. Execution Steps
1. Add the `.hud-rarity-*` classes to `style.css`.
2. Update the `UI.renderHUD()` method in `script.js` to apply the classes based on `rarity.stars`.
3. Verify the "Legendary" glow effect by cycling words until a 10+ letter word appears.
