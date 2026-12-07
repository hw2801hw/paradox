// Tiny synthesized sound effects (no assets needed)
class Sfx {
  enabled = true;
  private ctx: AudioContext | null = null;
  private last: Record<string, number> = {};

  unlock() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      /* ignore */
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slide = 0, delay = 0) {
    const c = this.ctx;
    if (!c || !this.enabled) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  play(name: "hit" | "skill" | "kill" | "level" | "tower" | "ui" | "shoot" | "win" | "lose", t: number) {
    if (!this.enabled || !this.ctx) return;
    const gap = name === "hit" ? 0.06 : name === "shoot" ? 0.08 : 0.03;
    if (t - (this.last[name] ?? -9) < gap) return;
    this.last[name] = t;
    switch (name) {
      case "hit":
        this.tone(190, 0.08, "square", 0.05, -90);
        break;
      case "shoot":
        this.tone(620, 0.1, "triangle", 0.04, -300);
        break;
      case "skill":
        this.tone(300, 0.22, "sawtooth", 0.06, 500);
        this.tone(150, 0.3, "sine", 0.08, -60);
        break;
      case "kill":
        this.tone(440, 0.14, "square", 0.07, 0);
        this.tone(660, 0.2, "square", 0.07, 0, 0.12);
        this.tone(880, 0.3, "square", 0.07, 0, 0.24);
        break;
      case "level":
        this.tone(520, 0.15, "triangle", 0.08, 300);
        this.tone(780, 0.25, "triangle", 0.08, 300, 0.12);
        break;
      case "tower":
        this.tone(90, 0.7, "sawtooth", 0.14, -50);
        this.tone(60, 0.9, "square", 0.1, -20, 0.1);
        break;
      case "ui":
        this.tone(700, 0.06, "sine", 0.05, 200);
        break;
      case "win":
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.09, 0, i * 0.16));
        break;
      case "lose":
        [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.35, "triangle", 0.09, 0, i * 0.2));
        break;
    }
  }
}
export const sfx = new Sfx();
