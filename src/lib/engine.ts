import { DIMS, DIM_ORDER } from '../data/dims';
import { QUESTIONS_BY_ID, WORLD_IDS } from '../data/questions';
import { BUCKET_ORDER, STYLE_IDS, STYLES } from '../data/styles';
import type { Answer, BucketId, Dim, Option, Question, Style, StyleId, TrackId } from '../data/types';

export const TOTAL_ROUNDS = 10;

/** 舞种契合度公式参数：维度平均差惩罚 与 选项额外加分权重 */
const DIFF_FACTOR = 0.9;
const BONUS_FACTOR = 2.4;

/**
 * 六维常模基线（随机作答时各维度的期望得分率）。
 * 不同维度的题目权重结构不同，原始得分率天然不均；按基线校准后，
 * “55 分”代表该维度处于平均水准，方便把人格画像与舞种目标形状放在同一把尺子上比较。
 */
const DIM_BASELINE: Record<Dim, number> = {
  show: 38.9,
  social: 32.5,
  precision: 28.2,
  chill: 36.1,
  quirky: 41.4,
  power: 28.8,
};

/** 展示用百分比映射区间（最低 58%，最高 99%） */
const PCT_MIN = 58;
const PCT_SPAN = 41;

export interface EngineState {
  scores: Record<Dim, number>;
  maxes: Record<Dim, number>;
  bonus: Record<StyleId, number>;
  askedIds: string[];
  track: TrackId | null;
  /** 0-100 浮点归一化得分 */
  norm: Record<Dim, number>;
}

export interface StyleMatch {
  id: StyleId;
  style: Style;
  raw: number;
  pct: number;
  rank: number;
}

export interface DiagLine {
  dim: Dim;
  label: string;
  text: string;
  score: number;
}

export interface ShareItem {
  dim: Dim | 'other';
  label: string;
  pct: number;
}

export interface ResultData {
  state: EngineState;
  /** 四舍五入后的六维展示分值 */
  norm: Record<Dim, number>;
  rankedDims: Dim[];
  diagLines: DiagLine[];
  shares: ShareItem[];
  style: Style;
  top3: StyleMatch[];
  allMatches: StyleMatch[];
  flavors: string[];
  serial: string;
}

function zeroDims(): Record<Dim, number> {
  return { show: 0, social: 0, precision: 0, chill: 0, quirky: 0, power: 0 };
}

function zeroStyles(): Record<StyleId, number> {
  return {
    kpop: 0,
    jazz: 0,
    hiphop: 0,
    house: 0,
    popping: 0,
    locking: 0,
    waacking: 0,
    breaking: 0,
    urban: 0,
    krump: 0,
  };
}

/**
 * 把每个舞种的目标画像标准化为「均值 55、标准差 24」的六维形状：
 * 只比较“哪些维度突出、哪些维度偏低”的轮廓，避免目标总体偏低的舞种自带优势。
 */
const TARGET_SHAPES: Record<StyleId, Record<Dim, number>> = (() => {
  const out = {} as Record<StyleId, Record<Dim, number>>;
  for (const id of STYLE_IDS) {
    const t = STYLES[id].target;
    const vals = DIM_ORDER.map((d) => t[d]);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const std = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length) || 1;
    const shape = zeroDims();
    for (const d of DIM_ORDER) shape[d] = 55 + ((t[d] - mean) / std) * 24;
    out[id] = shape;
  }
  return out;
})();

/**
 * 舞种频率校准值：用于抵消题目选项分布带来的先验偏差，
 * 让 10 个舞种在随机作答下都有相近的登场机会（通过模拟标定）。
 */
export const STYLE_PRIOR: Record<StyleId, number> = {
  kpop: -0.8,
  jazz: 6.74,
  hiphop: -0.5,
  house: -10.44,
  popping: -2.14,
  locking: -4.18,
  waacking: 3.34,
  breaking: 5.29,
  urban: -3.05,
  krump: 5.74,
};

export { TARGET_SHAPES };

export function getQuestion(id: string): Question {
  const q = QUESTIONS_BY_ID[id];
  if (!q) throw new Error(`未知题目：${id}`);
  return q;
}

export function getAnswerOption(answer: Answer): Option {
  const q = getQuestion(answer.questionId);
  const opt = q.options[answer.optionIndex];
  if (!opt) throw new Error(`题目 ${answer.questionId} 不存在选项 ${answer.optionIndex}`);
  return opt;
}

/** 根据作答历史重算引擎状态（纯函数，回退改答案时结果完全确定） */
export function computeState(answers: Answer[]): EngineState {
  const scores = zeroDims();
  const maxes = zeroDims();
  const bonus = zeroStyles();
  const askedIds: string[] = [];
  let track: TrackId | null = null;

  for (const a of answers) {
    const q = QUESTIONS_BY_ID[a.questionId];
    if (!q) continue;
    const opt = q.options[a.optionIndex];
    if (!opt) continue;

    for (const d of DIM_ORDER) {
      let maxW = 0;
      for (const o of q.options) maxW = Math.max(maxW, o.w?.[d] ?? 0);
      maxes[d] += maxW;
      scores[d] += opt.w?.[d] ?? 0;
    }
    if (opt.bonus) {
      for (const s of STYLE_IDS) bonus[s] += opt.bonus[s] ?? 0;
    }
    askedIds.push(q.id);
    if (q.phase === 'track' && q.track) track = q.track;
  }

  const norm = zeroDims();
  for (const d of DIM_ORDER) {
    const rawRatio = maxes[d] > 0 ? (scores[d] / maxes[d]) * 100 : 0;
    // 校准：平均水准约为 55 分，上限 100
    norm[d] = Math.min(100, (rawRatio / DIM_BASELINE[d]) * 55);
  }

  return { scores, maxes, bonus, askedIds, track, norm };
}

/** 六维按得分从高到低排序（同分时按原始分、再按固定顺序打破平局） */
export function rankDims(state: EngineState): Dim[] {
  return [...DIM_ORDER].sort((a, b) => {
    const diff = state.norm[b] - state.norm[a];
    if (Math.abs(diff) > 1e-9) return diff;
    if (state.scores[b] !== state.scores[a]) return state.scores[b] - state.scores[a];
    return DIM_ORDER.indexOf(a) - DIM_ORDER.indexOf(b);
  });
}

/** 计算 10 个舞种的契合度，按契合度降序 */
export function computeStyleMatches(state: EngineState): StyleMatch[] {
  const raws = STYLE_IDS.map((id) => {
    const target = TARGET_SHAPES[id];
    let diff = 0;
    for (const d of DIM_ORDER) diff += Math.abs(state.norm[d] - target[d]);
    diff /= DIM_ORDER.length;
    return { id, raw: 100 - diff * DIFF_FACTOR + state.bonus[id] * BONUS_FACTOR + STYLE_PRIOR[id] };
  });

  const maxRaw = Math.max(...raws.map((r) => r.raw));
  const minRaw = Math.min(...raws.map((r) => r.raw));
  const span = maxRaw - minRaw;

  return raws
    .map((r) => ({
      id: r.id,
      style: STYLES[r.id],
      raw: r.raw,
      pct: span > 1e-9 ? Math.round(PCT_MIN + ((r.raw - minRaw) / span) * PCT_SPAN) : 80,
      rank: 0,
    }))
    .sort((a, b) => b.raw - a.raw || STYLE_IDS.indexOf(a.id) - STYLE_IDS.indexOf(b.id))
    .map((m, i) => ({ ...m, rank: i + 1 }));
}

export function topBucket(state: EngineState): BucketId {
  return computeStyleMatches(state)[0].style.bucket;
}

/** 根据当前作答历史，决定下一道题；10 题答完返回 null */
export function getNextQuestionId(answers: Answer[]): string | null {
  const n = answers.length;
  if (n >= TOTAL_ROUNDS) return null;
  if (n === 0) return 'open_1';

  const state = computeState(answers);
  const last = answers[n - 1];
  const lastOpt = getAnswerOption(last);

  switch (n) {
    // 第 2 题：由开场题决定赛道（镜头派 / 技术流 / 野生派）
    case 1:
      return lastOpt.next ?? 'track_wild';
    // 第 3 题：由赛道题的回答决定进入哪个名场面
    case 2:
      return lastOpt.next ?? 'world_chill';
    // 第 4-6 题：按当前得分最高、且尚未测写的维度依次抽取
    case 3:
    case 4:
    case 5: {
      const ranked = rankDims(state);
      const dim = ranked.find((d) => !state.askedIds.includes(`trait_${d}`)) ?? ranked[0];
      return `trait_${dim}`;
    }
    // 第 7 题：再抽一个未出过的名场面，优先对应当前最突出的维度
    case 6: {
      const unused = WORLD_IDS.filter((id) => !state.askedIds.includes(id));
      if (unused.length === 0) return null;
      for (const d of rankDims(state)) {
        const hit = unused.find((id) => QUESTIONS_BY_ID[id].dim === d);
        if (hit) return hit;
      }
      return unused[0];
    }
    // 第 8 题：按当前主导维度出灵魂拷问
    case 7:
      return `final_${rankDims(state)[0]}`;
    // 第 9 题：按当前最匹配舞种所在系出命运岔路
    case 8: {
      const top = computeStyleMatches(state)[0];
      return `bucket_${top.style.bucket}`;
    }
    // 第 10 题：舞种系 × 主导维度组合出终极题
    case 9: {
      const top = computeStyleMatches(state)[0];
      const bIdx = BUCKET_ORDER.indexOf(top.style.bucket);
      const dIdx = DIM_ORDER.indexOf(rankDims(state)[0]);
      return `closer_${(bIdx + dIdx) % 4}`;
    }
    default:
      return null;
  }
}

export function getNextQuestion(answers: Answer[]): Question | null {
  const id = getNextQuestionId(answers);
  return id ? getQuestion(id) : null;
}

/** 当前所处轮次（1-based）；答完 10 题后返回 10 */
export function currentRound(answers: Answer[]): number {
  return Math.min(TOTAL_ROUNDS, answers.length + 1);
}

function computeShares(norm: Record<Dim, number>): ShareItem[] {
  const total = DIM_ORDER.reduce((s, d) => s + norm[d], 0);
  if (total <= 0) return [];

  const exact = DIM_ORDER.map((d) => (norm[d] / total) * 100);
  const floors = exact.map((v) => Math.floor(v));
  let remainder = 100 - floors.reduce((s, v) => s + v, 0);
  const order = exact
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < order.length && remainder > 0; k++) {
    floors[order[k].i] += 1;
    remainder -= 1;
  }

  const items = DIM_ORDER.map((d, i) => ({
    dim: d,
    label: norm[d] >= 50 ? DIMS[d].highLabel : DIMS[d].lowLabel,
    pct: floors[i],
  }))
    .filter((it) => it.pct > 0)
    .sort((a, b) => b.pct - a.pct);

  const top: ShareItem[] = items.slice(0, 4).map((it) => ({ dim: it.dim, label: it.label, pct: it.pct }));
  const rest = items.slice(4).reduce((s, it) => s + it.pct, 0);
  if (rest > 0) top.push({ dim: 'other', label: '隐藏属性', pct: rest });
  return top;
}

function hashAnswers(answers: Answer[]): string {
  const str = answers.map((a) => `${a.questionId}:${a.optionIndex}`).join('|');
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0)
    .toString(36)
    .toUpperCase()
    .padStart(6, '0')
    .slice(0, 6);
}

/** 汇总完整鉴定报告 */
export function buildResult(answers: Answer[]): ResultData {
  const state = computeState(answers);
  const rankedDims = rankDims(state);
  const norm = zeroDims();
  for (const d of DIM_ORDER) norm[d] = Math.round(state.norm[d]);

  const diagLines: DiagLine[] = rankedDims.slice(0, 4).map((d) => {
    const meta = DIMS[d];
    const high = state.norm[d] >= 50;
    return {
      dim: d,
      label: high ? meta.highLabel : meta.lowLabel,
      text: high ? meta.lineHigh : meta.lineLow,
      score: norm[d],
    };
  });

  const allMatches = computeStyleMatches(state);
  const style = allMatches[0].style;
  const flavors = rankedDims.slice(0, 3).map((d) => {
    const meta = DIMS[d];
    return state.norm[d] >= 50 ? meta.highLabel : meta.lowLabel;
  });

  return {
    state,
    norm,
    rankedDims,
    diagLines,
    shares: computeShares(state.norm),
    style,
    top3: allMatches.slice(0, 3),
    allMatches,
    flavors,
    serial: `DID-${hashAnswers(answers)}`,
  };
}
