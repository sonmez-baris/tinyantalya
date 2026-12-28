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

export class Engine {
  #to: AudioContext;
  #out: GainNode;
  #motor: OscillatorNode[];
  #motorGain: GainNode;
  #tone: BiquadFilterNode;
  #skid: GainNode;
  #noise: AudioBuffer;

  constructor() {
    const to = this.#to = audio(), gain = (v: number, next: AudioNode) => { const g = to.createGain(); g.gain.value = v; g.connect(next); return g; };
    this.#out = gain(0, to.destination);
    this.#noise = noise(to);
    this.#motorGain = gain(0, this.#out);
    this.#tone = to.createBiquadFilter(); this.#tone.type = "lowpass"; this.#tone.connect(this.#motorGain);
    this.#motor = (["sawtooth", "square"] as const).map(type => { const o = to.createOscillator(); o.type = type; o.connect(this.#tone); o.start(); return o; });
    this.#skid = gain(0, this.#out);
    const band = to.createBiquadFilter(), hiss = to.createBufferSource(); band.type = "bandpass"; band.frequency.value = 1500; band.Q.value = 2.5; hiss.buffer = this.#noise; hiss.loop = true; hiss.connect(band); band.connect(this.#skid); hiss.start();
  }
  /** Heard or not; a race that is over is silent. */
  set on(on: boolean) { this.#out.gain.setTargetAtTime(on ? 0.5 : 0, this.#to.currentTime, 0.05); heard(on); }

  /** `speed`: metres a second; `slide`: from 0 to 1. An electric car hums higher the faster it goes; the others change gear. */
  run(speed: number, gas: number, slide: number, electric: boolean) {
    const t = this.#to.currentTime, v = Math.abs(speed), gears = [0, 11, 20, 31, 44, 80], gear = Math.max(0, gears.findIndex(g => v < g) - 1), turns = (v - gears[gear]) / (gears[gear + 1] - gears[gear]);
    const pitch = electric ? 90 + v * 9 : 55 + (gear ? 45 : 0) + turns * 85;
    this.#motor[0].frequency.setTargetAtTime(pitch, t, 0.03); this.#motor[1].frequency.setTargetAtTime(pitch * (electric ? 2.01 : 0.5), t, 0.03);
    this.#tone.frequency.setTargetAtTime(electric ? 500 + v * 14 : 320 + turns * 500 + gas * 500, t, 0.05);
    this.#motorGain.gain.setTargetAtTime((electric ? 0.05 : 0.1) + gas * (electric ? 0.05 : 0.1), t, 0.06);
    this.#skid.gain.setTargetAtTime(slide * 0.22, t, 0.04);
  }
  /** Into a wall, from 0 to 1. */
  bump(hard: number) {
    const s = this.#to.createBufferSource(), f = this.#to.createBiquadFilter(), g = this.#to.createGain(), t = this.#to.currentTime;
    s.buffer = this.#noise; f.type = "lowpass"; f.frequency.value = 260 + hard * 500; g.gain.setValueAtTime(0.25 + hard * 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    s.connect(f); f.connect(g); g.connect(this.#out); s.start(t, Math.random() * 0.5, 0.25);
  }
  beep(high: boolean) {
    const o = this.#to.createOscillator(), g = this.#to.createGain(), t = this.#to.currentTime, long = high ? 0.5 : 0.18;
    o.frequency.value = high ? 880 : 440; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + long);
    o.connect(g); g.connect(this.#out); o.start(t); o.stop(t + long);
  }
}
