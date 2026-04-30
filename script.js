/**
 * LexDex - Scalable Logic Implementation
 */

// 1. Configuration
const Config = {
    words: ["focus", "rhythm", "steady", "precise", "master", "velocity", "control", "balance"],
    levels: {
        1: { min: 20, max: 30 },
        2: { min: 40, max: 50 },
        3: { min: 60, max: 70 },
        4: { min: 80, max: 90 },
        5: { min: 100, max: 110 }
    }
};

// 2. State Management
const State = {
    wordIndex: 0,
    level: 1,
    userInput: "",
    startTime: null,
    isComplete: false,
    
    resetInput() {
        this.userInput = "";
        this.startTime = null;
        this.isComplete = false;
    },

    getCurrentWord() {
        return Config.words[this.wordIndex];
    },

    getTargetRange() {
        return Config.levels[this.level];
    }
};

// 3. Engine (Logic)
const Engine = {
    calculateWPM(charCount, timeMs) {
        if (timeMs === 0) return 0;
        const minutes = timeMs / 60000;
        const words = charCount / 5;
        return Math.round((words / minutes) * 10) / 10;
    },

    validateKey(key, currentWord, userInput) {
        // Only allow single characters
        if (key.length !== 1) return userInput;

        const expectedChar = currentWord[userInput.length];
        if (key === expectedChar) {
            return userInput + key;
        }
        
        return null; // Indicate error
    },

    checkSuccess(wpm, range) {
        return wpm >= range.min && wpm <= range.max;
    }
};

// 4. UI (Renderer)
const UI = {
    elements: {
        typed: document.getElementById("typed-chars"),
        remaining: document.getElementById("remaining-chars"),
        feedback: document.getElementById("feedback-display"),
        level: document.getElementById("level-display"),
        target: document.getElementById("target-display"),
        wordDisplay: document.getElementById("word-display")
    },

    render() {
        const word = State.getCurrentWord();
        const input = State.userInput;
        
        let typedHTML = "";
        for (let i = 0; i < input.length; i++) {
            const isCorrect = input[i] === word[i];
            typedHTML += `<span class="${isCorrect ? '' : 'char-error'}">${input[i]}</span>`;
        }
        
        this.elements.typed.innerHTML = typedHTML;
        
        // Block Cursor: Highlight the next character
        const cursorEl = document.getElementById("cursor");
        if (input.length < word.length) {
            const nextChar = word[input.length];
            const remaining = word.slice(input.length + 1);
            cursorEl.textContent = nextChar;
            cursorEl.style.display = "inline-flex";
            this.elements.remaining.textContent = remaining;
        } else {
            cursorEl.textContent = "";
            cursorEl.style.display = "none";
            this.elements.remaining.textContent = "";
        }
        
        const range = State.getTargetRange();
        this.elements.level.textContent = `Level ${State.level}/5`;
        this.elements.target.textContent = `Target: ${range.min}-${range.max} WPM`;
    },

    showFeedback(message, isSuccess, isError = false) {
        if (message) this.elements.feedback.textContent = message;
        
        if (isSuccess) {
            this.elements.wordDisplay.classList.add("success-flash");
            setTimeout(() => this.elements.wordDisplay.classList.remove("success-flash"), 500);
        } else {
            this.elements.wordDisplay.classList.add("shake");
            if (isError) {
                const cursorEl = document.getElementById("cursor");
                cursorEl.classList.add("cursor-error");
                setTimeout(() => {
                    cursorEl.classList.remove("cursor-error");
                    this.elements.wordDisplay.classList.remove("shake");
                }, 400);
            } else {
                setTimeout(() => this.elements.wordDisplay.classList.remove("shake"), 400);
            }
        }
    },

    clearFeedback() {
        this.elements.feedback.textContent = "";
    }
};

// 5. App Controller
const App = {
    init() {
        window.addEventListener("keydown", (e) => this.handleInput(e));
        UI.render();
    },

    handleInput(e) {
        if (State.isComplete) return;

        const currentWord = State.getCurrentWord();
        
        // Start timer on first key
        if (!State.startTime && e.key.length === 1) {
            State.startTime = Date.now();
            UI.clearFeedback();
        }

        const newInput = Engine.validateKey(e.key, currentWord, State.userInput);
        
        if (newInput === null) {
            UI.showFeedback("", false, true); // Shake and red cursor
            return;
        }
        
        // Prevent typing beyond word length
        if (newInput.length > currentWord.length) return;
        
        State.userInput = newInput;
        UI.render();

        // Check completion
        if (State.userInput === currentWord) {
            this.completeSession();
        }
    },

    completeSession() {
        State.isComplete = true;
        const endTime = Date.now();
        const duration = endTime - State.startTime;
        const wpm = Engine.calculateWPM(State.getCurrentWord().length, duration);
        const range = State.getTargetRange();

        if (Engine.checkSuccess(wpm, range)) {
            UI.showFeedback(`Success! ${wpm} WPM`, true);
            this.advance();
        } else {
            const error = wpm < range.min ? "Too Slow" : "Too Fast";
            UI.showFeedback(`${error}: ${wpm} WPM`, false);
            setTimeout(() => {
                State.resetInput();
                UI.render();
            }, 1000);
        }
    },

    advance() {
        setTimeout(() => {
            if (State.level < 5) {
                State.level++;
            } else {
                State.level = 1;
                State.wordIndex = (State.wordIndex + 1) % Config.words.length;
            }
            State.resetInput();
            UI.render();
        }, 1000);
    }
};

// Start the app
App.init();
