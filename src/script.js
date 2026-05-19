/**
 * LexDex - Script Injection Database Logic
 */

// 1. Configuration
const Config = {
    dictionary: [],
    masteryLevels: {
        1: { min: 20, max: 40 },
        2: { min: 40, max: 60 },
        3: { min: 60, max: 80 },
        4: { min: 80, max: 100 },
        5: { min: 100, max: 120 }
    },
    antiExploit: {
        nearEndProgressThreshold: 0.8,
        nearEndMinSamples: 2,
        nearEndIdleTargetMultiplier: 1.8,
        nearEndIdleCadenceMultiplier: 2.8,
        nearEndMinIdleMs: 650,
        nearEndMaxIdleMs: 1800,
        perfectMinIntervals: 2,
        perfectMaxAverageDeviation: 0.65,
        perfectMaxIntervalMultiplier: 2.1
    }
};

// 2. State Management
const State = {
    currentMode: "daily",
    timeoutId: null,
    masteryLevel: 1,

    room: 1,
    hearts: 3,
    targetWPM: 20,
    successWindow: 7,
    
    word: "",
    userInput: "",
    startTime: null,
    isComplete: false,
    animationFrameId: null,
    
    isResultScreen: false,
    lastResult: null,
    isLibraryOpen: false,
    isHelpOpen: false,
    isStartGateOpen: false,
    library: {},

    firstTryCount: 0,
    hasFailedCurrentLevel: false,
    lastCorrectKeyAt: null,
    keyIntervalsMs: [],

    marathonEndTime: 0,
    currentWordAttempts: 1,
    wordsCleared: 0,
    practiceCleared: 0,
    runStartMs: 0,
    marathonLoopId: null,
    perfectsScored: 0,
    trialsSkips: 5,

    resetRun() {
        this.room = 1;
        this.hearts = 3;
        this.perfectsScored = 0;
        this.practiceCleared = 0;
        
        if (this.currentMode === "practice") {
            this.loadPracticeState();
        } else {
            this.targetWPM = 20;
            this.successWindow = this.currentMode === "survival"
                ? 10
                : (this.currentMode === "marathon" ? 10 : 5);
        }
    },

    resetTyping() {
        this.userInput = "";
        this.startTime = null;
        this.isComplete = false;
        this.lastCorrectKeyAt = null;
        this.keyIntervalsMs = [];
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    },

    loadLibrary() {
        const key = `lexdex_library_${this.currentMode}`;
        
        if (this.currentMode === "survival" && !localStorage.getItem(key)) {
            const legacy = localStorage.getItem('lexdex_library');
            if (legacy) {
                localStorage.setItem(key, legacy);
                localStorage.removeItem('lexdex_library');
            }
        }

        const saved = localStorage.getItem(key);
        if (saved) {
            try {
                this.library = JSON.parse(saved);
            } catch(e) {
                this.library = {};
            }
        } else {
            this.library = {};
        }
    },

    saveLibrary() {
        const key = `lexdex_library_${this.currentMode}`;
        localStorage.setItem(key, JSON.stringify(this.library));
    },

    saveTrialsState() {
        if (this.currentMode !== "trials") return;
        localStorage.setItem("lexdex_trials_state", JSON.stringify({
            word: this.word,
            masteryLevel: this.masteryLevel,
            firstTryCount: this.firstTryCount,
            hasFailedCurrentLevel: this.hasFailedCurrentLevel
        }));
    },

    loadTrialsState() {
        const saved = localStorage.getItem("lexdex_trials_state");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.word) {
                    this.word = parsed.word;
                    this.masteryLevel = parsed.masteryLevel || 1;
                    this.firstTryCount = parsed.firstTryCount || 0;
                    this.hasFailedCurrentLevel = !!parsed.hasFailedCurrentLevel;
                    return true;
                }
            } catch(e) {}
        }
        return false;
    },

    saveDailyState() {
        if (this.currentMode !== "daily") return;
        const dateString = new Date().toLocaleDateString('en-CA');
        localStorage.setItem("lexdex_daily_state", JSON.stringify({
            date: dateString,
            masteryLevel: this.masteryLevel,
            firstTryCount: this.firstTryCount,
            hasFailedCurrentLevel: this.hasFailedCurrentLevel,
            completed: this.dailyCompleted || false
        }));
    },

    loadDailyState() {
        const saved = localStorage.getItem("lexdex_daily_state");
        const todayString = new Date().toLocaleDateString('en-CA');
        this.word = Engine.getDailyWord();
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.date === todayString) {
                    this.masteryLevel = parsed.masteryLevel || 1;
                    this.firstTryCount = parsed.firstTryCount || 0;
                    this.hasFailedCurrentLevel = !!parsed.hasFailedCurrentLevel;
                    this.dailyCompleted = !!parsed.completed;
                    return true;
                }
            } catch(e) {}
        }
        // New day or first time
        this.masteryLevel = 1;
        this.firstTryCount = 0;
        this.hasFailedCurrentLevel = false;
        this.dailyCompleted = false;
        return false;
    },

    savePracticeState() {
        if (this.currentMode !== "practice") return;
        localStorage.setItem("lexdex_practice_state", JSON.stringify({
            targetWPM: this.targetWPM,
            successWindow: this.successWindow
        }));
    },

    loadPracticeState() {
        const saved = localStorage.getItem("lexdex_practice_state");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.targetWPM && parsed.successWindow) {
                    this.targetWPM = parsed.targetWPM;
                    this.successWindow = parsed.successWindow;
                    return true;
                }
            } catch(e) {}
        }
        this.targetWPM = 20;
        this.successWindow = 5;
        return false;
    }
};

// 3. Engine (Logic)
const Engine = {
    loadDictionary() {
        if (window.LEXDEX_DATABASE && Array.isArray(window.LEXDEX_DATABASE)) {
            console.log("LEXDEX: External database injected successfully.");
            Config.dictionary = window.LEXDEX_DATABASE.map(item => ({ 
                word: item.w, 
                def: item.d 
            }));
        } else {
            console.warn("LEXDEX: External database not found. Using internal fallback.");
            Config.dictionary = [
                { word: "is", def: "(v.) Third person singular present of be." },
                { word: "zen", def: "(n.) A state of focus or total togetherness." },
                { word: "flow", def: "(n.) The action or fact of moving along in a steady, continuous stream." },
                { word: "tempo", def: "(n.) The rate or speed of motion or activity; pace." },
                { word: "rhythm", def: "(n.) A strong, regular, repeated pattern of movement or sound." },
                { word: "strike", def: "(v.) Hit forcibly and deliberately." },
                { word: "precise", def: "(adj.) Marked by exactness and accuracy of expression or detail." },
                { word: "balance", def: "(n.) An even distribution of weight enabling someone or something to remain upright and steady." },
                { word: "velocity", def: "(n.) The speed of something in a given direction." },
                { word: "momentum", def: "(n.) The quantity of motion of a moving body, measured as a product of its mass and velocity." },
                { word: "ephemeral", def: "(adj.) Lasting for a very short time." },
                { word: "equilibrium", def: "(n.) A state in which opposing forces or influences are balanced." },
                { word: "serendipity", def: "(n.) The occurrence and development of events by chance in a happy or beneficial way." },
                { word: "luminescence", def: "(n.) The emission of light by a substance that has not been heated." },
                { word: "quintessential", def: "(adj.) Representing the most perfect or typical example of a quality or class." },
                { word: "apex", def: "(n.) The top or highest part of something, especially one forming a point." },
                { word: "zenith", def: "(n.) The time at which something is most powerful or successful." },
                { word: "nadir", def: "(n.) The lowest point in the fortunes of a person or organization." },
                { word: "peak", def: "(n.) The pointed top of a mountain; the highest point." },
                { word: "crest", def: "(n.) The top of something, especially a mountain or hill." },
                { word: "crown", def: "(n.) The highest part of something; a culmination." },
                { word: "summit", def: "(n.) The highest point of a hill or mountain." },
                { word: "vertex", def: "(n.) The highest point; the top or apex." },
                { word: "focus", def: "(n.) The center of interest or activity." },
                { word: "steady", def: "(adj.) Firmly placed or fixed; not subject to change." },
                { word: "master", def: "(n.) A skilled practitioner of a particular art or activity." },
                { word: "control", def: "(n.) The power to influence or direct people's behavior or the course of events." },
                { word: "swift", def: "(adj.) Happening quickly or promptly." },
                { word: "accurate", def: "(adj.) Correct in all details; exact." },
                { word: "drift", def: "(v.) Be carried slowly by a current of air or water." },
                { word: "surge", def: "(n.) A sudden powerful forward or upward movement." },
                { word: "phase", def: "(n.) A distinct period or stage in a process of change." },
                { word: "shift", def: "(v.) Move or cause to move from one place to another." },
                { word: "glide", def: "(v.) Move with a smooth continuous motion." },
                { word: "soar", def: "(v.) Fly or rise high in the air." },
                { word: "glow", def: "(v.) Give out steady light without flame." },
                { word: "hush", def: "(v.) Make someone be quiet or stop talking." },
                { word: "pure", def: "(adj.) Not mixed or adulterated with any other substance or material." },
                { word: "vivid", def: "(adj.) Producing powerful feelings or strong, clear images in the mind." },
                { word: "grace", def: "(n.) Smoothness and elegance of movement." },
                { word: "bloom", def: "(v.) Produce flowers; be in flower." },
                { word: "pizza", def: "(n.) A delicious, cheesy Italian dish." }
            ];
        }
    },

    getRandomWord() {
        if (Config.dictionary.length === 0) return "loading";
        const idx = Math.floor(Math.random() * Config.dictionary.length);
        return Config.dictionary[idx].word;
    },

    getDailyWord() {
        const len = Config.dictionary.length;
        if (len === 0) return "loading";
        
        // Determine the number of days since a fixed epoch
        const epoch = new Date("2024-01-01T00:00:00Z").getTime();
        // Use local date to align with local midnight rollover
        const now = new Date();
        const localDateStr = now.toLocaleDateString('en-CA'); // YYYY-MM-DD
        const localDate = new Date(localDateStr + "T00:00:00Z").getTime();
        const daysSinceEpoch = Math.floor((localDate - epoch) / (1000 * 60 * 60 * 24));
        
        // Seeded PRNG (Mulberry32) for a globally consistent shuffle
        let seed = 1337;
        const random = () => {
            let t = seed += 0x6D2B79F5;
            t = Math.imul(t ^ t >>> 15, t | 1);
            t ^= t + Math.imul(t ^ t >>> 7, t | 61);
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };

        // Create an array of indices and shuffle them predictably
        const indices = Array.from({ length: len }, (_, i) => i);
        for (let i = len - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        // Cycle through the shuffled indices (ensures no repeats until cycle completes)
        const dailyIndex = indices[Math.max(0, daysSinceEpoch) % len];
        return Config.dictionary[dailyIndex].word;
    },

    getWordDefinition(wordString) {
        const obj = Config.dictionary.find(item => item.word === wordString);
        return obj ? obj.def : "Definition unknown.";
    },

    getWordRarity(wordString) {
        const len = wordString.length;
        if (len <= 3) return { stars: 1, label: "Common" };
        if (len <= 5) return { stars: 2, label: "Uncommon" };
        if (len <= 7) return { stars: 3, label: "Rare" };
        if (len <= 9) return { stars: 4, label: "Epic" };
        return { stars: 5, label: "Legendary" };
    },

    getConditionLabel(tier) {
        const labels = ["Poor", "Worn", "Good", "Excellent", "Near Mint", "Mint"];
        return labels[tier] || "Unknown";
    },

    getVisualCondition(data) {
        if (!data) return 2;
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
    },

    scaleDifficulty() {
        if (State.currentMode === "survival") {
            State.targetWPM += Math.floor(Math.random() * 3) + 1; // +1 to +3 WPM
            // Late-Game Dynamic Ramp: Base window of 10, widening by +2 for every 20 WPM over 120.
            // Example: <120 WPM -> +/- 10. 140 WPM -> +/- 12. 160 WPM -> +/- 14.
            State.successWindow = 10 + Math.floor(Math.max(0, State.targetWPM - 120) / 20) * 2;
        } else if (State.currentMode === "marathon") {
            State.targetWPM += 1; // +1 WPM per word
            // Late-Game Dynamic Ramp: Base window of 10, widening by +2 for every 20 WPM over 120.
            State.successWindow = 10 + Math.floor(Math.max(0, State.targetWPM - 120) / 20) * 2;
        } else {
            // Fallback for other modes (preserve previous behavior)
            State.targetWPM += Math.floor(Math.random() * 4) + 2; // +2 to +5 WPM
            State.successWindow = Math.max(1, 5 - Math.floor((State.room - 1) / 5));
        }
    },

    calculateWPM(charCount, timeMs) {
        if (timeMs === 0) return 0;
        const minutes = timeMs / 60000;
        const words = charCount / 5;
        return (words / minutes);
    },

    validateKey(key) {
        if (key.length !== 1) return State.userInput;
        const expectedChar = State.word[State.userInput.length];
        if (key === expectedChar) return State.userInput + key;
        return null;
    }
};

// 4. UI (Renderer)
const UI = {
    currentHelpPage: 1,
    helpIntervalId: null,
    activeScrambles: new Map(),

    enlargedTilt: {
        active: false,
        rafId: null,
        lastTs: 0,

        pointerInside: false,
        resting: true,

        // Pointer tracking (helps keep tilt/effects consistent even while card is moving)
        hasLastPointer: false,
        lastPointerClientX: 0,
        lastPointerClientY: 0,

        // Drag state
        dragging: false,
        dragPointerId: null,
        dragStartClientX: 0,
        dragStartClientY: 0,
        dragStartTgtX: 0,
        dragStartTgtY: 0,
        lastDragClientX: 0,
        lastDragClientY: 0,
        lastDragTs: 0,

        // Current (rendered)
        curRotX: 0,
        curRotY: 0,
        curScale: 1,
        curMouseXPct: 50,
        curMouseYPct: 50,
        curDragX: 0,
        curDragY: 0,
        curOriginXPct: 50,
        curOriginYPct: 50,

        // Target (input)
        tgtRotX: 0,
        tgtRotY: 0,
        tgtScale: 1.02,
        tgtMouseXPct: 50,
        tgtMouseYPct: 50,
        tgtDragX: 0,
        tgtDragY: 0,
        tgtOriginXPct: 50,
        tgtOriginYPct: 50,

        // Tunables
        maxTiltDeg: 15,
        followSpeed: 7,

        // Velocity tilt (inertia) during drag
        velFactor: 0.008, // deg per (px/s)
        velMaxDeg: 8,

        // Drag bounds: "noticeably small" area = 40% viewport box => +/- 20% each axis
        dragClampRatio: 0.2
    },

    startEnlargedTiltLoop() {
        const container = this.elements.enlargedContainer;
        const overlay = this.elements.enlargedOverlay;
        const tilt = this.enlargedTilt;

        if (!container || !overlay) return;
        if (!overlay.classList.contains("active")) return;
        if (tilt.rafId) return;

        tilt.active = true;
        tilt.lastTs = performance.now();

        const step = (ts) => {
            if (!tilt.active) {
                tilt.rafId = null;
                return;
            }

            if (!overlay.classList.contains("active")) {
                this.stopEnlargedTiltLoop();
                return;
            }

            const dt = Math.min(0.05, Math.max(0.001, (ts - tilt.lastTs) / 1000));
            tilt.lastTs = ts;

            // If the card is moving (drag return) while the pointer is stationary,
            // keep the hover targets in sync using the last known pointer position.
            if (!tilt.dragging && tilt.hasLastPointer) {
                const rect = container.getBoundingClientRect();
                if (rect.width && rect.height) {
                    const x = tilt.lastPointerClientX - rect.left;
                    const y = tilt.lastPointerClientY - rect.top;
                    const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

                    if (inside) {
                        const nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
                        const ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

                        tilt.pointerInside = true;
                        tilt.resting = false;

                        tilt.tgtRotY = nx * tilt.maxTiltDeg;
                        tilt.tgtRotX = -ny * tilt.maxTiltDeg;
                        tilt.tgtScale = 1.02;
                        tilt.tgtMouseXPct = (x / rect.width) * 100;
                        tilt.tgtMouseYPct = (y / rect.height) * 100;

                        container.classList.add("tilt-active");
                    } else {
                        tilt.pointerInside = false;
                        tilt.resting = true;

                        tilt.tgtRotX = 0;
                        tilt.tgtRotY = 0;
                        tilt.tgtScale = 1;
                        tilt.tgtMouseXPct = 50;
                        tilt.tgtMouseYPct = 50;
                    }
                }
            }

            // Frame-rate independent smoothing
            const alpha = 1 - Math.exp(-tilt.followSpeed * dt);

            tilt.curRotX += (tilt.tgtRotX - tilt.curRotX) * alpha;
            tilt.curRotY += (tilt.tgtRotY - tilt.curRotY) * alpha;
            tilt.curScale += (tilt.tgtScale - tilt.curScale) * alpha;
            tilt.curMouseXPct += (tilt.tgtMouseXPct - tilt.curMouseXPct) * alpha;
            tilt.curMouseYPct += (tilt.tgtMouseYPct - tilt.curMouseYPct) * alpha;

            // Drag translation + transform origin are also lerped
            tilt.curDragX += (tilt.tgtDragX - tilt.curDragX) * alpha;
            tilt.curDragY += (tilt.tgtDragY - tilt.curDragY) * alpha;
            tilt.curOriginXPct += (tilt.tgtOriginXPct - tilt.curOriginXPct) * alpha;
            tilt.curOriginYPct += (tilt.tgtOriginYPct - tilt.curOriginYPct) * alpha;

            container.style.setProperty("--rot-x", `${tilt.curRotX.toFixed(3)}deg`);
            container.style.setProperty("--rot-y", `${tilt.curRotY.toFixed(3)}deg`);
            container.style.setProperty("--tilt-scale", `${tilt.curScale.toFixed(3)}`);
            container.style.setProperty("--mouse-x", `${tilt.curMouseXPct.toFixed(2)}%`);
            container.style.setProperty("--mouse-y", `${tilt.curMouseYPct.toFixed(2)}%`);

            container.style.setProperty("--drag-x", `${tilt.curDragX.toFixed(2)}px`);
            container.style.setProperty("--drag-y", `${tilt.curDragY.toFixed(2)}px`);
            container.style.setProperty("--origin-x", `${tilt.curOriginXPct.toFixed(2)}%`);
            container.style.setProperty("--origin-y", `${tilt.curOriginYPct.toFixed(2)}%`);

            // Stop the loop when we're resting at neutral to save work
            const rotErr = Math.max(
                Math.abs(tilt.curRotX - tilt.tgtRotX),
                Math.abs(tilt.curRotY - tilt.tgtRotY)
            );
            const scaleErr = Math.abs(tilt.curScale - tilt.tgtScale);
            const mouseErr = Math.max(
                Math.abs(tilt.curMouseXPct - tilt.tgtMouseXPct),
                Math.abs(tilt.curMouseYPct - tilt.tgtMouseYPct)
            );
            const dragErr = Math.max(
                Math.abs(tilt.curDragX - tilt.tgtDragX),
                Math.abs(tilt.curDragY - tilt.tgtDragY)
            );
            const originErr = Math.max(
                Math.abs(tilt.curOriginXPct - tilt.tgtOriginXPct),
                Math.abs(tilt.curOriginYPct - tilt.tgtOriginYPct)
            );

            const settled =
                rotErr < 0.05 &&
                scaleErr < 0.002 &&
                mouseErr < 0.2 &&
                dragErr < 0.4 &&
                originErr < 0.25;

            if (!tilt.dragging && tilt.resting && !tilt.pointerInside && settled) {
                tilt.hasLastPointer = false;
                container.classList.remove("tilt-active");
                this.stopEnlargedTiltLoop();
                return;
            }

            tilt.rafId = requestAnimationFrame(step);
        };

        tilt.rafId = requestAnimationFrame(step);
    },

    stopEnlargedTiltLoop() {
        const tilt = this.enlargedTilt;
        tilt.active = false;

        if (tilt.rafId) {
            cancelAnimationFrame(tilt.rafId);
            tilt.rafId = null;
        }
    },

    setEnlargedTiltTargetFromPointerEvent(e) {
        const container = this.elements.enlargedContainer;
        const tilt = this.enlargedTilt;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

        tilt.tgtRotY = nx * tilt.maxTiltDeg;
        tilt.tgtRotX = -ny * tilt.maxTiltDeg;

        tilt.tgtScale = 1.02;
        tilt.tgtMouseXPct = (x / rect.width) * 100;
        tilt.tgtMouseYPct = (y / rect.height) * 100;

        tilt.pointerInside = true;
        tilt.resting = false;

        container.classList.add("tilt-active");
        this.startEnlargedTiltLoop();
    },

    setEnlargedTiltTargetsNeutral() {
        const tilt = this.enlargedTilt;

        tilt.tgtRotX = 0;
        tilt.tgtRotY = 0;
        tilt.tgtScale = 1;
        tilt.tgtMouseXPct = 50;
        tilt.tgtMouseYPct = 50;

        tilt.pointerInside = false;
        tilt.resting = true;

        this.startEnlargedTiltLoop();
    },

    miniTilt: {
        items: new Map(),
        rafId: null,
        lastTs: 0,

        // Tunables (keep existing mini-card feel, just lerped)
        maxTiltDeg: 20,
        hoverScale: 1.05,

        // Match enlarged card smoothing speed (user requested)
        followSpeed: 7
    },

    ensureMiniTiltState(el) {
        const map = this.miniTilt.items;
        let state = map.get(el);

        if (!state) {
            state = {
                // Current
                curRotX: 0,
                curRotY: 0,
                curScale: 1,
                curMouseXPct: 50,
                curMouseYPct: 50,

                // Target
                tgtRotX: 0,
                tgtRotY: 0,
                tgtScale: 1,
                tgtMouseXPct: 50,
                tgtMouseYPct: 50,

                returning: false
            };
            map.set(el, state);
        }

        return state;
    },

    cleanupMiniTiltElement(el) {
        if (!el) return;
        el.classList.remove("tilt-active");
        el.style.transform = "";
        el.style.zIndex = "";
        el.style.setProperty("--mouse-x", "50%");
        el.style.setProperty("--mouse-y", "50%");
    },

    startMiniTiltLoop() {
        const tilt = this.miniTilt;
        if (tilt.rafId) return;
        if (!tilt.items || tilt.items.size === 0) return;

        tilt.lastTs = performance.now();

        const step = (ts) => {
            // If nothing to do, stop
            if (!tilt.items || tilt.items.size === 0) {
                this.stopMiniTiltLoop();
                return;
            }

            const dt = Math.min(0.05, Math.max(0.001, (ts - tilt.lastTs) / 1000));
            tilt.lastTs = ts;

            const alpha = 1 - Math.exp(-tilt.followSpeed * dt);

            tilt.items.forEach((state, el) => {
                // Element removed from DOM (e.g., library re-render/close)
                if (!el || !el.isConnected) {
                    tilt.items.delete(el);
                    return;
                }

                state.curRotX += (state.tgtRotX - state.curRotX) * alpha;
                state.curRotY += (state.tgtRotY - state.curRotY) * alpha;
                state.curScale += (state.tgtScale - state.curScale) * alpha;
                state.curMouseXPct += (state.tgtMouseXPct - state.curMouseXPct) * alpha;
                state.curMouseYPct += (state.tgtMouseYPct - state.curMouseYPct) * alpha;

                el.style.transform = `perspective(1000px) rotateX(${state.curRotX.toFixed(3)}deg) rotateY(${state.curRotY.toFixed(3)}deg) scale3d(${state.curScale.toFixed(3)}, ${state.curScale.toFixed(3)}, ${state.curScale.toFixed(3)})`;
                el.style.setProperty("--mouse-x", `${state.curMouseXPct.toFixed(2)}%`);
                el.style.setProperty("--mouse-y", `${state.curMouseYPct.toFixed(2)}%`);

                const rotErr = Math.max(
                    Math.abs(state.curRotX - state.tgtRotX),
                    Math.abs(state.curRotY - state.tgtRotY)
                );
                const scaleErr = Math.abs(state.curScale - state.tgtScale);
                const mouseErr = Math.max(
                    Math.abs(state.curMouseXPct - state.tgtMouseXPct),
                    Math.abs(state.curMouseYPct - state.tgtMouseYPct)
                );

                const settled = rotErr < 0.08 && scaleErr < 0.003 && mouseErr < 0.25;

                if (state.returning && settled) {
                    this.cleanupMiniTiltElement(el);
                    tilt.items.delete(el);
                }
            });

            tilt.rafId = requestAnimationFrame(step);
        };

        tilt.rafId = requestAnimationFrame(step);
    },

    stopMiniTiltLoop() {
        const tilt = this.miniTilt;
        if (tilt.rafId) {
            cancelAnimationFrame(tilt.rafId);
            tilt.rafId = null;
        }
    },

    setMiniTiltTargetFromPointerEvent(el, e) {
        if (!el || !e) return;

        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

        const state = this.ensureMiniTiltState(el);

        state.tgtRotY = nx * this.miniTilt.maxTiltDeg;
        state.tgtRotX = -ny * this.miniTilt.maxTiltDeg;
        state.tgtScale = this.miniTilt.hoverScale;
        state.tgtMouseXPct = (x / rect.width) * 100;
        state.tgtMouseYPct = (y / rect.height) * 100;
        state.returning = false;

        el.classList.add("tilt-active");
        el.style.zIndex = "10";

        this.startMiniTiltLoop();
    },

    setMiniTiltTargetsNeutral(el) {
        if (!el) return;

        const state = this.ensureMiniTiltState(el);
        state.tgtRotX = 0;
        state.tgtRotY = 0;
        state.tgtScale = 1;
        state.tgtMouseXPct = 50;
        state.tgtMouseYPct = 50;
        state.returning = true;

        // Keep tilt-active until settled so hover styles don't fight the return animation
        this.startMiniTiltLoop();

        // Reset stacking immediately so layout feels stable
        el.style.zIndex = "";
    },

    resetAllMiniTilts() {
        const tilt = this.miniTilt;
        if (!tilt || !tilt.items) return;

        tilt.items.forEach((_state, el) => this.cleanupMiniTiltElement(el));
        tilt.items.clear();
        this.stopMiniTiltLoop();
    },

    elements: {
        typed: document.getElementById("typed-chars"),
        remaining: document.getElementById("remaining-chars"),
        feedback: document.getElementById("feedback-display"),
        room: document.getElementById("room-display"),
        hearts: document.getElementById("hearts-display"),
        target: document.getElementById("target-display"),
        targetWpmVal: document.getElementById("target-wpm-val"),
        targetWindowVal: document.getElementById("target-window-val"),
        wordDisplay: document.getElementById("word-display"),
        
        gameContainer: document.getElementById("game-container"),
        resultScreen: document.getElementById("result-screen"),
        resultTitle: document.getElementById("result-title"),
        resultWPM: document.getElementById("result-wpm"),
        resultMarathonStats: document.getElementById("result-marathon-stats"),
        resultWordsCleared: document.getElementById("result-words-cleared"),
        resultTimeSurvived: document.getElementById("result-time-survived"),
        resultEndlessStats: document.getElementById("result-endless-stats"),
        resultRoomReached: document.getElementById("result-room-reached"),
        resultPerfectsScored: document.getElementById("result-perfects-scored"),
        resultShare: document.getElementById("result-share"),
        shareBtn: document.getElementById("share-btn"),
        timerDisplay: document.getElementById("timer-display"),
        timeAddedFeedback: document.getElementById("time-added-feedback"),
        skipButton: document.getElementById("skip-button"),
        
        libraryModal: document.getElementById("library-modal"),
        libraryPanel: document.getElementById("library-panel"),
        libraryHeader: document.getElementById("library-header"),
        rarityLegend: document.getElementById("rarity-legend"),
        libraryList: document.getElementById("library-list"),
        libraryTitle: document.getElementById("library-title"),
        libraryCounter: document.getElementById("library-counter"),
        customSortDropdown: document.getElementById("custom-sort-dropdown"),
        currentSortLabel: document.getElementById("current-sort-label"),
        sortOptions: document.querySelectorAll(".lexdex-option"),
        helpModal: document.getElementById("help-modal"),
        helpModalTitle: document.getElementById("help-modal-title"),
        helpBtn: document.getElementById("help-btn"),
        closeHelpBtn: document.getElementById("close-help-btn"),
        helpExampleCard: document.getElementById("help-example-card"),
        helpNextBtn: document.getElementById("help-next-btn"),
        helpBackBtn: document.getElementById("help-back-btn"),
        soundToggleBtn: document.getElementById("sound-toggle-btn"),
        soundToggleIcon: document.getElementById("sound-toggle-icon"),
        startOverlay: document.getElementById("start-overlay"),
        rarityDisplay: document.getElementById("rarity-display"),
        
        enlargedOverlay: document.getElementById("enlarged-card-overlay"),
        enlargedContainer: document.getElementById("enlarged-card-container"),
        loadingScreen: document.getElementById("loading-screen"),
        header: document.getElementById("header"),
        utilityControls: document.getElementById("utility-controls"),
        footerLeft: document.getElementById("footer-left"),
        footerRight: document.getElementById("footer-right")
    },

    hidePeripheralUI() {
        const els = [this.elements.header, this.elements.utilityControls, this.elements.footerLeft, this.elements.footerRight];
        els.forEach(el => { if (el) el.classList.add("ui-hidden"); });
    },

    showPeripheralUI() {
        const els = [this.elements.header, this.elements.utilityControls, this.elements.footerLeft, this.elements.footerRight];
        els.forEach(el => { if (el) el.classList.remove("ui-hidden"); });
    },

    showLoading(isLoading) {
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.style.display = isLoading ? "flex" : "none";
            this.elements.header.style.display = isLoading ? "none" : "flex";
        }
    },

    renderTyping() {
        const word = State.word;
        const input = State.userInput;
        
        let typedHTML = "";
        for (let i = 0; i < input.length; i++) {
            const isCorrect = input[i] === word[i];
            typedHTML += `<span class="${isCorrect ? '' : 'char-error'}">${input[i]}</span>`;
        }
        this.elements.typed.innerHTML = typedHTML;
        
        const cursorEl = document.getElementById("cursor");
        if (input.length < word.length) {
            cursorEl.textContent = word[input.length];
            cursorEl.style.display = "inline-flex";
            this.elements.remaining.textContent = word.slice(input.length + 1);
        } else {
            cursorEl.textContent = "";
            cursorEl.style.display = "none";
            this.elements.remaining.textContent = "";
        }
    },

    renderHUD() {
        const lexdexBtn = document.getElementById("instruction-display");

        if (State.currentMode === "survival") {
            this.elements.hearts.style.display = "inline";
            this.elements.timerDisplay.style.display = "none";
            this.elements.room.textContent = `Room ${State.room}`;
            this.elements.hearts.textContent = "❤️".repeat(State.hearts) || "💔";
            this.elements.target.innerHTML = `Target: ${State.targetWPM} WPM (+/- ${State.successWindow})`;
            if (this.elements.skipButton) {
                this.elements.skipButton.style.display = "inline-block";
                this.elements.skipButton.textContent = "Space = Skip";
            }
            if (lexdexBtn) lexdexBtn.style.display = "inline-block";
        } else if (State.currentMode === "trials") {
            this.elements.hearts.style.display = "none";
            this.elements.timerDisplay.style.display = "none";
            this.elements.room.textContent = `Level ${State.masteryLevel}/5`;
            const range = Config.masteryLevels[State.masteryLevel];
            this.elements.target.innerHTML = `Target: ${range.min}-${range.max} WPM`;
            if (this.elements.skipButton) {
                this.elements.skipButton.style.display = "inline-block";
                this.elements.skipButton.textContent = `Space = Skip (${State.trialsSkips}/5)`;
                this.elements.skipButton.title = "Press Space to skip current word (+1 skip every 5 minutes!)";
            }
            if (lexdexBtn) lexdexBtn.style.display = "inline-block";
        } else if (State.currentMode === "marathon") {
            this.elements.hearts.style.display = "none";
            this.elements.timerDisplay.style.display = "inline";
            this.elements.room.textContent = `Cleared: ${State.wordsCleared}`;
            this.elements.target.innerHTML = `Target: ${State.targetWPM} WPM (+/- ${State.successWindow})`;
            if (this.elements.skipButton) {
                this.elements.skipButton.style.display = "inline-block";
                this.elements.skipButton.textContent = "Space = Skip";
            }
            if (lexdexBtn) lexdexBtn.style.display = "inline-block";
        } else if (State.currentMode === "daily") {
            this.elements.hearts.style.display = "none";
            this.elements.timerDisplay.style.display = "none";
            this.elements.room.textContent = `Level ${State.masteryLevel}/5`;
            const range = Config.masteryLevels[State.masteryLevel];
            this.elements.target.innerHTML = `Target: ${range.min}-${range.max} WPM`;
            if (this.elements.skipButton) {
                this.elements.skipButton.style.display = "none"; // No skipping the daily word
            }
            if (lexdexBtn) lexdexBtn.style.display = "inline-block";
        } else if (State.currentMode === "practice") {
            this.elements.hearts.style.display = "none";
            this.elements.timerDisplay.style.display = "none";
            this.elements.room.textContent = `Cleared: ${State.practiceCleared || 0}`;
            this.elements.target.innerHTML = `Target: <span id="target-wpm-val" class="draggable-val" title="Drag to adjust WPM">${State.targetWPM}</span> WPM (+/- <span id="target-window-val" class="draggable-val" title="Drag to adjust window">${State.successWindow}</span>)`;
            if (this.elements.skipButton) {
                this.elements.skipButton.style.display = "inline-block";
                this.elements.skipButton.textContent = "Space = Skip";
            }
            if (lexdexBtn) lexdexBtn.style.display = "none";
            this.setupDraggableTargets();
        }

        const rarity = Engine.getWordRarity(State.word);
        this.elements.rarityDisplay.textContent = `${rarity.label} ${"★".repeat(rarity.stars)}`;
        
        // Update dynamic coloring
        this.elements.rarityDisplay.className = ""; // Reset old classes
        this.elements.rarityDisplay.classList.add(`hud-rarity-${rarity.stars}`);
    },

    renderTimer(msRemaining) {
        if (msRemaining < 0) msRemaining = 0;
        const totalSeconds = Math.ceil(msRemaining / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        
        const mm = minutes.toString().padStart(2, '0');
        const ss = seconds.toString().padStart(2, '0');
        this.elements.timerDisplay.textContent = `${mm}:${ss}`;

        if (totalSeconds <= 10 && msRemaining > 0) {
            this.elements.timerDisplay.classList.add("danger");
        } else {
            this.elements.timerDisplay.classList.remove("danger");
        }
    },

    setupDraggableTargets() {
        const wpmVal = document.getElementById("target-wpm-val");
        const windowVal = document.getElementById("target-window-val");
        if (!wpmVal || !windowVal) return;

        const handleDrag = (el, type) => {
            // Remove old listeners to prevent duplicates
            el.onpointerdown = null;
            el.ondblclick = null;
            
            let isDragging = false;
            let accumulator = 0;
            let lastClickTime = 0;

            const onMove = (e) => {
                if (!isDragging) return;
                
                // When pointer is locked, movementY gives the delta
                accumulator -= e.movementY; // Scrolling up (negative movementY) increases value
                
                if (Math.abs(accumulator) >= 5) {
                    const delta = Math.floor(accumulator / 5);
                    accumulator -= delta * 5;
                    
                    let currentVal = type === 'wpm' ? State.targetWPM : State.successWindow;
                    currentVal += delta;
                    
                    let changed = false;
                    if (type === 'wpm') {
                        currentVal = Math.max(10, Math.min(200, currentVal));
                        if (State.targetWPM !== currentVal) {
                            State.targetWPM = currentVal;
                            changed = true;
                        }
                    } else {
                        currentVal = Math.max(1, Math.min(50, currentVal));
                        if (State.successWindow !== currentVal) {
                            State.successWindow = currentVal;
                            changed = true;
                        }
                    }
                    el.textContent = currentVal;
                    State.savePracticeState();
                    if (changed) {
                        State.practiceCleared = 0;
                        UI.elements.room.textContent = `Cleared: 0`;
                    }
                }
            };

            const onUp = () => {
                if (!isDragging) return;
                isDragging = false;
                el.classList.remove("dragging");
                
                document.removeEventListener("pointermove", onMove);
                document.removeEventListener("pointerup", onUp);
                
                if (document.pointerLockElement === el) {
                    document.exitPointerLock();
                }
            };

            el.onpointerdown = (e) => {
                if (e.button !== undefined && e.button !== 0) return;
                e.preventDefault();

                const now = performance.now();
                if (now - lastClickTime < 300) {
                    // Double click logic
                    let changed = false;
                    if (type === 'wpm') {
                        if (State.targetWPM !== 20) changed = true;
                        State.targetWPM = 20;
                        el.textContent = State.targetWPM;
                    } else {
                        if (State.successWindow !== 5) changed = true;
                        State.successWindow = 5;
                        el.textContent = State.successWindow;
                    }
                    State.savePracticeState();
                    if (changed) {
                        State.practiceCleared = 0;
                        UI.elements.room.textContent = `Cleared: 0`;
                    }
                    
                    if (document.pointerLockElement === el) {
                        document.exitPointerLock();
                    }
                    isDragging = false;
                    el.classList.remove("dragging");
                    return;
                }
                lastClickTime = now;
                
                isDragging = true;
                accumulator = 0;
                el.classList.add("dragging");

                try {
                    el.requestPointerLock();
                } catch(err) {
                    console.warn("Pointer lock not available", err);
                }

                document.addEventListener("pointermove", onMove);
                document.addEventListener("pointerup", onUp);
            };
        };

        handleDrag(wpmVal, 'wpm');
        handleDrag(windowVal, 'window');
    },

    showTimeFeedback(secondsAdded) {
        const numericSeconds = Number(secondsAdded) || 0;
        const roundedSeconds = Math.round(numericSeconds * 10) / 10;
        const displaySeconds = Number.isInteger(roundedSeconds)
            ? roundedSeconds.toString()
            : roundedSeconds.toFixed(1).replace(/\.0$/, "");

        this.elements.timeAddedFeedback.textContent = `+${displaySeconds}s`;
        this.elements.timeAddedFeedback.classList.remove("float-animation");
        this.elements.timeAddedFeedback.style.display = "block";
        // Trigger reflow to restart animation
        void this.elements.timeAddedFeedback.offsetWidth;
        this.elements.timeAddedFeedback.classList.add("float-animation");
    },

    showResult(status, wpm) {
        this.elements.wordDisplay.style.display = "none";
        this.elements.feedback.style.display = "none";
        this.elements.resultScreen.style.display = "flex";
        
        this.elements.resultTitle.className = "";
        
        if (status === "PERFECT") {
            this.elements.resultTitle.textContent = "PERFECT / COLLECTED";
            this.elements.resultTitle.classList.add("perfect");
        } else if (status === "SUCCESS") {
            this.elements.resultTitle.textContent = "SUCCESS";
            this.elements.resultTitle.classList.add("success");
        } else if (status === "GAME OVER") {
            this.elements.resultTitle.textContent = "GAME OVER";
            this.elements.resultTitle.classList.add("failed");
        } else {
            this.elements.resultTitle.textContent = "FAILED";
            this.elements.resultTitle.classList.add("failed");
        }
        
        this.elements.resultWPM.style.display = "block";
        this.elements.resultWPM.textContent = wpm !== null ? `${Math.round(wpm)} WPM` : "";

        if (State.currentMode === "marathon" && status === "GAME OVER") {
            this.elements.resultWPM.style.display = "none";
            this.elements.resultEndlessStats.style.display = "none";
            this.elements.resultMarathonStats.style.display = "block";
            this.elements.resultWordsCleared.textContent = `Words Cleared: ${State.wordsCleared}`;

            const totalMs = Date.now() - State.runStartMs;
            const totalSec = Math.floor(totalMs / 1000);
            const mm = Math.floor(totalSec / 60).toString().padStart(2, '0');
            const ss = (totalSec % 60).toString().padStart(2, '0');
            this.elements.resultTimeSurvived.textContent = `Time Survived: ${mm}:${ss}`;

            const shareText = `I just cleared ${State.wordsCleared} words and survived for ${mm}:${ss} on Marathon mode in LexDex! Can you beat my run?\n\nPlay here: ${App.getModeShareUrl("marathon")}`;
            this.elements.shareBtn.dataset.shareText = shareText;
            this.elements.resultShare.style.display = "block";
        } else if (State.currentMode === "survival" && status === "GAME OVER") {
            this.elements.resultWPM.style.display = "none";
            this.elements.resultMarathonStats.style.display = "none";
            this.elements.resultEndlessStats.style.display = "block";
            
            this.elements.resultRoomReached.textContent = `Room Reached: ${State.room}`;
            this.elements.resultPerfectsScored.textContent = `Perfects: ${State.perfectsScored}`;

            const shareText = `I just reached Room ${State.room} with ${State.perfectsScored} perfects on Survival mode in LexDex! Can you beat my run?\n\nPlay here: ${App.getModeShareUrl("survival")}`;
            this.elements.shareBtn.dataset.shareText = shareText;
            this.elements.resultShare.style.display = "block";
        } else {
            this.elements.resultMarathonStats.style.display = "none";
            if (this.elements.resultEndlessStats) this.elements.resultEndlessStats.style.display = "none";
            if (this.elements.resultShare) this.elements.resultShare.style.display = "none";
        }
        },

        hideResult() {
        this.elements.resultScreen.style.display = "none";
        this.elements.wordDisplay.style.display = "flex";
        this.elements.feedback.style.display = "block";
        this.elements.resultMarathonStats.style.display = "none";
        if (this.elements.resultEndlessStats) this.elements.resultEndlessStats.style.display = "none";
        if (this.elements.resultShare) this.elements.resultShare.style.display = "none";
        this.elements.resultWPM.style.display = "block";
        },
    showFeedback(message, type) {
        this.elements.feedback.textContent = message;
        this.elements.feedback.className = ""; // Reset classes
        
        if (type === "error") {
            this.elements.feedback.classList.add("feedback-error");
            this.elements.wordDisplay.classList.add("shake");
            document.getElementById("cursor").classList.add("cursor-error");
            setTimeout(() => {
                document.getElementById("cursor").classList.remove("cursor-error");
                this.elements.wordDisplay.classList.remove("shake");
            }, 400);
        } else if (type === "success") {
            this.elements.feedback.classList.add("feedback-success");
        } else if (type === "perfect") {
            this.elements.feedback.classList.add("feedback-perfect");
        }

        // UI Juice: Pop the feedback text
        this.elements.feedback.classList.remove("feedback-pop");
        void this.elements.feedback.offsetWidth; // Force reflow
        this.elements.feedback.classList.add("feedback-pop");
    },

    updatePaceFeedback(closeness) {
        const ratio = Math.max(0, Math.min(1, closeness || 0));
        const green = Math.round(255 + (215 - 255) * ratio);
        const blue = Math.round(255 + (0 - 255) * ratio);

        this.elements.wordDisplay.style.color = `rgb(255, ${green}, ${blue})`;

        if (ratio <= 0) {
            this.elements.wordDisplay.style.textShadow = "none";
            return;
        }

        const blur = 2 + (ratio * 8);
        const alpha = 0.12 + (ratio * 0.38);
        this.elements.wordDisplay.style.textShadow = `0 0 ${blur.toFixed(2)}px rgba(255, 215, 0, ${alpha.toFixed(2)})`;
    },

    updateHeaderScroll() {
        const panel = this.elements.libraryPanel;
        const header = this.elements.libraryHeader;

        if (!panel || !header) return;

        const isScrolled = panel.scrollTop > 12;
        header.classList.toggle("scrolled", isScrolled);
    },

    toggleLibrary() {
        State.isLibraryOpen = !State.isLibraryOpen;
        if (State.isLibraryOpen) {
            if (typeof App.pauseMarathonTimer === 'function') App.pauseMarathonTimer();
            this.elements.libraryModal.classList.add("active");
            this.renderLibrary();
            this.updateHeaderScroll();
        } else {
            this.stopAllCardScrambles();
            this.resetAllMiniTilts();
            this.elements.libraryModal.classList.remove("active");
            this.hideEnlargedCard(); // Ensure overlay is hidden if modal closes
            if (typeof App.resumeMarathonTimer === 'function') App.resumeMarathonTimer();
        }
    },

    randomCrypticLabel(length = 7) {
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        let output = "";
        for (let i = 0; i < length; i++) {
            output += alphabet[Math.floor(Math.random() * alphabet.length)];
        }
        return output;
    },

    startCardScramble(card) {
        if (!card || this.activeScrambles.has(card)) return;

        const wordEl = card.querySelector(".card-word");
        if (!wordEl) return;

        const intervalId = setInterval(() => {
            wordEl.textContent = this.randomCrypticLabel(7);
        }, 90);

        this.activeScrambles.set(card, intervalId);
    },

    stopCardScramble(card) {
        if (!card) return;

        const intervalId = this.activeScrambles.get(card);
        if (!intervalId) return;

        clearInterval(intervalId);
        this.activeScrambles.delete(card);
    },

    stopAllCardScrambles() {
        this.activeScrambles.forEach((intervalId) => clearInterval(intervalId));
        this.activeScrambles.clear();
    },

    updateHelpPage() {
        // Update title text
        if (this.elements.helpModalTitle) {
            const titles = {
                1: "How LexDex Works",
                2: "Game Modes",
                3: "The LexDex",
                4: "The LexDex"
            };
            this.elements.helpModalTitle.textContent = titles[this.currentHelpPage] || "How LexDex Works";
        }

        // Update visibility of pages
        const pages = document.querySelectorAll(".help-page");
        pages.forEach((page, idx) => {
            if (idx + 1 === this.currentHelpPage) {
                page.classList.add("active");
            } else {
                page.classList.remove("active");
            }
        });

        // Update dots
        const dots = document.querySelectorAll(".help-dots .dot");
        dots.forEach((dot, idx) => {
            if (idx + 1 === this.currentHelpPage) {
                dot.classList.add("active");
            } else {
                dot.classList.remove("active");
            }
        });

        // Update buttons
        if (this.elements.helpBackBtn) {
            this.elements.helpBackBtn.style.visibility = this.currentHelpPage === 1 ? "hidden" : "visible";
        }
        if (this.elements.helpNextBtn) {
            this.elements.helpNextBtn.textContent = this.currentHelpPage === 4 ? "Finish" : "Next";
        }

        this.updateHelpCardDemonstration();
    },

    updateHelpCardDemonstration() {
        if (this.helpIntervalId) {
            clearInterval(this.helpIntervalId);
            this.helpIntervalId = null;
        }

        const card = this.elements.helpExampleCard;
        if (!card) return;

        // Reset to a baseline state
        card.className = "library-card rarity-2 cond-2";
        const rarityStarsSpan = card.querySelector(".stars");
        const rarityTextNode = card.querySelector(".card-rarity").childNodes[0];
        const condSpan = card.querySelector(".card-stat span");

        rarityStarsSpan.textContent = "★★";
        rarityTextNode.textContent = "Uncommon ";
        condSpan.textContent = "Good";

        if (this.currentHelpPage === 3) {
            // Rarity Demonstration
            let currentRarity = 1;
            const rarities = [
                { stars: 1, label: "Common" },
                { stars: 2, label: "Uncommon" },
                { stars: 3, label: "Rare" },
                { stars: 4, label: "Epic" },
                { stars: 5, label: "Legendary" }
            ];
            
            this.helpIntervalId = setInterval(() => {
                currentRarity++;
                if (currentRarity > 5) currentRarity = 1;
                
                // Clear old rarity classes, preserve condition
                card.className = `library-card rarity-${currentRarity} cond-2`;
                
                const r = rarities[currentRarity - 1];
                rarityStarsSpan.textContent = "★".repeat(r.stars);
                rarityTextNode.textContent = `${r.label} `;
            }, 1500);
        } else if (this.currentHelpPage === 4) {
            // Condition Demonstration
            let currentCond = 0;
            const conditions = ["Poor", "Worn", "Good", "Excellent", "Near Mint", "Mint"];
            
            this.helpIntervalId = setInterval(() => {
                currentCond++;
                if (currentCond > 5) currentCond = 0;
                
                // Clear old condition classes, preserve rarity
                card.className = `library-card rarity-4 cond-${currentCond}`;
                
                rarityStarsSpan.textContent = "★★★★";
                rarityTextNode.textContent = "Epic ";
                condSpan.textContent = conditions[currentCond];
            }, 1500);
        }
    },

    showHelp() {
        State.isHelpOpen = true;
        this.currentHelpPage = 1;
        this.updateHelpPage();
        if (typeof App.pauseMarathonTimer === 'function') App.pauseMarathonTimer();
        this.elements.helpModal.classList.add("active");
    },

    hideHelp() {
        State.isHelpOpen = false;
        if (this.helpIntervalId) {
            clearInterval(this.helpIntervalId);
            this.helpIntervalId = null;
        }
        this.elements.helpModal.classList.remove("active");
        if (typeof App.resumeMarathonTimer === 'function') App.resumeMarathonTimer();
    },

    toggleHelp() {
        if (State.isHelpOpen) {
            this.hideHelp();
        } else {
            this.showHelp();
        }
    },

    showStartGate() {
        State.isStartGateOpen = true;
        if (this.elements.startOverlay) {
            this.elements.startOverlay.style.display = "flex";
        }
    },

    hideStartGate() {
        State.isStartGateOpen = false;
        if (this.elements.startOverlay) {
            this.elements.startOverlay.style.display = "none";
        }
    },

    updateSoundToggle(isMuted) {
        if (!this.elements.soundToggleBtn || !this.elements.soundToggleIcon) return;

        this.elements.soundToggleBtn.classList.toggle("muted", isMuted);
        this.elements.soundToggleIcon.textContent = isMuted ? "volume_off" : "volume_up";
        this.elements.soundToggleBtn.setAttribute("aria-label", isMuted ? "Enable sound" : "Mute sound");
        this.elements.soundToggleBtn.setAttribute("title", isMuted ? "Enable Sound" : "Mute Sound");
    },

    triggerFlash(targetEl, flashClass) {
        if (!targetEl) return;
        
        // 1. Clear all possible animation classes to ensure a clean slate
        targetEl.classList.remove("flash-gold", "flash-red", "pulse-target", "pulse-glow");
        
        // 2. Force reflow
        void targetEl.offsetWidth; 
        
        // 3. Wait for the next paint frame to re-add the class.
        // This ensures the browser "notices" the removal and definitely restarts the animation.
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                targetEl.classList.add(flashClass);
            });
        });
    },

    showParticle(targetEl, text, colorClass) {
        if (!targetEl) return;
        const rect = targetEl.getBoundingClientRect();
        const particle = document.createElement("div");
        particle.className = `ui-particle ${colorClass}`;
        particle.textContent = text;
        
        // Position centered above the element (horizontal centering handled by CSS translate(-50%))
        particle.style.left = `${rect.left + rect.width / 2}px`;
        particle.style.top = `${rect.top}px`;

        document.body.appendChild(particle);
        particle.onanimationend = () => particle.remove();
    },
    
    showEnlargedCard(w) {
        const data = State.library[w];
        if (!data) return;

        this.resetAllMiniTilts();

        const rarity = Engine.getWordRarity(w);
        const def = Engine.getWordDefinition(w);
        const visualCond = Engine.getVisualCondition(data);
        const condClass = ` cond-${visualCond}`;
        const statHtml = `<div class="card-stat">Cond: <span>${Engine.getConditionLabel(visualCond)}</span></div>`;
    
        this.elements.enlargedContainer.className = `library-card rarity-${rarity.stars}${condClass}`;
        
        this.elements.enlargedContainer.innerHTML = `
            <div class="card-finish"></div>
            <div class="card-header">
                <div class="card-word">${w}</div>
            </div>
            <div class="card-def">${def}</div>
            <div class="card-footer">
                <div class="card-rarity">${rarity.label} <span class="stars">${"★".repeat(rarity.stars)}</span></div>
                ${statHtml}
            </div>
        `;

        const container = this.elements.enlargedContainer;

        // Reset tilt state + CSS vars to neutral (prevents snap between cards)
        this.stopEnlargedTiltLoop();
        container.classList.remove("tilt-active");

        const tilt = this.enlargedTilt;

        tilt.hasLastPointer = false;
        tilt.lastPointerClientX = 0;
        tilt.lastPointerClientY = 0;

        tilt.dragging = false;
        tilt.dragPointerId = null;
        tilt.dragStartClientX = 0;
        tilt.dragStartClientY = 0;
        tilt.dragStartTgtX = 0;
        tilt.dragStartTgtY = 0;
        tilt.lastDragClientX = 0;
        tilt.lastDragClientY = 0;
        tilt.lastDragTs = 0;

        tilt.curRotX = 0;
        tilt.curRotY = 0;
        tilt.curScale = 1;
        tilt.curMouseXPct = 50;
        tilt.curMouseYPct = 50;
        tilt.curDragX = 0;
        tilt.curDragY = 0;
        tilt.curOriginXPct = 50;
        tilt.curOriginYPct = 50;

        tilt.tgtRotX = 0;
        tilt.tgtRotY = 0;
        tilt.tgtScale = 1;
        tilt.tgtMouseXPct = 50;
        tilt.tgtMouseYPct = 50;
        tilt.tgtDragX = 0;
        tilt.tgtDragY = 0;
        tilt.tgtOriginXPct = 50;
        tilt.tgtOriginYPct = 50;

        tilt.pointerInside = false;
        tilt.resting = true;

        container.style.setProperty("--rot-x", "0deg");
        container.style.setProperty("--rot-y", "0deg");
        container.style.setProperty("--tilt-scale", "1");
        container.style.setProperty("--mouse-x", "50%");
        container.style.setProperty("--mouse-y", "50%");
        container.style.setProperty("--drag-x", "0px");
        container.style.setProperty("--drag-y", "0px");
        container.style.setProperty("--origin-x", "50%");
        container.style.setProperty("--origin-y", "50%");

        // Drag + tilt:
        // - position is set as targets (tgtDragX/Y) and lerped by the RAF loop
        // - rotation uses grab-point origin + velocity tilt while dragging
        container.onpointerdown = (e) => {
            // Primary button only (touch has button=undefined)
            if (e.button !== undefined && e.button !== 0) return;

            e.preventDefault();

            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            // Grab-point origin (percent within card)
            const gx = (e.clientX - rect.left) / rect.width;
            const gy = (e.clientY - rect.top) / rect.height;

            const grabXPct = Math.max(0, Math.min(100, gx * 100));
            const grabYPct = Math.max(0, Math.min(100, gy * 100));

            tilt.curOriginXPct = grabXPct;
            tilt.curOriginYPct = grabYPct;
            tilt.tgtOriginXPct = grabXPct;
            tilt.tgtOriginYPct = grabYPct;

            container.classList.add("tilt-active");

            tilt.dragging = true;
            tilt.dragPointerId = e.pointerId;

            tilt.dragStartClientX = e.clientX;
            tilt.dragStartClientY = e.clientY;
            tilt.dragStartTgtX = tilt.tgtDragX;
            tilt.dragStartTgtY = tilt.tgtDragY;

            tilt.lastDragClientX = e.clientX;
            tilt.lastDragClientY = e.clientY;
            tilt.lastDragTs = performance.now();

            tilt.hasLastPointer = true;
            tilt.lastPointerClientX = e.clientX;
            tilt.lastPointerClientY = e.clientY;

            try {
                container.setPointerCapture(e.pointerId);
            } catch (_err) {}

            this.startEnlargedTiltLoop();
        };

        container.onpointermove = (e) => {
            tilt.hasLastPointer = true;
            tilt.lastPointerClientX = e.clientX;
            tilt.lastPointerClientY = e.clientY;

            if (tilt.dragging && tilt.dragPointerId === e.pointerId) {
                e.preventDefault();

                // Update drag translation targets (clamped to a 40% viewport box => +/- 20% each axis)
                const maxX = window.innerWidth * tilt.dragClampRatio;
                const maxY = window.innerHeight * tilt.dragClampRatio;

                const rawX = tilt.dragStartTgtX + (e.clientX - tilt.dragStartClientX);
                const rawY = tilt.dragStartTgtY + (e.clientY - tilt.dragStartClientY);

                tilt.tgtDragX = Math.max(-maxX, Math.min(maxX, rawX));
                tilt.tgtDragY = Math.max(-maxY, Math.min(maxY, rawY));

                // Compute pointer position as % for effects + base tilt (relative to grab origin)
                const rect = container.getBoundingClientRect();
                if (rect.width && rect.height) {
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    const px = Math.max(0, Math.min(rect.width, x));
                    const py = Math.max(0, Math.min(rect.height, y));

                    const pointerXPct = (px / rect.width) * 100;
                    const pointerYPct = (py / rect.height) * 100;

                    const dx = Math.max(-1, Math.min(1, (pointerXPct - tilt.tgtOriginXPct) / 50));
                    const dy = Math.max(-1, Math.min(1, (pointerYPct - tilt.tgtOriginYPct) / 50));

                    const baseRotY = dx * tilt.maxTiltDeg;
                    const baseRotX = -dy * tilt.maxTiltDeg;

                    // Velocity/inertia tilt
                    const now = performance.now();
                    const dtSec = Math.max(0.001, (now - tilt.lastDragTs) / 1000);
                    const vx = (e.clientX - tilt.lastDragClientX) / dtSec;
                    const vy = (e.clientY - tilt.lastDragClientY) / dtSec;

                    tilt.lastDragClientX = e.clientX;
                    tilt.lastDragClientY = e.clientY;
                    tilt.lastDragTs = now;

                    const velRotY = Math.max(-tilt.velMaxDeg, Math.min(tilt.velMaxDeg, vx * tilt.velFactor));
                    const velRotX = Math.max(-tilt.velMaxDeg, Math.min(tilt.velMaxDeg, -vy * tilt.velFactor));

                    tilt.tgtRotX = baseRotX + velRotX;
                    tilt.tgtRotY = baseRotY + velRotY;

                    tilt.tgtScale = 1.02;
                    tilt.tgtMouseXPct = pointerXPct;
                    tilt.tgtMouseYPct = pointerYPct;

                    tilt.pointerInside = true;
                    tilt.resting = false;

                    container.classList.add("tilt-active");
                    this.startEnlargedTiltLoop();
                }

                return;
            }

            // Normal hover tilt (non-drag)
            this.setEnlargedTiltTargetFromPointerEvent(e);
        };

        container.onpointerup = (e) => {
            if (!tilt.dragging || tilt.dragPointerId !== e.pointerId) return;

            tilt.dragging = false;
            tilt.dragPointerId = null;

            // Return to center on release (lerped)
            tilt.tgtDragX = 0;
            tilt.tgtDragY = 0;

            // Smoothly return pivot to center
            tilt.tgtOriginXPct = 50;
            tilt.tgtOriginYPct = 50;

            tilt.hasLastPointer = true;
            tilt.lastPointerClientX = e.clientX;
            tilt.lastPointerClientY = e.clientY;

            try {
                container.releasePointerCapture(e.pointerId);
            } catch (_err) {}

            // Re-evaluate hover targets at release point
            this.setEnlargedTiltTargetFromPointerEvent(e);
            this.startEnlargedTiltLoop();
        };

        container.onpointercancel = (e) => {
            if (tilt.dragging && tilt.dragPointerId === e.pointerId) {
                tilt.dragging = false;
                tilt.dragPointerId = null;
                tilt.tgtDragX = 0;
                tilt.tgtDragY = 0;
                tilt.tgtOriginXPct = 50;
                tilt.tgtOriginYPct = 50;

                try {
                    container.releasePointerCapture(e.pointerId);
                } catch (_err) {}
            }

            tilt.hasLastPointer = false;
            this.setEnlargedTiltTargetsNeutral();
        };

        container.onpointerleave = () => {
            if (tilt.dragging) return;
            tilt.hasLastPointer = false;
            this.setEnlargedTiltTargetsNeutral();
        };

        this.elements.enlargedOverlay.classList.add("active");
    },

    hideEnlargedCard() {
        const container = this.elements.enlargedContainer;

        this.stopEnlargedTiltLoop();

        // Reset enlarged tilt state
        this.enlargedTilt.hasLastPointer = false;
        this.enlargedTilt.dragging = false;
        this.enlargedTilt.dragPointerId = null;

        if (container) {
            container.onpointerdown = null;
            container.onpointermove = null;
            container.onpointerup = null;
            container.onpointercancel = null;
            container.onpointerleave = null;

            container.classList.remove("tilt-active");
            container.style.setProperty("--rot-x", "0deg");
            container.style.setProperty("--rot-y", "0deg");
            container.style.setProperty("--tilt-scale", "1");
            container.style.setProperty("--mouse-x", "50%");
            container.style.setProperty("--mouse-y", "50%");
            container.style.setProperty("--drag-x", "0px");
            container.style.setProperty("--drag-y", "0px");
            container.style.setProperty("--origin-x", "50%");
            container.style.setProperty("--origin-y", "50%");
        }

        this.elements.enlargedOverlay.classList.remove("active");
    },

    getSortedLibraryWords(words) {
        const safeWords = Array.isArray(words) ? words.filter(Boolean) : [];
        const sortMode = (typeof App.getLibrarySort === "function")
            ? App.getLibrarySort()
            : "alphabetical";
        const dir = App.librarySortDirection || "asc";
        const dirMult = (dir === "asc") ? 1 : -1;

        const entries = safeWords.map((word) => {
            const data = State.library[word];
            const discovered = !!data;
            return {
                word,
                data,
                discovered,
                discoveredAt: discovered && Number.isFinite(data.datePerfected) ? data.datePerfected : 0,
                rarity: Engine.getWordRarity(word).stars,
                condition: discovered ? Engine.getVisualCondition(data) : -1
            };
        });

        const alphaCompare = (a, b) => a.word.localeCompare(b.word) * dirMult;
        
        const discoveredFirstCompare = (a, b) => {
            if (a.discovered === b.discovered) return 0;
            return a.discovered ? -1 : 1;
        };

        entries.sort((a, b) => {
            // 1. Determine if this mode requires Segmented Priority (Discovered First)
            const isSegmented = sortMode === "recent" || sortMode === "condition";

            if (isSegmented) {
                // Force discovered to top (This logic is NOT affected by dirMult)
                const discOrder = discoveredFirstCompare(a, b);
                if (discOrder !== 0) return discOrder;
            }

            // 2. Apply Mode-Specific Logic with Direction Support
            if (sortMode === "recent") {
                // Ascending = Newest First (Current -> Past)
                // Newest has higher timestamp, so (b - a) * 1 is newest first.
                return (b.discoveredAt - a.discoveredAt) * dirMult || alphaCompare(a, b);
            }

            if (sortMode === "rarity") {
                // Ascending = Common First (1 -> 5 stars)
                return (a.rarity - b.rarity) * dirMult || alphaCompare(a, b);
            }

            if (sortMode === "condition") {
                // Ascending = Poor First (0 -> 5 condition)
                return (a.condition - b.condition) * dirMult || (a.rarity - b.rarity) * dirMult || alphaCompare(a, b);
            }

            // Default: Alphabetical A -> Z
            return alphaCompare(a, b);
        });

        return entries.map((entry) => entry.word);
    },

    renderLibrary() {
        this.stopAllCardScrambles();
        this.resetAllMiniTilts();

        const modeName = State.currentMode === "survival"
            ? "Survival"
            : (State.currentMode === "marathon" ? "Marathon" : (State.currentMode === "daily" ? "Daily" : "Trials"));
        this.elements.libraryTitle.textContent = `LexDex: ${modeName}`;
        this.elements.libraryList.innerHTML = "";

        const words = [...new Set(Config.dictionary.map((item) => item.word))]
            .filter(Boolean);
        const sortedWords = this.getSortedLibraryWords(words);
        const discoveredCount = words.reduce((count, w) => count + (State.library[w] ? 1 : 0), 0);

        if (this.elements.libraryCounter) {
            this.elements.libraryCounter.textContent = `Collected: ${discoveredCount}/${words.length}`;
        }
        
        if (words.length === 0) {
            this.elements.libraryList.innerHTML = "<p>No words available.</p>";
            return;
        }

        sortedWords.forEach(w => {
            const rarity = Engine.getWordRarity(w);
            const data = State.library[w];
            const isDiscovered = !!data;

            const visualCond = isDiscovered ? Engine.getVisualCondition(data) : 2;
            const condClass = isDiscovered ? ` cond-${visualCond}` : "";
            
            const div = document.createElement('div');
            div.className = `library-card mini-card rarity-${rarity.stars}${isDiscovered ? "" : " undiscovered"}${condClass}`;
            div.dataset.word = w;
            div.dataset.discovered = isDiscovered ? "1" : "0";
            
            if (isDiscovered) {
                div.innerHTML = `
                    <div class="card-finish"></div>
                    <div class="card-word">${w}</div>
                `;

                // Lerp-driven tilt + effects: pointer sets targets, global RAF lerps motion
                div.onpointermove = (e) => this.setMiniTiltTargetFromPointerEvent(div, e);
                div.onpointerleave = () => this.setMiniTiltTargetsNeutral(div);
                div.onpointercancel = () => this.setMiniTiltTargetsNeutral(div);
            } else {
                div.innerHTML = `
                    <div class="card-word">${this.randomCrypticLabel(7)}</div>
                `;
            }

            this.elements.libraryList.appendChild(div);
        });

        const undiscoveredCards = this.elements.libraryList.querySelectorAll(".mini-card.undiscovered");
        undiscoveredCards.forEach((card) => {
            card.onmouseenter = () => this.startCardScramble(card);
            card.onmouseleave = () => this.stopCardScramble(card);
        });
        
        this.elements.libraryList.onclick = (e) => {
            const card = e.target.closest('.mini-card');
            if (card && card.dataset.discovered === "1") {
                this.showEnlargedCard(card.dataset.word);
            }
        };
    }
};

// 5. App Controller
const App = {
    audioUnlocked: false,
    isMuted: false,
    librarySort: "alphabetical",
    librarySortDirection: "asc",
    librarySortStorageKey: "lexdex_library_sort",
    librarySortDirectionStorageKey: "lexdex_library_sort_direction",

    normalizeLibrarySort(sortValue) {
        const normalized = (sortValue || "").toLowerCase();
        const allowed = ["alphabetical", "recent", "rarity", "condition"];
        return allowed.includes(normalized) ? normalized : "alphabetical";
    },

    getLibrarySort() {
        return this.normalizeLibrarySort(this.librarySort);
    },

    setLibrarySort(sortValue) {
        const normalized = this.normalizeLibrarySort(sortValue);
        this.librarySort = normalized;
        localStorage.setItem(this.librarySortStorageKey, normalized);
        this.updateCustomSortUI();
        return normalized;
    },

    toggleSortDirection() {
        this.librarySortDirection = this.librarySortDirection === "asc" ? "desc" : "asc";
        localStorage.setItem(this.librarySortDirectionStorageKey, this.librarySortDirection);
        this.updateCustomSortUI();
        if (State.isLibraryOpen) {
            UI.renderLibrary();
        }
    },

    loadLibrarySort() {
        const savedSort = localStorage.getItem(this.librarySortStorageKey);
        this.librarySort = this.normalizeLibrarySort(savedSort);

        const savedDir = localStorage.getItem(this.librarySortDirectionStorageKey);
        this.librarySortDirection = (savedDir === "desc") ? "desc" : "asc";

        this.updateCustomSortUI();
    },

    updateCustomSortUI() {
        if (UI.elements.currentSortLabel) {
            const labels = {
                alphabetical: "Alphabetical",
                recent: "Most Recent",
                rarity: "By Rarity",
                condition: "By Condition"
            };
            UI.elements.currentSortLabel.textContent = labels[this.librarySort] || "Alphabetical";
        }

        if (UI.elements.sortOptions) {
            UI.elements.sortOptions.forEach(opt => {
                opt.classList.toggle("selected", opt.dataset.value === this.librarySort);
            });
        }

        const orderBtn = document.getElementById("lexdex-sort-order-btn");
        if (orderBtn) {
            const icon = orderBtn.querySelector(".material-symbols-outlined");
            if (icon) {
                icon.textContent = this.librarySortDirection === "asc" ? "arrow_upward" : "arrow_downward";
            }
        }
    },

    normalizeMode(modeName) {
        const normalized = (modeName || "").toLowerCase();
        if (normalized === "survival") return "survival";
        if (normalized === "trials") return "trials";
        if (normalized === "marathon") return "marathon";
        if (normalized === "daily") return "daily";
        if (normalized === "practice") return "practice";
        return null;
    },

    toPublicModeName(modeName) {
        return this.normalizeMode(modeName);
    },

    getModeFromUrl() {
        try {
            const params = new URLSearchParams(window.location.search);
            return this.normalizeMode(params.get("mode"));
        } catch (_err) {
            return null;
        }
    },

    setUrlModeParam(modeName) {
        const publicMode = this.toPublicModeName(modeName);
        if (!publicMode || !window.history || !window.history.replaceState) return;

        try {
            const url = new URL(window.location.href);
            url.searchParams.set("mode", publicMode);
            window.history.replaceState({}, "", url.toString());
        } catch (_err) {
            // Ignore URL update failures in restricted browser contexts.
        }
    },

    setActiveModeButton(modeName) {
        const normalized = this.normalizeMode(modeName);
        if (!normalized) return;

        const navBtns = document.querySelectorAll(".nav-btn");
        navBtns.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.mode === normalized);
        });
    },

    getModeShareUrl(modeName) {
        const publicMode = this.toPublicModeName(modeName) || "survival";
        return `https://vossel.ca/lexdex?mode=${publicMode}`;
    },

    loadSettings() {
        this.isMuted = localStorage.getItem("lexdex_sound_muted") === "1";
        UI.updateSoundToggle(this.isMuted);
    },

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem("lexdex_sound_muted", this.isMuted ? "1" : "0");
        UI.updateSoundToggle(this.isMuted);
    },

    getExpectedMsPerChar(targetWPM = State.targetWPM) {
        if (!targetWPM || targetWPM <= 0) return 600;
        return 60000 / (targetWPM * 5);
    },

    getRecentCadenceMs(sampleSize = 3) {
        if (!State.keyIntervalsMs || State.keyIntervalsMs.length === 0) return null;
        const count = Math.max(1, Math.min(sampleSize, State.keyIntervalsMs.length));
        const recent = State.keyIntervalsMs.slice(-count);
        return recent.reduce((sum, ms) => sum + ms, 0) / recent.length;
    },

    computeCadenceWPMFromIntervals(intervalsMs) {
        if (!intervalsMs || intervalsMs.length === 0) return 0;

        const avgIntervalMs = intervalsMs.reduce((sum, ms) => sum + ms, 0) / intervalsMs.length;
        if (!Number.isFinite(avgIntervalMs) || avgIntervalMs <= 0) return 0;

        // avg ms/char -> chars per minute -> words per minute (5 chars = 1 word)
        return 60000 / (avgIntervalMs * 5);
    },

    computeFinalWPM(durationMs) {
        const word = State.word || "";
        const isShortWord = word.length > 0 && word.length <= 3;

        // Short words: stabilize WPM using cadence (avg inter-key interval).
        if (isShortWord) {
            const intervals = State.keyIntervalsMs || [];
            if (intervals.length >= 1) {
                return this.computeCadenceWPMFromIntervals(intervals);
            }
            // 1-letter words have 0 intervals; fall through to legacy time-based calc.
        }

        // Legacy time-based WPM (unchanged behavior for longer words)
        if (!Number.isFinite(durationMs) || durationMs <= 0) return 0;

        const effectiveLength = word.length <= 2
            ? Math.max(1, word.length - 1)
            : Math.max(1, word.length - 2);

        return Engine.calculateWPM(effectiveLength, durationMs);
    },

    getMarathonTimeRewardScale(nowMs = Date.now()) {
        // Reward stays at 100% until 1:00 is banked, then linearly decays to 10% by 10:00 banked.
        const decayStartMs = 60_000;
        const decayEndMs = 600_000;
        const minScale = 0.1;

        let timeLeftMs = 0;
        if (typeof State.marathonRemainingTime === 'number') {
            timeLeftMs = Math.max(0, State.marathonRemainingTime);
        } else if (State.marathonEndTime) {
            timeLeftMs = Math.max(0, State.marathonEndTime - nowMs);
        } else {
            return 1;
        }

        if (timeLeftMs <= decayStartMs) return 1;
        if (timeLeftMs >= decayEndMs) return minScale;

        const t = (timeLeftMs - decayStartMs) / (decayEndMs - decayStartMs);
        return 1 - (t * (1 - minScale));
    },

    getNearEndIdleLimitMs() {
        const cfg = Config.antiExploit;
        const expected = this.getExpectedMsPerChar();
        const recentCadence = this.getRecentCadenceMs(3);
        const cadenceBased = recentCadence
            ? recentCadence * cfg.nearEndIdleCadenceMultiplier
            : 0;
        const targetBased = expected * cfg.nearEndIdleTargetMultiplier;

        return Math.max(
            cfg.nearEndMinIdleMs,
            Math.min(cfg.nearEndMaxIdleMs, Math.max(targetBased, cadenceBased))
        );
    },

    shouldTriggerNearEndStall(nowMs) {
        if (State.currentMode !== "survival") return false;
        if (!State.startTime || State.isComplete) return false;
        if (!State.lastCorrectKeyAt || State.userInput.length === 0) return false;
        if (State.keyIntervalsMs.length < Config.antiExploit.nearEndMinSamples) return false;

        const progress = State.userInput.length / State.word.length;
        if (progress < Config.antiExploit.nearEndProgressThreshold) return false;

        const idleGap = nowMs - State.lastCorrectKeyAt;
        return idleGap > this.getNearEndIdleLimitMs();
    },

    recordCadenceSample(nowMs) {
        // For short words (<= 3), we want full cadence (e.g., 3 letters = 2 intervals)
        // even though `State.startTime` may not be set until the 2nd correct key.
        const allowBeforeStartTime = State.word && State.word.length <= 3;

        if (!State.startTime && !allowBeforeStartTime) return;

        if (State.lastCorrectKeyAt) {
            const interval = nowMs - State.lastCorrectKeyAt;
            if (Number.isFinite(interval) && interval > 0) {
                State.keyIntervalsMs.push(interval);
            }
        }

        State.lastCorrectKeyAt = nowMs;
    },

    passesPerfectConsistency() {
        const cfg = Config.antiExploit;
        const samples = State.keyIntervalsMs;

        if (!samples || samples.length < cfg.perfectMinIntervals) return true;

        const expected = this.getExpectedMsPerChar(State.targetWPM);
        if (!Number.isFinite(expected) || expected <= 0) return true;

        const averageDeviation = samples
            .map((ms) => Math.abs(ms - expected) / expected)
            .reduce((sum, value) => sum + value, 0) / samples.length;

        const maxInterval = Math.max(...samples);

        return averageDeviation <= cfg.perfectMaxAverageDeviation &&
               maxInterval <= expected * cfg.perfectMaxIntervalMultiplier;
    },

    beginSession() {
        if (!State.isStartGateOpen) return;
        UI.hideStartGate();
        this.unlockAudio();

        if (!localStorage.getItem("lexdex_has_played")) {
            localStorage.setItem("lexdex_has_played", "1");
            UI.showHelp();
        }
    },

    unlockAudio() {
        if (this.audioUnlocked) return;

        const audio = window.LexDexAudio;
        if (!audio || typeof audio.unlock !== "function") {
            this.audioUnlocked = true;
            return;
        }

        Promise.resolve(audio.unlock())
            .then((unlocked) => {
                if (unlocked) this.audioUnlocked = true;
            })
            .catch(() => {});
    },

    playAudioCue(cueMethod) {
        if (this.isMuted) return;

        const audio = window.LexDexAudio;
        if (!audio || typeof audio[cueMethod] !== "function") return;

        try {
            audio[cueMethod]();
        } catch (_err) {
            // Keep gameplay flow resilient even if audio errors.
        }
    },

    skipCurrentWord() {
        if (State.isStartGateOpen || State.isLibraryOpen || State.isHelpOpen) return;
        if (State.isResultScreen || State.isComplete) return;

        const mode = State.currentMode;
        if (mode === "daily") return; // Skipping disabled in daily mode

        if (mode === "trials") {
            if (State.trialsSkips <= 0) {
                this.playAudioCue("playFailure");
                UI.showFeedback("No Skips Left!", "error");
                return;
            }

            if (State.trialsSkips === 5) {
                localStorage.setItem("lexdex_trials_last_update_time", Date.now());
            }
            State.trialsSkips--;
            localStorage.setItem("lexdex_trials_skips", State.trialsSkips);
            
            // UI Juice: Skip used
            UI.triggerFlash(UI.elements.skipButton, "flash-red");
            UI.showParticle(UI.elements.skipButton, "-1 Skip", "red");

            // Trials: show skipped message then move to next word at Level 1 (no collection)
            this.playAudioCue("playFailure");
            UI.showFeedback(`Skipped (${State.trialsSkips}/5 remaining)`, "error");
            // Reset mastery level so the next word begins at Level 1 (20-40 WPM)
            State.masteryLevel = 1;
            State.firstTryCount = 0;
            State.lastResult = "FAILED"; // keep startNewRoom from scaling or treating as success
            State.timeoutId = setTimeout(() => this.startNewRoom(true), 400);
            return;
        }

        if (mode === "survival") {
            // Survival: lose one heart and advance to next word (no collection)
            State.hearts = Math.max(0, State.hearts - 1);
            UI.renderHUD();

            if (State.hearts <= 0) {
                // Game over
                State.isComplete = true;
                State.lastResult = "FAILED";
                if (State.animationFrameId) {
                    cancelAnimationFrame(State.animationFrameId);
                    State.animationFrameId = null;
                }
                UI.updatePaceFeedback(0);
                this.playAudioCue("playGameOver");
                State.isResultScreen = true;
                UI.showResult("GAME OVER", null);
                return;
            }

            this.playAudioCue("playFailure");
            UI.showFeedback("Skipped", "error");

            // Mark as failed so difficulty doesn't increase on next word
            State.lastResult = "FAILED";
            State.hasFailedCurrentLevel = true;
            // Advance to next word after a short delay
            State.timeoutId = setTimeout(() => this.startNewRoom(false), 400);
            return;
        }

        if (mode === "marathon") {
            // Marathon: subtract time = letters * 5 seconds, then advance
            const secondsLost = (State.word ? State.word.length : 0) * 5;
            const msLost = secondsLost * 1000;

            if (State.marathonRemainingTime) {
                State.marathonRemainingTime = Math.max(0, State.marathonRemainingTime - msLost);
                if (State.marathonRemainingTime <= 0) {
                    this.triggerMarathonGameOver();
                    return;
                }
            } else if (State.marathonEndTime) {
                State.marathonEndTime = State.marathonEndTime - msLost;
                if (State.marathonEndTime <= Date.now()) {
                    this.triggerMarathonGameOver();
                    return;
                }
            }

            this.playAudioCue("playFailure");
            UI.showFeedback(`-${secondsLost}s`, "error");
            // Mark lastResult as FAILED so startNewRoom(false) does not scale difficulty
            State.lastResult = "FAILED";
            State.timeoutId = setTimeout(() => this.startNewRoom(false), 400);
            return;
        }

        if (mode === "practice") {
            this.playAudioCue("playFailure");
            UI.showFeedback("Skipped", "error");
            State.lastResult = "FAILED";
            State.timeoutId = setTimeout(() => this.startNewRoom(false), 400);
            return;
        }

        // Fallback: treat as regular failure
        this.triggerFailure(null, "Skipped");
    },

    init() {
        State.loadLibrary();
        this.loadSettings();
        this.loadLibrarySort();

        const savedSkips = localStorage.getItem("lexdex_trials_skips");
        if (savedSkips !== null) {
            State.trialsSkips = parseInt(savedSkips, 10);
            
            if (State.trialsSkips < 5) {
                const lastUpdate = parseInt(localStorage.getItem("lexdex_trials_last_update_time") || "0", 10);
                if (lastUpdate > 0) {
                    const elapsed = Date.now() - lastUpdate;
                    const skipsEarned = Math.floor(elapsed / 300000);
                    if (skipsEarned > 0) {
                        State.trialsSkips = Math.min(5, State.trialsSkips + skipsEarned);
                        localStorage.setItem("lexdex_trials_skips", State.trialsSkips);
                        
                        const newUpdateTime = lastUpdate + (skipsEarned * 300000);
                        if (State.trialsSkips < 5) {
                            localStorage.setItem("lexdex_trials_last_update_time", newUpdateTime);
                        } else {
                            localStorage.removeItem("lexdex_trials_last_update_time");
                        }
                    }
                }
            }
        }

        setInterval(() => {
            if (State.trialsSkips < 5) {
                const lastUpdate = parseInt(localStorage.getItem("lexdex_trials_last_update_time") || "0", 10);
                if (lastUpdate > 0 && Date.now() - lastUpdate >= 300000) {
                    State.trialsSkips++;
                    localStorage.setItem("lexdex_trials_skips", State.trialsSkips);
                    
                    if (State.trialsSkips < 5) {
                        localStorage.setItem("lexdex_trials_last_update_time", Date.now());
                    } else {
                        localStorage.removeItem("lexdex_trials_last_update_time");
                    }
                    UI.renderHUD();
                }
            }
        }, 1000); // Check every second instead of 5 mins for better offline sync resolution
        
        // 1. Map data instantly
        Engine.loadDictionary();
        
        // 2. Show splash screen
        UI.showLoading(true);

        // 3. Deliberate splash delay for polish
        State.timeoutId = setTimeout(() => {
            UI.showLoading(false);
            
            // 4. Attach listeners ONLY after loading
            window.addEventListener("keydown", (e) => this.handleInput(e));
            window.addEventListener("mousemove", () => UI.showPeripheralUI());
            
            const navBtns = document.querySelectorAll(".nav-btn");
            navBtns.forEach(btn => {
                btn.addEventListener("click", (e) => {
                    navBtns.forEach(b => b.classList.remove("active"));
                    e.target.classList.add("active");
                    e.target.blur();
                    this.setMode(e.target.dataset.mode);
                    this.setUrlModeParam(e.target.dataset.mode);
                });
            });

            UI.elements.enlargedOverlay.onclick = (e) => {
                if (e.target === UI.elements.enlargedOverlay) {
                    UI.hideEnlargedCard();
                }
            };

            if (UI.elements.libraryModal) {
                UI.elements.libraryModal.onclick = (e) => {
                    if (e.target === UI.elements.libraryModal && State.isLibraryOpen) {
                        UI.toggleLibrary();
                    }
                };
            }

            if (UI.elements.libraryPanel) {
                UI.elements.libraryPanel.addEventListener("scroll", () => UI.updateHeaderScroll());
            }

            if (UI.elements.customSortDropdown) {
                const dropdown = UI.elements.customSortDropdown;
                const trigger = dropdown.querySelector(".lexdex-select-trigger");

                trigger.onclick = (e) => {
                    e.stopPropagation();
                    dropdown.classList.toggle("active");
                };

                UI.elements.sortOptions.forEach(opt => {
                    opt.onclick = (e) => {
                        e.stopPropagation();
                        const val = opt.dataset.value;
                        this.setLibrarySort(val);
                        dropdown.classList.remove("active");
                        if (State.isLibraryOpen) {
                            UI.renderLibrary();
                        }
                    };
                });

                document.addEventListener("click", () => {
                    dropdown.classList.remove("active");
                });

                const orderBtn = document.getElementById("lexdex-sort-order-btn");
                if (orderBtn) {
                    orderBtn.onclick = () => {
                        this.toggleSortDirection();
                    };
                }
            }

            if (UI.elements.helpBtn) {
                UI.elements.helpBtn.onclick = () => UI.toggleHelp();
            }

            if (UI.elements.closeHelpBtn) {
                UI.elements.closeHelpBtn.onclick = () => UI.hideHelp();
            }

            if (UI.elements.helpNextBtn) {
                UI.elements.helpNextBtn.onclick = () => {
                    if (UI.currentHelpPage < 4) {
                        UI.currentHelpPage++;
                        UI.updateHelpPage();
                    } else {
                        UI.hideHelp();
                    }
                };
            }

            if (UI.elements.helpBackBtn) {
                UI.elements.helpBackBtn.onclick = () => {
                    if (UI.currentHelpPage > 1) {
                        UI.currentHelpPage--;
                        UI.updateHelpPage();
                    }
                };
            }

            if (UI.elements.helpModal) {
                UI.elements.helpModal.onclick = (e) => {
                    if (e.target === UI.elements.helpModal) {
                        UI.hideHelp();
                    }
                };
            }

            if (UI.elements.helpExampleCard) {
                UI.elements.helpExampleCard.onpointermove = (e) => UI.setMiniTiltTargetFromPointerEvent(UI.elements.helpExampleCard, e);
                UI.elements.helpExampleCard.onpointerleave = () => UI.setMiniTiltTargetsNeutral(UI.elements.helpExampleCard);
                UI.elements.helpExampleCard.onpointercancel = () => UI.setMiniTiltTargetsNeutral(UI.elements.helpExampleCard);
            }

            if (UI.elements.soundToggleBtn) {
                UI.elements.soundToggleBtn.onclick = () => this.toggleMute();
            }

            if (UI.elements.startOverlay) {
                UI.elements.startOverlay.onclick = () => this.beginSession();
            }

            if (UI.elements.shareBtn) {
                UI.elements.shareBtn.onclick = () => {
                    const text = UI.elements.shareBtn.dataset.shareText;
                    if (text) {
                        navigator.clipboard.writeText(text).then(() => {
                            const textSpan = document.getElementById("share-btn-text");
                            const iconSpan = UI.elements.shareBtn.querySelector(".material-symbols-outlined");
                            
                            textSpan.textContent = "Copied to clipboard";
                            iconSpan.textContent = "check";
                            UI.elements.shareBtn.classList.add("copied");
                            
                            setTimeout(() => {
                                textSpan.textContent = "Share Results";
                                iconSpan.textContent = "ios_share";
                                UI.elements.shareBtn.classList.remove("copied");
                            }, 2000);
                        }).catch(err => {
                            console.error('Failed to copy: ', err);
                        });
                    }
                };
            }

            let initialMode = this.getModeFromUrl();
            let shouldWriteInitialModeToUrl = true;

            if (!initialMode) {
                // Default to daily, unless today's daily is already completed.
                // Keep clean /lexdex URL when daily is available.
                let dailyCompleted = false;
                const saved = localStorage.getItem("lexdex_daily_state");
                const todayString = new Date().toLocaleDateString('en-CA');
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved);
                        if (parsed.date === todayString && parsed.completed) {
                            dailyCompleted = true;
                        }
                    } catch(e) {}
                }

                if (dailyCompleted) {
                    initialMode = "trials";
                    shouldWriteInitialModeToUrl = true;
                } else {
                    initialMode = "daily";
                    shouldWriteInitialModeToUrl = false;
                }
            }

            this.setMode(initialMode);
            if (shouldWriteInitialModeToUrl) {
                this.setUrlModeParam(initialMode);
            }
            UI.showStartGate();
        }, 800);
    },

    setMode(modeName) {
        const normalizedMode = this.normalizeMode(modeName) || "survival";
        UI.showPeripheralUI();

        if (State.timeoutId) {
            clearTimeout(State.timeoutId);
            State.timeoutId = null;
        }
        if (State.animationFrameId) {
            cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
        }
        if (State.marathonLoopId) {
            cancelAnimationFrame(State.marathonLoopId);
            State.marathonLoopId = null;
        }

        UI.elements.feedback.className = "";
        UI.elements.wordDisplay.className = "";
        
        State.currentMode = normalizedMode;
        State.loadLibrary();
        State.lastResult = null; // Clear state on mode switch
        
        let loadedState = false;
        if (normalizedMode === "survival" || normalizedMode === "marathon" || normalizedMode === "practice") {
            State.resetRun();
            if (normalizedMode === "marathon") {
                State.wordsCleared = 0;
                State.currentWordAttempts = 1;
                State.marathonEndTime = 0;
                UI.renderTimer(60000);
            }
        } else if (normalizedMode === "trials") {
            loadedState = State.loadTrialsState();
            if (!loadedState) {
                State.masteryLevel = 1;
            }
        } else if (normalizedMode === "daily") {
            loadedState = State.loadDailyState();
            if (!loadedState) {
                State.masteryLevel = 1;
            }
        }

        // If we loaded an existing trials state, we don't want startNewRoom to generate a new word
        this.startNewRoom(!loadedState);
        this.setActiveModeButton(normalizedMode);
    },

    startNewRoom(isNewRun = false) {
        State.hasFailedCurrentLevel = false;

        if (State.currentMode === "survival" || State.currentMode === "marathon" || State.currentMode === "practice") {
            State.firstTryCount = 0;
            if (isNewRun) {
                State.resetRun();
                State.lastResult = null;
                State.word = Engine.getRandomWord();
                State.runStartMs = 0;
                if (State.currentMode === "marathon") {
                    State.wordsCleared = 0;
                    State.currentWordAttempts = 1;
                    State.marathonEndTime = 0;
                    UI.renderTimer(60000);
                }
            } else {
                const oldWPM = State.targetWPM;
                if (State.lastResult === "SUCCESS") {
                    // Progression: Word was cleared successfully
                    if (State.currentMode === "survival") {
                        State.room++;
                        UI.renderHUD();
                        UI.triggerFlash(UI.elements.room, "pulse-glow");
                    } else if (State.currentMode === "marathon") {
                        State.wordsCleared++;
                        UI.renderHUD();
                        UI.triggerFlash(UI.elements.room, "pulse-glow");
                    } else if (State.currentMode === "practice") {
                        State.practiceCleared++;
                        UI.renderHUD();
                        UI.triggerFlash(UI.elements.room, "pulse-glow");
                    }
                    if (State.currentMode !== "practice") {
                        Engine.scaleDifficulty();
                    }
                }
                if (State.targetWPM !== oldWPM) {
                    UI.renderHUD(); // Render again to show new target
                    UI.triggerFlash(UI.elements.target, "pulse-glow");
                }
                State.word = Engine.getRandomWord();
            }
        } else if (State.currentMode === "trials" || State.currentMode === "daily") {
            if (isNewRun) {
                // Word Reset: check if we just cleared Level 5
                if (State.lastResult === "SUCCESS") {
                    State.masteryLevel = 1;
                    UI.renderHUD();
                    UI.triggerFlash(UI.elements.room, "pulse-glow");
                    UI.triggerFlash(UI.elements.target, "pulse-glow");
                }
                State.firstTryCount = 0;
                State.word = State.currentMode === "daily" ? Engine.getDailyWord() : Engine.getRandomWord();
                if (State.currentMode === "trials") State.saveTrialsState();
                else State.saveDailyState();
            } else {
                // Progression logic for Mastery (Level 1->2, etc.)
                if (State.lastResult === "SUCCESS") {
                    if (State.masteryLevel < 5) {
                        State.masteryLevel++;
                        UI.renderHUD();
                        UI.triggerFlash(UI.elements.room, "pulse-glow");
                        UI.triggerFlash(UI.elements.target, "pulse-glow");
                    }
                }
                if (State.currentMode === "trials") State.saveTrialsState();
                else State.saveDailyState();
            }
            State.lastResult = null; // Clear success state after use
            
        }
        
        State.resetTyping();
        State.isResultScreen = false;
        
        if (State.currentMode === "marathon" && State.marathonEndTime > 0) {
            this.resumeMarathonTimer();
        }

        UI.hideResult();
        UI.elements.wordDisplay.className = "";
        UI.elements.feedback.className = "";
        UI.elements.feedback.textContent = "";
        
        UI.renderTyping();
        UI.renderHUD();
        
        // Show daily complete message if applicable (after clearing everything else)
        if (State.currentMode === "daily" && State.dailyCompleted) {
            UI.showFeedback("Daily complete! Practice, or try other modes.", "success");
        }

        UI.updatePaceFeedback(0);
    },

    handleInput(e) {
        if (State.isStartGateOpen) return;

        this.unlockAudio();

        if (e.key === "Escape") {
            if (State.isHelpOpen) {
                UI.hideHelp();
            } else if (UI.elements.enlargedOverlay && UI.elements.enlargedOverlay.classList.contains("active")) {
                UI.hideEnlargedCard();
            } else if (State.isLibraryOpen) {
                UI.toggleLibrary();
            }
            return;
        }

        // Only allow Tab if we haven't started typing and not on result screen (unless Game Over)
        if (e.key === "Tab") {
            e.preventDefault();
            if (State.isHelpOpen) return;

            const isGameOver = State.isResultScreen && (
                (State.currentMode === "survival" && State.hearts <= 0) || 
                (State.currentMode === "marathon" && State.lastResult === "FAILED")
            );

            if ((State.userInput.length === 0 && !State.isResultScreen && !State.isComplete) || isGameOver) {
                UI.toggleLibrary();
            }
            return;
        }

        // Block other inputs if help/library overlays are open
        if (State.isLibraryOpen || State.isHelpOpen) return;

        // Allow left/right arrows to switch modes if we haven't started typing
        if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && State.userInput.length === 0 && !State.isResultScreen && !State.isComplete) {
            e.preventDefault();
            const modes = ["daily", "trials", "survival", "marathon", "practice"];
            const currentIndex = modes.indexOf(State.currentMode);
            if (currentIndex !== -1) {
                let newIndex = e.key === "ArrowLeft" ? currentIndex - 1 : currentIndex + 1;
                if (newIndex < 0) newIndex = modes.length - 1;
                if (newIndex >= modes.length) newIndex = 0;
                
                const newMode = modes[newIndex];
                this.setActiveModeButton(newMode);
                this.setUrlModeParam(newMode);
                this.setMode(newMode);
            }
            return;
        }

        // Handle enter/space for result screen navigation
        if (e.key === " " || e.key === "Enter") {
            if (State.isResultScreen) {
                e.preventDefault();
                // If it's a GAME OVER for modes that require a full reset (endless when hearts depleted,
                // or marathon when the run failed), start a fresh run; otherwise continue normally.
                if (State.currentMode === "survival" && State.hearts <= 0) {
                    this.startNewRoom(true);
                } else if (State.currentMode === "marathon" && State.lastResult === "FAILED") {
                    this.startNewRoom(true);
                } else {
                    this.startNewRoom(false);
                }
                return;
            }

            // Space: skip current word via centralized handler
            if (e.key === " ") {
                e.preventDefault();
                if (State.isStartGateOpen || State.isLibraryOpen || State.isHelpOpen) return;
                if (State.isResultScreen || State.isComplete) return;
                this.skipCurrentWord();
                return;
            }

            // Enter: no special behavior during active play (preserve existing behavior)
            return;
        }

        // Ignore regular typing if on result screen or done
        if (State.isResultScreen || State.isComplete) return;

        if (e.key.length === 1) {
            UI.hidePeripheralUI();
        }

        const newInput = Engine.validateKey(e.key);
        
        if (newInput === null) {
            this.triggerFailure(null, "Miss");
            return;
        }

        const nowMs = Date.now();
        if (this.shouldTriggerNearEndStall(nowMs)) {
            this.triggerFailure(null, "Stalled");
            return;
        }

        const didAdvanceInput = newInput.length === State.userInput.length + 1;
        if (didAdvanceInput) {
            this.playAudioCue("playType");
        }

        // Start Marathon timer on the VERY FIRST keystroke for immediate feedback
        if (State.currentMode === "marathon" && !State.marathonEndTime && newInput.length === 1) {
            State.runStartMs = Date.now();
            State.marathonEndTime = Date.now() + 60000;
            this.startMarathonLoop();
        }

        // Start pace timer on 1st key for very short words (1-2 chars), 2nd key otherwise.
        if (!State.startTime) {
            const isFirstCorrect = newInput.length === 1;
            const isSecondCorrect = newInput.length === 2;
            
            if (State.word.length <= 2 && isFirstCorrect) {
                State.startTime = Date.now();
                this.startPaceLoop();
            } else if (isSecondCorrect) {
                State.startTime = Date.now();
                this.startPaceLoop();
            }
        }
        
        if (newInput.length > State.word.length) return;
        
        if (didAdvanceInput) {
            this.recordCadenceSample(nowMs);
        }

        State.userInput = newInput;
        UI.renderTyping();

        if (State.userInput === State.word) {
            this.handleCompletion();
        }
    },

    startPaceLoop() {
        if (State.currentMode === "trials") return;

        const loop = () => {
            if (State.isComplete) return;

            // Short words: use cadence-based live pace (matches final scoring model)
            if (State.word && State.word.length <= 3) {
                const intervals = State.keyIntervalsMs || [];
                if (intervals.length >= 1) {
                    const recent = intervals.slice(-3);
                    const pace = this.computeCadenceWPMFromIntervals(recent);

                    const feedbackRange = Math.max(12, State.successWindow * 3);
                    const distance = Math.abs(pace - State.targetWPM);
                    const closeness = 1 - Math.min(1, distance / feedbackRange);
                    UI.updatePaceFeedback(closeness);
                } else {
                    // Not enough data yet (e.g., before 2nd correct key)
                    UI.updatePaceFeedback(0);
                }

                State.animationFrameId = requestAnimationFrame(loop);
                return;
            }

            // Longer words: keep existing time-based glow behavior
            const elapsedMs = Date.now() - State.startTime;
            const elapsedMinutes = elapsedMs / 60000;
            
            if (elapsedMinutes > 0.01) {
                const effectiveLength = State.word.length <= 2 
                    ? Math.max(1, State.userInput.length - 1) 
                    : Math.max(1, State.userInput.length - 2);
                
                const pace = (effectiveLength / 5) / elapsedMinutes;

                const feedbackRange = Math.max(12, State.successWindow * 3);
                const distance = Math.abs(pace - State.targetWPM);
                const closeness = 1 - Math.min(1, distance / feedbackRange);
                UI.updatePaceFeedback(closeness);
            }
            
            State.animationFrameId = requestAnimationFrame(loop);
        };
        State.animationFrameId = requestAnimationFrame(loop);
    },

    startMarathonLoop() {
        if (State.marathonLoopId) return;
        const loop = () => {
            if (State.isComplete || State.isLibraryOpen || State.isHelpOpen) {
                State.marathonLoopId = requestAnimationFrame(loop);
                return;
            }

            const timeLeftMs = State.marathonEndTime - Date.now();
            
            if (timeLeftMs <= 0) {
                UI.renderTimer(0);
                this.triggerMarathonGameOver();
                return; // exit loop
            }

            UI.renderTimer(timeLeftMs);
            State.marathonLoopId = requestAnimationFrame(loop);
        };
        State.marathonLoopId = requestAnimationFrame(loop);
    },

    pauseMarathonTimer() {
        if (State.currentMode !== "marathon" || !State.marathonEndTime) return;
        // Store remaining time instead of absolute end time
        State.marathonRemainingTime = State.marathonEndTime - Date.now();
    },

    resumeMarathonTimer() {
        if (State.currentMode !== "marathon") return;
        if (State.marathonRemainingTime) {
            State.marathonEndTime = Date.now() + State.marathonRemainingTime;
            State.marathonRemainingTime = null;
        }
        if (!State.marathonLoopId && State.marathonEndTime > 0) {
            this.startMarathonLoop();
        }
    },

    triggerMarathonGameOver() {
        State.isComplete = true;
        State.lastResult = "FAILED";
        if (State.animationFrameId) {
            cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
        }
        if (State.marathonLoopId) {
            cancelAnimationFrame(State.marathonLoopId);
            State.marathonLoopId = null;
        }
        UI.updatePaceFeedback(0);
        this.playAudioCue("playGameOver");
        State.isResultScreen = true;
        UI.showResult("GAME OVER", null);
    },

    triggerFailure(wpm, reason) {
        State.isComplete = true;
        State.lastResult = "FAILED";
        State.hasFailedCurrentLevel = true;
        
        if (State.animationFrameId) {
            cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
        }
        UI.updatePaceFeedback(0);
        
        if (State.currentMode === "survival") {
            State.hearts--;
            
            // UI Juice: Heart loss
            UI.triggerFlash(UI.elements.hearts, "flash-red");
            UI.showParticle(UI.elements.hearts, "-1 ❤️", "red");
            
            UI.renderHUD();
            
            if (State.hearts <= 0) {
                this.playAudioCue("playGameOver");
                State.isResultScreen = true;
                UI.showResult("GAME OVER", wpm);
            } else {
                this.playAudioCue("playFailure");
                UI.showFeedback(reason ? reason : "Failed", "error");
                State.timeoutId = setTimeout(() => {
                    State.resetTyping();
                    UI.elements.feedback.textContent = "";
                    UI.elements.feedback.className = "";
                    UI.renderTyping();
                }, 500);
            }
        } else if (State.currentMode === "marathon") {
            this.playAudioCue("playFailure");
            State.currentWordAttempts++;
            UI.renderHUD();
            UI.showFeedback(reason ? reason : "Failed", "error");
            State.timeoutId = setTimeout(() => {
                State.resetTyping();
                UI.elements.feedback.textContent = "";
                UI.elements.feedback.className = "";
                UI.renderTyping();
            }, 500);
        } else {
            // Mastery Mode handles failures safely without Game Over
            this.playAudioCue("playFailure");
            UI.renderHUD();
            UI.showFeedback(reason ? reason : "Failed", "error");
            State.timeoutId = setTimeout(() => {
                State.resetTyping();
                UI.elements.feedback.textContent = "";
                UI.elements.feedback.className = "";
                UI.renderTyping();
            }, 500);
        }
    },

    handleCompletion() {
        State.isComplete = true;
        if (State.animationFrameId) {
            cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
        }
        UI.updatePaceFeedback(0);
        
        const durationMs = State.startTime ? (Date.now() - State.startTime) : 0;
        const wpm = this.computeFinalWPM(durationMs);
        const finalWPM = Math.round(wpm);
        
        if (State.currentMode === "survival" || State.currentMode === "practice") {
            const minTarget = State.targetWPM - State.successWindow;
            const maxTarget = State.targetWPM + State.successWindow;
            const isExactTarget = finalWPM === State.targetWPM;
            const hasConsistentPace = this.passesPerfectConsistency();

            if (isExactTarget && hasConsistentPace) {
                State.lastResult = "SUCCESS";
                
                if (State.currentMode === "survival") {
                    State.library[State.word] = { datePerfected: Date.now(), bestWPM: finalWPM };
                    State.saveLibrary();
                    State.perfectsScored++;

                    // Award a heart for perfect collection in Survival (endless)
                    State.hearts = (typeof State.hearts === 'number') ? State.hearts + 1 : 1;
                    
                    // UI Juice: Perfect collection & Heart gain
                    UI.triggerFlash(UI.elements.hearts, "flash-gold");
                    UI.showParticle(UI.elements.hearts, "+1 ❤️", "gold");
                    
                    const lexdexBtn = document.getElementById("instruction-display");
                    UI.triggerFlash(lexdexBtn, "flash-gold");
                    UI.showParticle(lexdexBtn, "+1 Collected", "gold");
                }
                
                this.playAudioCue("playPerfect");
                UI.showFeedback(State.currentMode === "survival" ? `PERFECT! ${finalWPM} WPM (Collected) +1 Heart` : `PERFECT! ${finalWPM} WPM`, "perfect");
                UI.updatePaceFeedback(1);
                State.timeoutId = setTimeout(() => this.startNewRoom(false), 1000);
            } else if (finalWPM >= minTarget && finalWPM <= maxTarget) {
                State.lastResult = "SUCCESS";
                
                this.playAudioCue("playSuccess");
                UI.showFeedback(
                    isExactTarget && !hasConsistentPace
                        ? `Success! ${finalWPM} WPM (Uneven Pace)`
                        : `Success! ${finalWPM} WPM`,
                    "success"
                );
                UI.elements.wordDisplay.classList.add("success-flash");
                State.timeoutId = setTimeout(() => this.startNewRoom(false), 1000);
            } else {
                this.triggerFailure(finalWPM, finalWPM < minTarget ? "Too Slow" : "Too Fast");
            }
        } else if (State.currentMode === "marathon") {
            const minTarget = State.targetWPM - State.successWindow;
            const maxTarget = State.targetWPM + State.successWindow;
            const isExactTarget = finalWPM === State.targetWPM;
            const hasConsistentPace = this.passesPerfectConsistency();

            if (isExactTarget && hasConsistentPace) {
                State.lastResult = "SUCCESS";
                State.library[State.word] = { datePerfected: Date.now(), bestWPM: finalWPM };
                State.saveLibrary();
                
                // UI Juice: Perfect collection
                const lexdexBtn = document.getElementById("instruction-display");
                UI.triggerFlash(lexdexBtn, "flash-gold");
                UI.showParticle(lexdexBtn, "+1 Collected", "gold");

                this.playAudioCue("playPerfect");
                UI.showFeedback(`PERFECT! ${finalWPM} WPM (Collected)`, "perfect");
                UI.updatePaceFeedback(1);
            } else if (finalWPM >= minTarget && finalWPM <= maxTarget) {
                State.lastResult = "SUCCESS";
                this.playAudioCue("playSuccess");
                UI.showFeedback(
                    isExactTarget && !hasConsistentPace
                        ? `Success! ${finalWPM} WPM (Uneven Pace)`
                        : `Success! ${finalWPM} WPM`,
                    "success"
                );
                UI.elements.wordDisplay.classList.add("success-flash");
            } else {
                this.triggerFailure(finalWPM, finalWPM < minTarget ? "Too Slow" : "Too Fast");
                UI.renderHUD();
                return;
            }

            // Success processing
            this.pauseMarathonTimer();
            
            const multiplier = State.currentWordAttempts === 1 ? 2 : (State.currentWordAttempts === 2 ? 1 : 0.5);
            const baseTimeAddedMs = State.word.length * multiplier * 1000;
            const rewardScale = this.getMarathonTimeRewardScale();
            const timeAddedMs = baseTimeAddedMs * rewardScale;
            State.marathonRemainingTime += timeAddedMs;
            
            UI.showTimeFeedback(timeAddedMs / 1000);
            State.currentWordAttempts = 1;
            
            State.timeoutId = setTimeout(() => this.startNewRoom(false), 1000);
        } else if (State.currentMode === "trials" || State.currentMode === "daily") {
            const range = Config.masteryLevels[State.masteryLevel];
            
            if (finalWPM >= range.min && finalWPM <= range.max) {
                State.lastResult = "SUCCESS";
                
                if (!State.hasFailedCurrentLevel) {
                    State.firstTryCount++;
                }
                
                if (State.masteryLevel === 5) {
                    const isPracticeRun = State.currentMode === "daily" && State.dailyCompleted;

                    if (!isPracticeRun) {
                        const existingRecord = State.library[State.word];
                        const newCondition = State.firstTryCount;
                        
                        let shouldSave = false;
                        if (!existingRecord) {
                            shouldSave = true;
                        } else {
                            const oldCondition = existingRecord.condition || 0;
                            if (newCondition > oldCondition) {
                                shouldSave = true;
                            } else if (newCondition === oldCondition && finalWPM > existingRecord.bestWPM) {
                                shouldSave = true;
                            }
                        }

                        if (shouldSave) {
                            State.library[State.word] = { 
                                datePerfected: Date.now(), 
                                bestWPM: finalWPM,
                                condition: newCondition 
                            };
                            State.saveLibrary();

                            // UI Juice: Collection
                            const lexdexBtn = document.getElementById("instruction-display");
                            UI.triggerFlash(lexdexBtn, "flash-gold");
                            UI.showParticle(lexdexBtn, "+1 Collected", "gold");
                        }
                    }
                    
                    if (State.currentMode === "daily") {
                        State.dailyCompleted = true;
                    } else if (State.currentMode === "trials" && State.trialsSkips < 5) {
                        State.trialsSkips++;
                        localStorage.setItem("lexdex_trials_skips", State.trialsSkips);
                        
                        // UI Juice: Skips gain
                        UI.triggerFlash(UI.elements.skipButton, "flash-gold");
                        UI.showParticle(UI.elements.skipButton, "+1 Skip", "gold");
                    }
                    
                    this.playAudioCue("playPerfect");
                    UI.showFeedback(isPracticeRun ? `LEVEL 5 CLEARED! ${finalWPM} WPM (Practice)` : `LEVEL 5 CLEARED! ${finalWPM} WPM (Collected)`, "perfect");
                    UI.updatePaceFeedback(1);
                    
                    State.timeoutId = setTimeout(() => this.startNewRoom(true), 1000);
                } else {
                    this.playAudioCue("playSuccess");
                    UI.showFeedback(`Success! ${finalWPM} WPM`, "success");
                    UI.elements.wordDisplay.classList.add("success-flash");
                    State.timeoutId = setTimeout(() => this.startNewRoom(false), 1000);
                }
            } else {
                this.triggerFailure(finalWPM, finalWPM < range.min ? "Too Slow" : "Too Fast");
            }
        }
        
        UI.renderHUD();
    }
};

App.init();
