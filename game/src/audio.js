// Synthesised sound for The Last Lighthouse: WebAudio only, no files.
// Everything is guarded, so a browser without audio still plays the game.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let humNodes = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gainValue, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; never let it break the game.
    }
  }

  return {
    setMuted(value) {
      muted = value;
      if (muted && humNodes) {
        try {
          humNodes.gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        } catch {
          // Already stopped.
        }
        humNodes = null;
      }
    },
    playClick() {
      tone(660, 0.07, 'triangle', 0.06);
    },
    playUse() {
      tone(440, 0.12, 'triangle', 0.07, 880);
    },
    playClunk() {
      tone(120, 0.18, 'square', 0.09, 60);
      tone(90, 0.22, 'sine', 0.1, 45);
    },
    playGull() {
      tone(1400, 0.16, 'sawtooth', 0.03, 900);
    },
    playFoghorn() {
      tone(110, 1.6, 'sawtooth', 0.12, 98);
      tone(165, 1.6, 'sine', 0.06, 147);
    },
    startLampHum() {
      if (muted || humNodes) return;
      const ac = ensure();
      if (!ac) return;
      try {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, ac.currentTime);
        gain.gain.setValueAtTime(0.0001, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ac.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        humNodes = { osc, gain };
      } catch {
        humNodes = null;
      }
    },
  };
}
