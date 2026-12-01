/**
 * Web Audio API негізіндегі физиологиялық жүрек соғысының синтезаторы
 * І тон («луб» — жақтаулы қақпақшалардың жабылуы) және ІІ тон («дуб» — жарты ай тәрізді қақпақшалардың жабылуы)
 */
window.HeartAudio = (function () {
  let ctx = null;
  let enabled = false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  // Төмен жиілікті резонансты жүрек тоны
  function triggerHeartTone(type, intensity) {
    if (!enabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc1 = audio.createOscillator();
    const osc2 = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();

    if (type === 'S1') {
      // І тон («Луб»): терең, ұзағырақ төмен жиілікті дыбыс (жақтаулы қақпақшалар + миокард)
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(64, now);
      osc1.frequency.exponentialRampToValueAtTime(34, now + 0.11);
      osc2.frequency.setValueAtTime(92, now);
      osc2.frequency.exponentialRampToValueAtTime(42, now + 0.09);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(145, now);
      filter.Q.setValueAtTime(3.2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.55 * (intensity || 1), now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.14);
      osc2.stop(now + 0.14);
    } else {
      // ІІ тон («Дуб»): қысқарақ, сәл жоғарырақ жиілікті серпімді жабылу (қолқа және өкпе қақпақшалары)
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(96, now);
      osc1.frequency.exponentialRampToValueAtTime(52, now + 0.075);
      osc2.frequency.setValueAtTime(128, now);
      osc2.frequency.exponentialRampToValueAtTime(64, now + 0.065);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(185, now);
      filter.Q.setValueAtTime(2.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.42 * (intensity || 1), now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.095);
      osc2.stop(now + 0.095);
    }
  }

  function playUiFeedback(success) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    if (success) {
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
    } else {
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(190, now + 0.12);
    }
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  return {
    toggle() {
      enabled = !enabled;
      if (enabled) ensureContext();
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    playS1(intensity) {
      triggerHeartTone('S1', intensity);
    },
    playS2(intensity) {
      triggerHeartTone('S2', intensity);
    },
    playFeedback: playUiFeedback
  };
})();
