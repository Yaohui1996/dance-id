/**
 * 声音系统：用 WebAudio 现场合成一段轻快的循环背景律动 + 少量交互音效，
 * 不依赖任何外部音频资源，仅在用户点击右上角音效按钮后启动。
 */

type Listener = () => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let playing = false;
let schedTimer: number | null = null;
let nextStepTime = 0;
let stepIndex = 0;
const listeners = new Set<Listener>();

const BPM = 108;
const STEP_DUR = 60 / BPM / 4; // 十六分音符时长
const LOOKAHEAD = 0.14;

function emit() {
  for (const l of listeners) l();
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const len = Math.floor(ctx.sampleRate * 0.5);
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

/* ---------------- 合成器音色 ---------------- */

function kick(t: number, gain = 0.85) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.2);
}

function noiseHit(t: number, dur: number, filterType: BiquadFilterType, freq: number, gain: number) {
  if (!ctx || !master || !noiseBuffer) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

function snare(t: number) {
  if (!ctx || !master) return;
  noiseHit(t, 0.12, 'bandpass', 1900, 0.32);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, t);
  osc.frequency.exponentialRampToValueAtTime(120, t + 0.08);
  g.gain.setValueAtTime(0.22, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.12);
}

function hat(t: number, open = false, gain = 0.1) {
  noiseHit(t, open ? 0.16 : 0.035, 'highpass', 7600, gain);
}

function bass(t: number, freq: number, dur: number, gain = 0.34) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const g = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = freq;
  sub.type = 'sine';
  sub.frequency.value = freq / 2;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, t);
  filter.frequency.exponentialRampToValueAtTime(180, t + dur);
  filter.Q.value = 3;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(filter);
  filter.connect(g);
  sub.connect(g);
  g.connect(master);
  osc.start(t);
  sub.start(t);
  osc.stop(t + dur + 0.03);
  sub.stop(t + dur + 0.03);
}

function pluck(t: number, freq: number, dur = 0.16, gain = 0.06) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/* ---------------- 节奏与贝斯 loop（2 小节十六分音符） ---------------- */

const E2 = 82.41;
const G2 = 98.0;
const A2 = 110.0;
const B1 = 61.74;
const D2 = 73.42;
const B2 = 123.47;

// 每小节 16 步，2 小节共 32 步；null 表示休止
const BASS_LINE: (number | null)[] = [
  E2, null, E2, G2, null, E2, A2, null, D2, null, D2, B1, E2, null, A2, G2,
  E2, null, E2, G2, null, E2, B2, null, A2, null, G2, D2, E2, null, E2, null,
];

const ARP_LINE: (number | null)[] = [
  null, null, B2 * 2, null, null, null, E2 * 4, null, null, null, D2 * 4, null, B2 * 2, null, null, null,
  null, null, B2 * 2, null, null, null, E2 * 4, null, null, null, A2 * 4, null, G2 * 4, null, null, null,
];

function scheduleStep(step: number, t: number) {
  const s = step % 32;
  const inBar = s % 16;
  // 鼓：每拍底鼓（四踩）+ 少量切分
  if (inBar % 4 === 0) kick(t, 0.8);
  if (inBar === 7 || inBar === 15) kick(t, 0.4);
  // 军鼓在 2、4 拍
  if (inBar === 4 || inBar === 12) snare(t);
  // 踩镲：八分为主，偶尔十六分与开镲
  if (inBar % 2 === 0) hat(t, false, inBar % 4 === 2 ? 0.1 : 0.07);
  if (inBar === 10 || inBar === 14) hat(t, false, 0.05);
  if (inBar === 14 && s >= 16) hat(t, true, 0.07);
  // 贝斯
  const b = BASS_LINE[s];
  if (b) bass(t, b, STEP_DUR * 1.8);
  // 点缀音
  const a = ARP_LINE[s];
  if (a) pluck(t, a, 0.18);
}

function scheduler() {
  if (!ctx || !playing) return;
  while (nextStepTime < ctx.currentTime + LOOKAHEAD) {
    scheduleStep(stepIndex, Math.max(nextStepTime, ctx.currentTime + 0.02));
    nextStepTime += STEP_DUR;
    stepIndex += 1;
  }
}

/* ---------------- 对外接口 ---------------- */

export function isSoundOn(): boolean {
  return playing;
}

export function subscribeSound(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleSound(): boolean {
  if (playing) {
    playing = false;
    if (schedTimer !== null) {
      window.clearInterval(schedTimer);
      schedTimer = null;
    }
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    }
    emit();
    return false;
  }

  const context = ensureContext();
  if (!context || !master) return false;
  if (context.state === 'suspended') void context.resume();
  master.gain.cancelScheduledValues(context.currentTime);
  master.gain.setValueAtTime(0.0001, context.currentTime);
  master.gain.exponentialRampToValueAtTime(0.55, context.currentTime + 0.25);
  stepIndex = 0;
  nextStepTime = context.currentTime + 0.08;
  playing = true;
  scheduler();
  schedTimer = window.setInterval(scheduler, 25);
  emit();
  return true;
}

/** 选项落子音效（仅当声音开启时） */
export function playPick() {
  if (!playing || !ctx || !master) return;
  const t = ctx.currentTime;
  pluck(t, 660, 0.09, 0.16);
  pluck(t + 0.05, 990, 0.1, 0.12);
}

/** 结果揭晓音效 */
export function playFinish() {
  if (!playing || !ctx || !master) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(t + i * 0.09, f, 0.28, 0.16));
}

/** 轻提示音 */
export function playTap() {
  if (!playing || !ctx || !master) return;
  pluck(ctx.currentTime, 880, 0.06, 0.1);
}
