// Three soft chimes, repeated for half a minute or until the timer is stopped
const a = new AudioContext(), out = a.createGain(); out.gain.value = .5; out.connect(a.destination);
const tone = (f, at) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.8, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + .9); o.connect(g).connect(out); o.start(at); o.stop(at + 1); };
await a.resume(); for (let i = 0; i < 15; i++) [659.25, 830.61, 987.77].forEach((f, k) => tone(f, a.currentTime + .1 + i * 2 + k * .22));
setTimeout(() => window.close(), 31000);
