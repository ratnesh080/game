/**
 * Optional lightweight sound effects via WebAudio.
 * If audio context fails (e.g., browser restrictions), the game still works.
 */
export function playSfx(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = ({ freq, duration, type = 'sine', gain = 0.12 }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    };

    if (kind === 'blue') {
      beep({ freq: 660, duration: 0.08, type: 'triangle' });
      beep({ freq: 880, duration: 0.06, type: 'triangle', gain: 0.1 });
    } else if (kind === 'red') {
      beep({ freq: 220, duration: 0.12, type: 'square', gain: 0.14 });
    } else if (kind === 'win') {
      beep({ freq: 523.25, duration: 0.08, type: 'sine', gain: 0.12 });
      beep({ freq: 659.25, duration: 0.10, type: 'sine', gain: 0.12 });
      beep({ freq: 783.99, duration: 0.14, type: 'sine', gain: 0.12 });
    } else if (kind === 'lose') {
      beep({ freq: 440, duration: 0.10, type: 'sawtooth', gain: 0.12 });
      beep({ freq: 330, duration: 0.14, type: 'sawtooth', gain: 0.12 });
    }

    // Close context shortly after to reduce memory pressure.
    setTimeout(() => ctx.close?.(), 350);
  } catch {
    // no-op
  }
}

