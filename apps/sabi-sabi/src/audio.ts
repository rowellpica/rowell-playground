// Every sound is made here in code: plucked strings, coins, bells and little talking noises.
let ctx: AudioContext | null = null, out: GainNode, music: GainNode, fxBus: GainNode
export const vol = { sound: true, music: true }
const strings = new Map<number, AudioBuffer>()

export function wake() {
  if (!ctx) {
    ctx = new AudioContext()
    const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp).connect(ctx.destination)
    music = ctx.createGain(); fxBus = ctx.createGain(); music.connect(out); fxBus.connect(out); apply()
  }
  if (ctx.state === 'suspended') void ctx.resume()
}
export function apply() { if (!ctx) return; music.gain.setTargetAtTime(vol.music ? 0.32 : 0, ctx.currentTime, 0.1); fxBus.gain.setTargetAtTime(vol.sound ? 1 : 0, ctx.currentTime, 0.02) }
export const pause = (p: boolean) => { if (ctx) void (p ? ctx.suspend() : ctx.resume()) }

/** A plucked guitar string (Karplus-Strong). */
function string(midi: number): AudioBuffer {
  const old = strings.get(midi); if (old) return old
  const sr = ctx!.sampleRate, f = 440 * 2 ** ((midi - 69) / 12), n = Math.round(sr / f), len = Math.floor(sr * 1.9), b = ctx!.createBuffer(1, len, sr), d = b.getChannelData(0)
  let last = 0; const ring = new Float32Array(n); for (let i = 0; i < n; i++) { last = last * 0.55 + (Math.random() * 2 - 1) * 0.45; ring[i] = last }
  for (let i = 0; i < len; i++) { const a = ring[i % n], c = ring[(i + 1) % n]; d[i] = a * Math.min(1, (len - i) / 4000); ring[i % n] = (a + c) * 0.4985 }
  strings.set(midi, b); return b
}
function pluck(midi: number, at: number, g = 0.5, bus = music) { const s = ctx!.createBufferSource(), v = ctx!.createGain(); s.buffer = string(midi); v.gain.value = g; s.connect(v).connect(bus); s.start(at) }
function tone(f: number, at: number, dur: number, g: number, type: OscillatorType = 'sine', to = f) { const o = ctx!.createOscillator(), v = ctx!.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + dur); v.gain.setValueAtTime(0.0001, at); v.gain.exponentialRampToValueAtTime(g, at + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(v).connect(fxBus); o.start(at); o.stop(at + dur + 0.02) }
function noise(at: number, dur: number, g: number, freq: number, q = 1) { const n = Math.floor(ctx!.sampleRate * dur), b = ctx!.createBuffer(1, n, ctx!.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), v = ctx!.createGain(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = g; s.buffer = b; s.connect(f).connect(v).connect(fxBus); s.start(at) }

export function sfx(name: string) {
  if (!ctx || !vol.sound) return
  const t = ctx.currentTime + 0.005
  switch (name) {
    case 'tap': tone(520, t, 0.05, 0.09, 'triangle', 380); break
    case 'pick': noise(t, 0.09, 0.35, 2600); tone(700, t, 0.06, 0.07, 'triangle', 900); break
    case 'drop': noise(t, 0.07, 0.25, 900); break
    case 'coin': [2100, 2850, 3500].forEach((f, i) => tone(f, t + i * 0.018, 0.22, 0.05)); break
    case 'bill': noise(t, 0.13, 0.35, 3800, 0.6); break
    case 'good': [76, 81, 88].forEach((m, i) => pluck(m, t + i * 0.06, 0.55, fxBus)); break
    case 'bad': tone(210, t, 0.16, 0.13, 'triangle', 150); tone(160, t + 0.13, 0.22, 0.13, 'triangle', 110); break
    case 'bell': case 'enter': tone(1560, t, 0.4, 0.06); tone(2340, t + 0.03, 0.5, 0.035); break
    case 'clue': [69, 72, 76, 81].forEach((m, i) => pluck(m, t + i * 0.09, 0.6, fxBus)); noise(t, 0.12, 0.2, 5000); break
    case 'aha': [57, 64, 69, 73, 76, 81, 88].forEach((m, i) => pluck(m, t + i * 0.055, 0.65, fxBus)); break
    case 'heart': pluck(81, t, 0.4, fxBus); pluck(85, t + 0.08, 0.4, fxBus); break
    case 'hurt': pluck(63, t, 0.45, fxBus); pluck(57, t + 0.12, 0.45, fxBus); break
    case 'ring': for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) tone(i % 2 ? 1180 : 940, t + k * 0.9 + i * 0.05, 0.05, 0.05, 'square'); break
    case 'ping': tone(1320, t, 0.12, 0.09); tone(1760, t + 0.11, 0.24, 0.09); break
    case 'knock': [0, 0.17, 0.42].forEach(d => { noise(t + d, 0.09, 0.8, 260, 2); tone(140, t + d, 0.09, 0.22, 'sine', 80) }); break
    case 'tin': [0, 0.08, 0.15, 0.27, 0.33].forEach((d, i) => tone(1700 + i * 330, t + d, 0.13, 0.05, 'triangle')); noise(t, 0.3, 0.16, 5200, 3); break
    case 'cash': [0, 0.06, 0.12, 0.18].forEach(d => noise(t + d, 0.05, 0.4, 3500, 0.8)); break
    case 'brownout': tone(230, t, 0.7, 0.16, 'sawtooth', 34); noise(t + 0.05, 0.3, 0.3, 500); break
    case 'close': for (let i = 0; i < 9; i++) noise(t + i * 0.045, 0.05, 0.35, 700 + i * 60, 2); break
    case 'thunder': noise(t, 1.8, 0.8, 90, 0.5); break
  }
}
/** One small syllable. Each neighbor has a different pitch. */
export function blip(pitch: number) { if (!ctx || !vol.sound) return; const t = ctx.currentTime, f = 235 * pitch * (0.92 + Math.random() * 0.2); tone(f, t, 0.055, 0.055, 'triangle', f * 0.88) }

// ---------- music: two small guitar pieces ----------
type Tune = 'day' | 'night' | 'rain' | 'pista' | ''
const TUNES: Record<Exclude<Tune, ''>, { bpm: number; beats: number; ch: number[][]; mel: (number | 0)[][]; g: number }> = {
  // [bass, chord notes...] for each bar; the melody has two notes a beat
  day: { bpm: 104, beats: 4, g: 1, ch: [[48, 64, 67, 71], [45, 64, 67, 72], [50, 65, 69, 72], [43, 65, 67, 71], [52, 64, 67, 71], [45, 61, 64, 67], [50, 65, 69, 72], [43, 62, 65, 71]], mel: [[76, 0, 79, 76, 0, 74, 72, 0], [0, 0, 72, 74, 76, 0, 0, 0], [77, 0, 76, 74, 0, 72, 69, 0], [0, 71, 0, 74, 0, 0, 0, 0], [79, 0, 76, 0, 74, 71, 0, 0], [73, 0, 0, 76, 0, 79, 0, 0], [77, 76, 74, 0, 72, 0, 69, 0], [71, 0, 74, 0, 67, 0, 0, 0]] },
  night: { bpm: 84, beats: 3, g: 0.85, ch: [[45, 60, 64, 69], [50, 62, 65, 69], [52, 62, 68, 71], [45, 60, 64, 69], [41, 60, 65, 69], [48, 60, 64, 67], [52, 62, 68, 71], [45, 60, 64, 69]], mel: [[76, 0, 0, 0, 72, 0], [74, 0, 77, 0, 0, 0], [71, 0, 0, 74, 72, 71], [72, 0, 0, 0, 0, 0], [77, 0, 0, 76, 72, 0], [76, 0, 0, 0, 67, 0], [71, 0, 74, 0, 68, 0], [69, 0, 0, 0, 0, 0]] },
  rain: { bpm: 74, beats: 4, g: 0.8, ch: [[41, 64, 69, 72], [40, 62, 67, 71], [38, 60, 65, 69], [43, 62, 65, 71]], mel: [[0, 0, 76, 0, 0, 0, 72, 0], [0, 0, 74, 0, 71, 0, 0, 0], [0, 72, 0, 69, 0, 0, 0, 0], [0, 0, 71, 0, 74, 0, 0, 0]] },
  pista: { bpm: 126, beats: 4, g: 1.05, ch: [[48, 64, 67, 72], [53, 65, 69, 72], [43, 62, 67, 71], [48, 64, 67, 72], [45, 64, 69, 72], [50, 65, 69, 74], [43, 65, 67, 71], [48, 64, 67, 72]], mel: [[84, 0, 79, 0, 76, 79, 84, 0], [81, 0, 84, 0, 77, 0, 0, 0], [83, 0, 79, 0, 74, 79, 83, 0], [84, 0, 79, 0, 76, 0, 0, 0], [81, 0, 84, 83, 81, 0, 76, 0], [77, 0, 81, 0, 74, 0, 0, 0], [79, 77, 76, 74, 71, 0, 74, 0], [72, 0, 0, 0, 0, 0, 0, 0]] },
}
let tune: Tune = '', bar = 0, nextAt = 0, timer = 0
export function play(t: Tune) {
  if (t === tune) return
  tune = t; bar = 0; nextAt = 0; clearInterval(timer)
  if (t) timer = window.setInterval(schedule, 180)
}
function schedule() {
  if (!ctx || !tune || ctx.state !== 'running') return
  const T = TUNES[tune], beat = 60 / T.bpm
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.1
  while (nextAt < ctx.currentTime + 0.6) {
    const c = T.ch[bar % T.ch.length], m = T.mel[bar % T.mel.length], rest = Math.floor(bar / T.ch.length) % 3 === 2
    pluck(c[0], nextAt, 0.5 * T.g)
    for (let b = 0; b < T.beats * 2; b++) {
      const at = Math.max(ctx.currentTime, nextAt + b * beat / 2 + (Math.random() - 0.5) * 0.012)
      if (T.beats === 3 ? b % 2 === 0 && b > 0 : [2, 3, 5, 6].includes(b)) c.slice(1).forEach((n, i) => pluck(n, at + i * 0.012, (T.beats === 3 ? 0.2 : 0.17) * T.g))
      if (m[b] && !rest) pluck(m[b], at, 0.42 * T.g)
    }
    if (T.beats === 4) pluck(c[0] + 7, nextAt + beat * 2, 0.33 * T.g)
    nextAt += beat * T.beats; bar++
  }
}
