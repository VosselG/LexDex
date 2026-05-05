# Logic Implementation Blueprint: WPM-to-Condition Mapping

## 1. Helper Logic (`src/script.js`)

Add a new method to the `Engine` or `UI` object to resolve the visual condition:

```javascript
getVisualCondition(data) {
    // 1. Priority: Explicit condition (Trials)
    if (data.condition !== undefined) return data.condition;
    
    // 2. Secondary: Derived from WPM (Survival/Marathon)
    if (data.bestWPM !== undefined) {
        if (data.bestWPM >= 100) return 5;
        if (data.bestWPM >= 80) return 4;
        if (data.bestWPM >= 60) return 3;
        if (data.bestWPM >= 40) return 2;
        if (data.bestWPM >= 20) return 1;
        return 0;
    }
    
    // 3. Fallback: Legacy (Good)
    return 2;
}
```

## 2. UI Updates (`src/script.js`)

### 2.1 Update `UI.showEnlargedCard(w)`
Replace the manual `condition` check with the new helper:
```javascript
const data = State.library[w];
const visualCond = Engine.getVisualCondition(data);
const condClass = ` cond-${visualCond}`;
// ... apply to container.className
```

### 2.2 Update `UI.renderLibrary()`
Replace the manual `condition` check in the card generation loop:
```javascript
const data = State.library[w] || {};
const visualCond = isDiscovered ? Engine.getVisualCondition(data) : 2;
const condClass = isDiscovered ? ` cond-${visualCond}` : "";
// ... apply to div.className
```

## 3. QA Checklist
1. **Consistency:** Verify a 120 WPM Survival card shows the Mint Aura.
2. **Trials Priority:** Verify a Condition 1 (Worn) Trial card with 120 WPM (if possible) still looks Worn.
3. **Undiscovered:** Ensure grey placeholder cards do not receive condition filters.
4. **Performance:** Ensure WPM-to-Condition calculation doesn't slow down grid rendering.
