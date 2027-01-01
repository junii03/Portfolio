// Deterministic "voice" shape: same seed, same waveform. Shared by the demos and the case-study art.
const noise = (x) => { const v = Math.sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };

export const wave = (seed, n) =>
    Array.from({ length: n }, (_, i) => {
        // Syllables inside phrases, with short breaths between them
        const syllable = 0.45 + 0.55 * Math.abs(Math.sin(i * 0.47 + seed));
        const phrase = Math.min(1, Math.abs(Math.sin(i * 0.085 + seed * 1.3)) * 1.7);
        return Math.max(0.05, syllable * phrase * (0.5 + 0.5 * noise(i + seed * 31)));
    });
