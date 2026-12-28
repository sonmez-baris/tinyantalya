// What a race sounds like, made on the spot: the motor, tyres that slide, bumps, and the lights at the start.

let one: AudioContext | undefined;
/** Where everything is heard; there is only one of it. */
export function audio(): AudioContext { one ??= new AudioContext(); void one.resume(); return one; }
let wanted = false;
/** Whether a game is making itself heard: when none is, and while nobody has the page before him, everything stands still. */
export function heard(on: boolean) { wanted = on; if (on) void one?.resume(); else setTimeout(() => { if (!wanted) void one?.suspend(); }, 400); }   // not before it has faded
document.addEventListener("visibilitychange", () => { if (document.hidden) void one?.suspend(); else if (wanted) void one?.resume(); });
/** A second of noise. */
export function noise(to: AudioContext): AudioBuffer {
  const b = to.createBuffer(1, to.sampleRate, to.sampleRate), data = b.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return b;
}

/** The gears of a car with an engine: the speeds in metres a second at which it goes up. */
const GEARS = [0, 10, 18, 27, 38, 52, 80];
const EVERY = 0.22;   // seconds between two bumps one hears, however often it touches a wall

export class Engine {
  #to: AudioContext;
  #out: GainNode;
  #motor: OscillatorNode; #motorTone: BiquadFilterNode; #motorGain: GainNode;
  #hum: OscillatorNode; #whine: OscillatorNode; #humGain: GainNode; #whineGain: GainNode;
  #road: GainNode; #roadTone: BiquadFilterNode;
  #skid: GainNode;
  #noise: AudioBuffer;
  #gear = 0;
  #bumped = -1;

  constructor() {
    const to = this.#to = audio(), gain = (v: number, next: AudioNode) => { const g = to.createGain(); g.gain.value = v; g.connect(next); return g; };
    const filter = (type: BiquadFilterType, frequency: number, q: number, next: AudioNode) => { const f = to.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = q; f.connect(next); return f; };
    // nothing shrill gets out, and nothing sudden
    const calm = to.createDynamicsCompressor(); calm.threshold.value = -20; calm.ratio.value = 5; calm.connect(to.destination);
    this.#out = gain(0, filter("lowpass", 2600, 0.5, calm));
    this.#noise = noise(to);
    // four cylinders: they fire four times in a round of the wave, not quite alike, and every overtone is weaker than the last
    const parts = 25, sin = new Float32Array(parts), cos = new Float32Array(parts);
    for (let k = 1; k < parts; k++) sin[k] = k % 4 === 0 ? 1 / (k / 4) ** 1.7 : k % 2 === 0 ? 0.16 / (k / 2) : 0.05 / k;
    const oscillator = (next: AudioNode, wave?: PeriodicWave) => { const o = to.createOscillator(); if (wave) o.setPeriodicWave(wave); o.connect(next); o.start(); return o; };
    this.#motorGain = gain(0, this.#out); this.#motorTone = filter("lowpass", 300, 0.4, this.#motorGain); this.#motor = oscillator(this.#motorTone, to.createPeriodicWave(cos, sin));
    this.#humGain = gain(0, this.#out); this.#hum = oscillator(this.#humGain); this.#whineGain = gain(0, this.#out); this.#whine = oscillator(this.#whineGain);
    const hiss = to.createBufferSource(); hiss.buffer = this.#noise; hiss.loop = true; hiss.start();
    this.#road = gain(0, this.#out); this.#roadTone = filter("lowpass", 200, 0.3, this.#road); hiss.connect(this.#roadTone);
    this.#skid = gain(0, this.#out); hiss.connect(filter("bandpass", 620, 0.9, this.#skid));
  }
  /** Heard or not; a race that is over is silent. */
  set on(on: boolean) { this.#out.gain.setTargetAtTime(on ? 0.5 : 0, this.#to.currentTime, on ? 0.25 : 0.06); heard(on); }

  /** `speed`: metres a second; `slide`: from 0 to 1. An electric car only hums; the others change gear. Both have the road under them. */
  run(speed: number, gas: number, slide: number, electric: boolean) {
    const t = this.#to.currentTime, v = Math.abs(speed), glide = (p: AudioParam, to: number, slow: number) => p.setTargetAtTime(to, t, slow), fast = Math.min(1, v / 45);
    // up at the next gear's speed, down only well below it, or it would change back and forth
    while (this.#gear < GEARS.length - 2 && v > GEARS[this.#gear + 1]) this.#gear++;
    while (this.#gear > 0 && v < GEARS[this.#gear] * 0.86) this.#gear--;
    const from = GEARS[this.#gear], turns = Math.max(0, (v - from) / (GEARS[this.#gear + 1] - from)), rounds = this.#gear ? 1900 + turns * 2300 : 900 + turns * 3000;
    glide(this.#motor.frequency, rounds / 120, 0.09); glide(this.#motorTone.frequency, 170 + turns * 170 + gas * 260, 0.12); glide(this.#motorGain.gain, electric ? 0 : 0.17 + gas * 0.13, 0.12);
    glide(this.#hum.frequency, 62 + v * 2.2, 0.1); glide(this.#humGain.gain, electric ? 0.05 + gas * 0.09 : 0, 0.15);
    glide(this.#whine.frequency, 190 + v * 7, 0.1); glide(this.#whineGain.gain, electric ? fast * (0.008 + gas * 0.012) : 0, 0.15);
    glide(this.#roadTone.frequency, 160 + fast * 420, 0.2); glide(this.#road.gain, fast * 0.2, 0.2);
    glide(this.#skid.gain, slide * 0.13, slide ? 0.09 : 0.14);
  }
  /** Into a wall, from 0 to 1: a thud. */
  bump(hard: number) {
    const t = this.#to.currentTime; if (t - this.#bumped < EVERY) return; this.#bumped = t;
    const s = this.#to.createBufferSource(), f = this.#to.createBiquadFilter(), g = this.#to.createGain(), o = this.#to.createOscillator(), low = this.#to.createGain();
    s.buffer = this.#noise; f.type = "lowpass"; f.frequency.value = 170 + hard * 260; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 + hard * 0.4, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16); low.gain.setValueAtTime(0.0001, t); low.gain.linearRampToValueAtTime(0.12 + hard * 0.3, t + 0.01); low.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    s.connect(f); f.connect(g); g.connect(this.#out); s.start(t, Math.random() * 0.5, 0.25); o.connect(low); low.connect(this.#out); o.start(t); o.stop(t + 0.22);
  }
  /** The lights at the start: three low notes and a higher one, soft at both ends. */
  beep(high: boolean) {
    const o = this.#to.createOscillator(), g = this.#to.createGain(), t = this.#to.currentTime, long = high ? 0.55 : 0.22;
    o.frequency.value = high ? 660 : 440; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + long);
    o.connect(g); g.connect(this.#out); o.start(t); o.stop(t + long);
  }
}
