import { describe, expect, it } from 'vitest';
import { DIM_ORDER } from '../src/data/dims';
import { QUESTIONS, QUESTIONS_BY_ID, WORLD_IDS } from '../src/data/questions';
import { STYLE_IDS } from '../src/data/styles';
import type { Answer } from '../src/data/types';
import {
  buildResult,
  computeState,
  getNextQuestion,
  getNextQuestionId,
  rankDims,
  TOTAL_ROUNDS,
} from '../src/lib/engine';

/** 可复现的伪随机数（mulberry32） */
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function playRandom(rng: () => number, bias?: (questionId: string, optionIndex: number, count: number) => number): Answer[] {
  const answers: Answer[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const q = getNextQuestion(answers);
    if (!q) throw new Error(`第 ${i + 1} 题没有拿到题目`);
    let n = Math.floor(rng() * q.options.length);
    if (bias) n = bias(q.id, n, q.options.length) % q.options.length;
    answers.push({ questionId: q.id, optionIndex: n });
  }
  expect(getNextQuestion(answers)).toBeNull();
  return answers;
}

describe('题库结构', () => {
  it('题目 id 唯一、选项与引用合法', () => {
    const ids = QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(QUESTIONS.length).toBe(30);

    for (const q of QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.length).toBeLessThanOrEqual(4);
      for (const o of q.options) {
        expect(o.text.length).toBeGreaterThan(4);
        expect(o.quip.length).toBeGreaterThan(0);
        if (o.next) expect(QUESTIONS_BY_ID[o.next]).toBeDefined();
        for (const d of Object.keys(o.w ?? {})) {
          expect(DIM_ORDER).toContain(d);
          expect(o.w?.[d as keyof typeof o.w]).toBeLessThanOrEqual(3);
        }
        for (const s of Object.keys(o.bonus ?? {})) {
          expect(STYLE_IDS).toContain(s);
        }
      }
    }
  });

  it('同一题里每个维度都有区分度（选项权重不全相同）', () => {
    for (const q of QUESTIONS) {
      for (const d of DIM_ORDER) {
        const weights = q.options.map((o) => o.w?.[d] ?? 0);
        const hasDim = weights.some((w) => w > 0);
        if (hasDim) {
          expect(new Set(weights).size, `${q.id} 的维度 ${d} 权重缺少区分度`).toBeGreaterThan(1);
        }
      }
    }
  });

  it('开场题可到达 3 条赛道，赛道题可到达全部 6 个名场面', () => {
    const open = QUESTIONS_BY_ID.open_1;
    const tracks = new Set(open.options.map((o) => o.next));
    expect(tracks).toEqual(new Set(['track_stage', 'track_tech', 'track_wild']));

    const worlds = new Set<string>();
    for (const id of tracks) {
      for (const o of QUESTIONS_BY_ID[id!].options) worlds.add(o.next!);
    }
    expect(worlds).toEqual(new Set(WORLD_IDS));
  });
});

describe('自适应出题引擎', () => {
  it('开场选项决定第 2 题赛道', () => {
    const open = QUESTIONS_BY_ID.open_1;
    open.options.forEach((o, i) => {
      expect(getNextQuestionId([{ questionId: 'open_1', optionIndex: i }])).toBe(o.next);
    });
  });

  it('随机模拟 20000 局：始终 10 题、无重复、阶段结构正确、结果稳定', () => {
    const rng = makeRng(20261230);
    const styleCount: Record<string, number> = Object.fromEntries(STYLE_IDS.map((s) => [s, 0]));
    const questionFreq: Record<string, number> = {};
    const seenPaths = new Set<string>();
    const normSum: Record<string, number> = Object.fromEntries(DIM_ORDER.map((d) => [d, 0]));
    const bonusSum: Record<string, number> = Object.fromEntries(STYLE_IDS.map((s) => [s, 0]));
    let pctMin = 100;
    let pctMax = 0;

    for (let run = 0; run < 20000; run++) {
      const answers = playRandom(rng);
      expect(answers).toHaveLength(10);

      const ids = answers.map((a) => a.questionId);
      expect(new Set(ids).size).toBe(10);
      expect(ids[0]).toBe('open_1');
      expect(['track_stage', 'track_tech', 'track_wild']).toContain(ids[1]);
      expect(WORLD_IDS).toContain(ids[2]);

      // 第 4-6 题：三题测写互不重复
      const traits = ids.slice(3, 6);
      expect(traits.every((id) => id.startsWith('trait_'))).toBe(true);
      expect(new Set(traits).size).toBe(3);

      // 第 7 题：另一个没出过的名场面
      expect(WORLD_IDS).toContain(ids[6]);
      expect(ids[6]).not.toBe(ids[2]);

      expect(ids[7].startsWith('final_')).toBe(true);
      expect(ids[8].startsWith('bucket_')).toBe(true);
      expect(ids[9].startsWith('closer_')).toBe(true);

      // 回放重算的下一题与真实作答路径一致
      for (let k = 0; k < 10; k++) {
        expect(getNextQuestionId(answers.slice(0, k))).toBe(ids[k]);
      }

      const result = buildResult(answers);
      // 第 8 题应与第 7 题作答后重新计算的主导维度一致
      const stateBeforeFinal = computeState(answers.slice(0, 7));
      expect(ids[7]).toBe(`final_${rankDims(stateBeforeFinal)[0]}`);
      // 匹配度严格递减、区间合法
      const pcts = result.allMatches.map((m) => m.pct);
      expect(pcts[0]).toBe(99);
      for (let i = 0; i < pcts.length; i++) {
        expect(pcts[i]).toBeGreaterThanOrEqual(58);
        expect(pcts[i]).toBeLessThanOrEqual(99);
        if (i > 0) expect(pcts[i]).toBeLessThanOrEqual(pcts[i - 1]);
      }
      expect(result.top3).toHaveLength(3);
      expect(result.diagLines).toHaveLength(4);
      const shareSum = result.shares.reduce((s, it) => s + it.pct, 0);
      expect(shareSum).toBe(100);
      expect(result.serial).toMatch(/^DID-[0-9A-Z]{1,6}$/);

      styleCount[result.style.id] += 1;
      for (const d of DIM_ORDER) normSum[d] += result.state.norm[d];
      for (const s of STYLE_IDS) bonusSum[s] += result.state.bonus[s];
      pctMin = Math.min(pctMin, pcts[9]);
      pctMax = Math.max(pctMax, pcts[9]);
      for (const id of ids) questionFreq[id] = (questionFreq[id] ?? 0) + 1;
      seenPaths.add(ids.join(','));
    }

    console.log('舞种分布（随机作答 20000 局）:');
    for (const s of STYLE_IDS) {
      console.log(`  ${s.padEnd(9)} ${String(styleCount[s]).padStart(5)}  ${((styleCount[s] / 20000) * 100).toFixed(1)}%`);
    }
    console.log(`不同题目序列数: ${seenPaths.size}`);
    console.log('单题出现次数:');
    for (const q of QUESTIONS) {
      console.log(`  ${q.id.padEnd(18)} ${String(questionFreq[q.id] ?? 0).padStart(6)}`);
    }
    console.log(`最低匹配度范围: ${pctMin} ~ ${pctMax}`);
    console.log('平均六维得分:', DIM_ORDER.map((d) => `${d}=${(normSum[d] / 20000).toFixed(1)}`).join(' '));
    console.log('平均舞种加分:', STYLE_IDS.map((s) => `${s}=${(bonusSum[s] / 20000).toFixed(2)}`).join(' '));

    // 每个舞种都能被抽中，且没有任何舞种一家独大
    for (const s of STYLE_IDS) {
      expect(styleCount[s], `舞种 ${s} 几乎无法成为 TOP1`).toBeGreaterThan(200);
      expect(styleCount[s] / 20000).toBeLessThan(0.3);
    }
    // 每道题都有机会被抽到
    for (const q of QUESTIONS) {
      expect(questionFreq[q.id] ?? 0, `题目 ${q.id} 从未出现`).toBeGreaterThan(50);
    }
    // 题目序列足够丰富
    expect(seenPaths.size).toBeGreaterThan(2500);
  }, 30000);

  it('同分与状态计算确定性：相同答案得到相同报告', () => {
    const answers: Answer[] = [
      { questionId: 'open_1', optionIndex: 0 },
      { questionId: 'track_stage', optionIndex: 0 },
      { questionId: 'world_power', optionIndex: 0 },
    ];
    let cur: Answer[] = [];
    while (cur.length < 10) {
      const q = getNextQuestion(cur)!;
      const want = answers[cur.length];
      cur = [...cur, { questionId: q.id, optionIndex: want && want.questionId === q.id ? want.optionIndex : 0 }];
    }
    const r1 = buildResult(cur);
    const r2 = buildResult(cur);
    expect(r1).toEqual(r2);
    expect(r1.serial).toBe(r2.serial);
  });
});
