'use strict';

// Each gesture makes a short, self-contained sound. No samples, timers or network.
function drawSound(ctx, output, t, kind, index = 0, finish = false) {
  function envelope(source, start, length, volume, attack) {
    const amp = ctx.createGain(), at = t + start;
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(volume, at + attack);
    amp.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.connect(amp).connect(output);
    return [at, at + length + .006];
  }
  function ping(start, from, to, duration, level, wave = 'sine', attack = .005) {
    const tone = ctx.createOscillator();
    tone.type = wave;
    const [at, end] = envelope(tone, start, duration, level, attack);
    tone.frequency.setValueAtTime(from, at);
    tone.frequency.exponentialRampToValueAtTime(to, at + duration * .48);
    tone.start(at);
    tone.stop(end);
  }
  function rustle(start, duration, hz, level) {
    const data = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const values = data.getChannelData(0);
    let seed = 15673;
    for (let i = 0; i < values.length; i++) {
      seed = Math.imul(seed, 16807) >>> 0;
      values[i] = seed / 2147483648 - 1;
    }
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    noise.buffer = data;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = .88;
    noise.connect(filter);
    const [at, end] = envelope(filter, start, duration, level, duration * .19);
    noise.start(at);
    noise.stop(end);
  }
  function bell(start, hz, duration = .72, volume = .17) {
    ping(start, hz, hz * 1.001, duration, volume);
    ping(start, hz * 2.012, hz * 2, duration * .38, volume * .22);
    ping(start, hz * 3.95, hz * 3.93, duration * .26, volume * .055);
  }
  switch (kind) {
    case 'drink':
      rustle(.02,.52,4300,.058);
      [330,495,410,680,842].forEach((f,i) => ping([0,.076,.164,.218,.339][i], f,f*1.94,.118,.23));
      break;
    case 'book':
      rustle(0,.23,1340,.25);
      rustle(.083,.48,2700,.105);
      ping(.024,385,1280,.29,.048,'sine',.09);
      break;
    case 'mail':
      rustle(0,.17,2600,.24);
      rustle(.065,.20,1500,.14);
      bell(.115,880,.44,.14);
      break;
    case 'pet':
      ping(0,445,750,.172,.21);
      ping(.098,620,939,.245,.15);
      break;
    case 'flower':
    case 'flowers':
    case 'butterfly': {
      const many = kind === 'flowers';
      rustle(.012,many ? .65 : .32,3200,.08);
      const sparks = many ? [880,1320,1109,1661,1976,1320] : kind === 'flower' ? [1046,1568,2093] : [1397,1760];
      sparks.forEach((f,i) => bell(i * .066,f,.33,.09));
      break;
    }
    case 'star':
      ping(0,387,1320,.305,.19);
      bell(.125,1568,.56,.105);
      break;
    case 'moon':
      bell(0,659.25,1.35,.17);
      bell(.147,987.77,1.15,.106);
      break;
    case 'pillow':
      ping(0,284,157,.23,.26);
      ping(.143,368,235,.26,.22);
      bell(.22,880,.52,.082);
      break;
    case 'cookie':
    case 'cap': {
      const cookie = kind === 'cookie', hz = [523,587,659,784,880,1047][index];
      if (cookie) rustle(0,.074,2760,.16);
      ping(0,cookie?290:206,120,.081,.17,'triangle');
      bell(.008,hz,cookie ? .29 : .40,.17);
      if (finish) {
        rustle(.09,.88,4200,.045);
        [1568,1319,1976,1760,2093,2637].forEach((f,i) => bell(.108 + i*.063,f,.69,.073));
      }
      break;
    }
  }
}

function wallpaperSounds(settings) {
  let ctx, master, last = -1, blocked = false;
  const active = new Set();
  const enabled = () => settings.sound && settings.interact && settings.soundvolume > 0 && !blocked;
  function sync(pause = blocked) {
    blocked = pause;
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(enabled() ? settings.soundvolume / 100 : 0, now, .008);
    if (!enabled()) {
      for (const voice of active) {
        voice.gain.setTargetAtTime(0, now, .004);
        setTimeout(() => voice.disconnect(), 32);
      }
      active.clear();
      last = -1;
    }
  }
  function play(...args) {
    if (!enabled()) return;
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio({latencyHint: 'interactive'});
        master = ctx.createGain();
        master.gain.value = settings.soundvolume / 100;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = performance.now() / 1000;
      if (now - last < .045) return;
      last = now;
      const voice = ctx.createGain();
      voice.connect(master);
      active.add(voice);
      setTimeout(() => { voice.disconnect(); active.delete(voice); }, 1700);
      drawSound(ctx, voice, ctx.currentTime + .003, ...args);
    } catch (_) { /* Visual interaction remains available on hosts without audio. */ }
  }
  return {play, sync};
}
