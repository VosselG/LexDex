(function () {
    const AudioSystem = {
        config: {
            masterVolume: 0.18,
            defaultEnvelope: {
                attack: 0.004,
                decay: 0.08,
                sustain: 0.7,
                release: 0.1
            },
            cues: {
                type: {
                    gain: 0.34,
                    cooldownMs: 18,
                    waveform: "square",
                    envelope: { attack: 0.001, decay: 0.018, sustain: 0.3, release: 0.02 },
                    noiseBursts: [
                        {
                            time: 0,
                            duration: 0.02,
                            gainMul: 1,
                            filterType: "bandpass",
                            frequency: 3400,
                            q: 1.2
                        }
                    ],
                    tones: [
                        { frequency: 1320, time: 0, duration: 0.012, gainMul: 0.3 },
                        { frequency: 980, time: 0.006, duration: 0.01, gainMul: 0.18 }
                    ]
                },
                miss: {
                    gain: 0.45,
                    cooldownMs: 45,
                    waveform: "sawtooth",
                    envelope: { attack: 0.002, decay: 0.04, sustain: 0.5, release: 0.04 },
                    tones: [
                        { frequency: 140, time: 0, duration: 0.05, gainMul: 1 }
                    ]
                },
                failure: {
                    gain: 0.8,
                    cooldownMs: 120,
                    waveform: "sawtooth",
                    envelope: { attack: 0.001, decay: 0.03, sustain: 0.45, release: 0.05 },
                    tones: [
                        { frequency: 200, time: 0, duration: 0.085, gainMul: 1 },
                        { frequency: 140, time: 0.2, duration: 0.085, gainMul: 1 }
                    ]
                },
                gameOver: {
                    gain: 0.95,
                    cooldownMs: 300,
                    waveform: "triangle",
                    envelope: { attack: 0.004, decay: 0.12, sustain: 0.58, release: 0.2 },
                    tones: [
                        { frequency: 220, time: 0, duration: 0.16, gainMul: 1 },
                        { frequency: 164.81, time: 0.12, duration: 0.2, gainMul: 1 },
                        { frequency: 110, time: 0.28, duration: 0.42, gainMul: 0.9 }
                    ]
                },
                success: {
                    gain: 0.7,
                    cooldownMs: 120,
                    waveform: "sine",
                    envelope: { attack: 0.003, decay: 0.06, sustain: 0.65, release: 0.08 },
                    tones: [
                        { frequency: 440, time: 0, duration: 0.09, gainMul: 1 },
                        { frequency: 659.25, time: 0.085, duration: 0.11, gainMul: 1 }
                    ]
                },
                perfect: {
                    gain: 0.85,
                    cooldownMs: 120,
                    waveform: "triangle",
                    envelope: { attack: 0.003, decay: 0.07, sustain: 0.75, release: 0.09 },
                    tones: [
                        { frequency: 523.25, time: 0, duration: 0.1, gainMul: 1 },
                        { frequency: 659.25, time: 0.07, duration: 0.1, gainMul: 1 },
                        { frequency: 783.99, time: 0.14, duration: 0.14, gainMul: 1 },
                        { frequency: 1046.5, time: 0.16, duration: 0.08, gainMul: 0.5, waveform: "sine" }
                    ]
                }
            }
        },

        context: null,
        masterGain: null,
        noiseBuffer: null,
        supported: true,
        lastCueAt: {},

        ensureContext() {
            if (!this.supported) return null;
            if (this.context) return this.context;

            const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextCtor) {
                this.supported = false;
                return null;
            }

            try {
                this.context = new AudioContextCtor();
                this.masterGain = this.context.createGain();
                this.masterGain.gain.value = this.config.masterVolume;
                this.masterGain.connect(this.context.destination);
                this.noiseBuffer = null;
                return this.context;
            } catch (_err) {
                this.supported = false;
                this.context = null;
                this.masterGain = null;
                this.noiseBuffer = null;
                return null;
            }
        },

        async unlock() {
            const ctx = this.ensureContext();
            if (!ctx) return false;
            if (ctx.state === "suspended") {
                try {
                    await ctx.resume();
                } catch (_err) {
                    return false;
                }
            }
            return ctx.state !== "closed";
        },

        getCue(cueName) {
            return this.config.cues[cueName] || null;
        },

        canPlayCue(cueName) {
            const cue = this.getCue(cueName);
            if (!cue) return false;

            const now = Date.now();
            const cooldown = cue.cooldownMs || 0;
            const lastAt = this.lastCueAt[cueName] || 0;
            if (now - lastAt < cooldown) return false;
            this.lastCueAt[cueName] = now;
            return true;
        },

        mergeEnvelope(cueEnvelope) {
            return Object.assign({}, this.config.defaultEnvelope, cueEnvelope || {});
        },

        withEnvelope(startTime, duration, peakGain, envelope) {
            const ctx = this.context;
            const gainNode = ctx.createGain();
            const env = this.mergeEnvelope(envelope);

            const attackEnd = startTime + env.attack;
            const decayEnd = attackEnd + env.decay;
            const releaseStart = Math.max(startTime, startTime + duration - env.release);
            const sustainGain = peakGain * env.sustain;

            gainNode.gain.setValueAtTime(0.0001, startTime);
            gainNode.gain.linearRampToValueAtTime(peakGain, attackEnd);
            gainNode.gain.linearRampToValueAtTime(sustainGain, decayEnd);
            gainNode.gain.setValueAtTime(sustainGain, releaseStart);
            gainNode.gain.linearRampToValueAtTime(0.0001, startTime + duration);

            gainNode.connect(this.masterGain);
            return gainNode;
        },

        playTone(frequency, startTime, duration, type, gain, envelope) {
            const ctx = this.context;
            if (!ctx || !this.masterGain) return;
            if (!Number.isFinite(frequency) || frequency <= 0) return;

            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.setValueAtTime(frequency, startTime);

            const envelopeNode = this.withEnvelope(startTime, duration, gain, envelope);
            osc.connect(envelopeNode);
            osc.start(startTime);
            osc.stop(startTime + duration);
        },

        playSweep(startFrequency, endFrequency, startTime, duration, type, gain, envelope) {
            const ctx = this.context;
            if (!ctx || !this.masterGain) return;
            if (!Number.isFinite(startFrequency) || !Number.isFinite(endFrequency)) return;
            if (startFrequency <= 0 || endFrequency <= 0) return;

            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.setValueAtTime(startFrequency, startTime);
            osc.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);

            const envelopeNode = this.withEnvelope(startTime, duration, gain, envelope);
            osc.connect(envelopeNode);
            osc.start(startTime);
            osc.stop(startTime + duration);
        },

        ensureNoiseBuffer() {
            const ctx = this.context;
            if (!ctx) return null;

            if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
                return this.noiseBuffer;
            }

            const length = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
            const channel = buffer.getChannelData(0);
            for (let i = 0; i < length; i++) {
                channel[i] = Math.random() * 2 - 1;
            }

            this.noiseBuffer = buffer;
            return buffer;
        },

        playNoiseBurst(startTime, duration, gain, envelope, noiseCfg) {
            const ctx = this.context;
            if (!ctx || !this.masterGain) return;
            if (!Number.isFinite(duration) || duration <= 0) return;

            const buffer = this.ensureNoiseBuffer();
            if (!buffer) return;

            const source = ctx.createBufferSource();
            source.buffer = buffer;

            if (noiseCfg && Number.isFinite(noiseCfg.playbackRate) && noiseCfg.playbackRate > 0) {
                source.playbackRate.setValueAtTime(noiseCfg.playbackRate, startTime);
            }

            let tailNode = source;
            if (noiseCfg) {
                const hasFilter =
                    typeof noiseCfg.filterType === "string" ||
                    (Number.isFinite(noiseCfg.frequency) && noiseCfg.frequency > 0) ||
                    (Number.isFinite(noiseCfg.q) && noiseCfg.q > 0);

                if (hasFilter) {
                    const filter = ctx.createBiquadFilter();
                    filter.type = noiseCfg.filterType || "bandpass";
                    if (Number.isFinite(noiseCfg.frequency) && noiseCfg.frequency > 0) {
                        filter.frequency.setValueAtTime(noiseCfg.frequency, startTime);
                    }
                    if (Number.isFinite(noiseCfg.q) && noiseCfg.q > 0) {
                        filter.Q.setValueAtTime(noiseCfg.q, startTime);
                    }
                    source.connect(filter);
                    tailNode = filter;
                }
            }

            const envelopeNode = this.withEnvelope(startTime, duration, gain, envelope);
            tailNode.connect(envelopeNode);
            source.start(startTime);
            source.stop(startTime + duration);
        },

        preparePlayback(cueName) {
            if (!this.canPlayCue(cueName)) return null;

            const ctx = this.ensureContext();
            if (!ctx || !this.masterGain) return null;
            if (ctx.state === "suspended") {
                void ctx.resume().catch(function () {});
            }
            if (ctx.state === "closed") return null;
            return ctx.currentTime;
        },

        playCue(cueName) {
            const cue = this.getCue(cueName);
            if (!cue) return;

            const start = this.preparePlayback(cueName);
            if (start === null) return;

            const baseWaveform = cue.waveform || "sine";
            const baseGain = cue.gain || 0;
            const envelope = cue.envelope || null;

            (cue.noiseBursts || []).forEach((noiseBurst) => {
                const gain = baseGain * (noiseBurst.gainMul || 1);
                this.playNoiseBurst(
                    start + (noiseBurst.time || 0),
                    noiseBurst.duration,
                    gain,
                    envelope,
                    noiseBurst
                );
            });

            (cue.sweeps || []).forEach((sweep) => {
                const waveform = sweep.waveform || baseWaveform;
                const gain = baseGain * (sweep.gainMul || 1);
                this.playSweep(
                    sweep.startFrequency,
                    sweep.endFrequency,
                    start + (sweep.time || 0),
                    sweep.duration,
                    waveform,
                    gain,
                    envelope
                );
            });

            (cue.tones || []).forEach((tone) => {
                const waveform = tone.waveform || baseWaveform;
                const gain = baseGain * (tone.gainMul || 1);
                this.playTone(
                    tone.frequency,
                    start + (tone.time || 0),
                    tone.duration,
                    waveform,
                    gain,
                    envelope
                );
            });
        }
    };

    window.LexDexAudio = {
        unlock: function () {
            return AudioSystem.unlock();
        },
        playType: function () {
            AudioSystem.playCue("type");
        },
        playMiss: function () {
            AudioSystem.playCue("miss");
        },
        playFailure: function () {
            AudioSystem.playCue("failure");
        },
        playGameOver: function () {
            AudioSystem.playCue("gameOver");
        },
        playSuccess: function () {
            AudioSystem.playCue("success");
        },
        playPerfect: function () {
            AudioSystem.playCue("perfect");
        }
    };
})();
