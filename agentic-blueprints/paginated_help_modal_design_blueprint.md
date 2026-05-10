# Paginated Help Modal Design Blueprint

## 1. Core Concept & Identity
- **Name:** Paginated Help Modal
- **Objective:** Convert the current scrolling "How LexDex Works" modal into a clean, paginated "onboarding" style experience (Next, Next, Finish) to eliminate vertical scrolling.
- **Layout:** A two-column modal.
  - **Left Column:** The instructional text, divided into distinct "pages" or "steps".
  - **Right Column:** The interactive example card, permanently visible across all pages.
  - **Footer:** Navigation controls ("Back", "Next"/"Finish") and pagination dots.

## 2. Visual Aesthetics & UI Integration
- **Pages Structure:**
  - **Page 1: The Basics:** Explains typing and capturing words.
  - **Page 2: Game Modes:** Briefly describes Daily, Survival, Trials, and Marathon. "First attempt of the day" for Daily will be unbolded per user request.
  - **Page 3: Rarity:** Explains word length and stars.
  - **Page 4: Condition:** Explains how clearing levels on the first try or getting high WPM improves the card's condition.
- **Contextual Card Reactions:**
  - The right-side example card will dynamically react based on the current page to reinforce learning.
  - *Page 3 (Rarity):* The card will cycle through star tiers (Common to Legendary) using a CSS or JS interval to show the dynamic coloring.
  - *Page 4 (Condition):* The card will cycle through condition states (Worn, Good, Mint, etc.).
- **Transitions:** Smooth fade-ins/outs between text pages to maintain the polished feel of the application.

## 3. Interaction Model
- **Navigation:** Buttons to navigate previous/next. A "Finish" button on the final page closes the modal.
- **State Management:** A simple `currentHelpPage` variable in the `UI` state to track which page is active.
- **Resilience:** The card remains interactable (tiltable) on all pages.

## 4. Risks, Assumptions & QA Considerations
- **Risk:** Modal height variations. 
  - *Mitigation:* We will set a fixed minimum height for the left text container so the modal doesn't jump in size between pages.
- **Risk:** Active intervals for card cycling (Rarity/Condition) continuing after the modal closes.
  - *Mitigation:* Ensure `hideHelp()` clears any active demonstration intervals.
- **Responsiveness:** On narrow mobile screens, the two-column layout might be squished. 
  - *Mitigation:* Use a media query to stack the layout on mobile (Card on top or hidden, Text below).

## 5. Scope
This phase defines the structural and visual redesign of the Help Modal.

---
**Status:** Awaiting User Approval (Phase 1).