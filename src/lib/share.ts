import type { ResultData } from './engine';

/** 生成方便发朋友圈 / 群聊的报告文案 */
export function buildShareText(result: ResultData): string {
  const { style, top3, shares, diagLines, serial } = result;
  const lines = [
    '【DANCE ID · 跳舞人格鉴定报告】',
    `舞魂人格：${style.archetype}`,
    `命定舞种：${style.name} ${style.cn}（契合度 ${top3[0].pct}%）`,
    `舞魂成分：${shares.map((s) => `${s.pct}% ${s.label}`).join(' / ')}`,
    `舞种 TOP3：${top3.map((m) => `${m.style.name} ${m.pct}%`).join('、')}`,
    `专属诊断：${diagLines[0].text}`,
    `鉴定编号：${serial}（仅供娱乐，跳舞开心最重要）`,
    '',
    '10 道会随回答实时换卷的舞室名场面题，来测测你的舞种 DNA →',
  ];
  return lines.join('\n');
}

/** 复制文本到剪贴板，带降级方案 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续尝试降级方案
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function formatDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}
