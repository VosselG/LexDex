# LexDex: Animation Re-trigger Fix Blueprint

## 1. Objective
Ensure that HUD animations (glows, pulses, flashes) trigger reliably every single time a value changes, even in rapid succession.

## 2. Investigative Findings
- **The Browser Optimization Bug:** Using `void offsetWidth` is generally effective, but when paired with heavy React-like manual DOM updates (re-rendering the entire HUD), the browser can sometimes skip the layout calculation for the class removal, seeing only the final "class added" state.
- **Single-Frame Conflict:** If `triggerFlash` is called and then a second later called again on the same element, the previous animation might still be in its "decay" phase, preventing a fresh restart.

## 3. Debug Strategy
- **Double-Buffer Reflow:** Instead of just one property access, we will use a more aggressive reset:
    1.  Remove the class.
    2.  `requestAnimationFrame` -> Remove class again (just in case).
    3.  `requestAnimationFrame` -> Add the class.
- **Refinement:** Actually, for pure performance and reliability in a game loop, the most robust way is to use a **separate Animation Element** or a **Temporary Class Wrapper**.
- **The "Clean Reset" Approach:** 
    - We will update `UI.triggerFlash` to use a slightly more deliberate timing gap using `setTimeout(..., 10)` or double `requestAnimationFrame`.

## 4. Implementation Path
1.  **Refactor `UI.triggerFlash`**:
    ```javascript
    triggerFlash(targetEl, flashClass) {
        if (!targetEl) return;
        targetEl.classList.remove(flashClass);
        // Standard reflow
        void targetEl.offsetWidth; 
        
        // Use a tiny delay to ensure the browser registers the removal
        setTimeout(() => {
            targetEl.classList.add(flashClass);
        }, 10);
    }
    ```
2.  **CSS Cleanup**: Ensure animations have `forwards` or `none` fill modes appropriately so they don't leave lingering styles that block the next trigger.

## 5. QA Pass Notes (Internal Review)
- *Risk:* `setTimeout` can be slow or jittery if the main thread is busy.
- *Resolution:* 10ms is below the threshold of one frame (16.6ms), so it should feel instantaneous to the player.
- *Risk:* Race conditions if `triggerFlash` is called twice within that 10ms.
- *Resolution:* Add a check to clear any pending timeouts on that element before starting a new one.
- *Refinement:* I will use `requestAnimationFrame` for the re-addition instead of `setTimeout` as it's more synchronized with the browser's paint cycle.
