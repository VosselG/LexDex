# LexDex: Help Modal Redesign Blueprint

## 1. Objective
Redesign the "How LexDex Works" modal to make it visually engaging, easier to digest, and less overwhelming for new players. Move away from a dense bulleted list and adopt a more structured, icon-driven, and spaced-out layout using CSS Grid.

## 2. Layout Structure
The modal will use a CSS Grid layout for clear visual separation:
- **Header:** Clean title ("How LexDex Works") with an absolute positioned 'X' close button in the top right.
- **Top Row (Full Width) - Core Loop:** A prominent, centralized explanation of the main mechanic (Target WPM + Accuracy).
- **Bottom Left Column - Game Modes:** A stacked list of the three modes.
- **Bottom Right Column - The LexDex:** A stacked list explaining card collection mechanics.

## 3. Visual Design & CSS Changes
*   **Grid Layout:** `#help-card` will become a flex column container, and the content inside will use a 2-column grid for desktop, stacking gracefully to 1 column on smaller screens.
*   **Icons:** We will leverage the `Material Symbols Outlined` font (e.g., `track_changes` for goal, `favorite` for survival, `star` for rarity). **No emojis** to keep the sleek aesthetic.
*   **Typography:** Key terms (like "Target WPM") will be highlighted in `--success-color` or `--correct-color`.
*   **Card Styling:** Add subtle backgrounds (`rgba(255,255,255,0.05)`) and border-radius to the inner grid items to create "info cards" within the modal.

## 4. Copy Updates
*   **The Core Loop:**
    *   `track_changes` **Hit the Target:** Type the word to land within the target WPM window. It's about rhythm, not raw speed.
    *   `keyboard` **Accuracy Matters:** Mistakes turn the cursor red. You must fix them to continue.
*   **The Modes:**
    *   `favorite` **Survival:** Endless runs. Missing the target WPM or skipping a word costs a heart.
    *   `military_tech` **Trials:** Master a single word by clearing it across 5 increasing difficulty levels.
    *   `timer` **Marathon:** Clear as many words as possible before the clock runs out.
*   **The Collection:**
    *   `star` **Rarity:** Longer, complex words have more stars.
    *   `diamond` **Condition:** In Trials, clearing levels on your first try earns a better card condition (up to Mint!).

## 5. Implementation Path
1.  Update `#help-card` HTML structure in `index.html`. Add the Material Symbols.
2.  Add CSS Grid classes and styling to `style.css`.
3.  Ensure the grid collapses to a single column on mobile (max-width: 600px).