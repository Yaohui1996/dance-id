import type { ResultData } from './engine';
import { formatDate } from './share';

/**
 * 用 Canvas 2D 离线绘制 1080×1440 的结果分享海报（纯本地生成，无后端）。
 */

const W = 1080;
const H = 1440;

const C = {
  paper: '#e4deff',
  grid: 'rgba(135, 117, 198, 0.18)',
  ink: '#100e14',
  violet: '#8050ff',
  violetDeep: '#5523b5',
  violetSoft: '#eae3ff',
  yellow: '#fff133',
  white: '#fffefa',
  body: '#2c2738',
  muted: '#6b6485',
};

const F_ANTON = '"Anton", "Arial Black", sans-serif';
const F_ARCHIVO = '"Archivo Black", "Arial Black", sans-serif';
const F_TITLE = '"ZCOOL QingKe HuangYou", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_ZH = '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function starPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number, points: number, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const NO_LINE_START = '，。！？、；：）」』”…·';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (NO_LINE_START.includes(ch)) {
        lines.push(test);
        line = '';
      } else {
        lines.push(line);
        line = ch;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startSize: number, family: string, weight = 400): number {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 24) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('插画加载失败'));
    img.src = src;
  });
}

async function ensureFonts(headingText: string) {
  try {
    await Promise.all([
      document.fonts.load(`400 120px "Anton"`, 'K-POP 99% TOP3'),
      document.fonts.load(`400 46px "Archivo Black"`, 'DANCE ID MY 2026'),
      document.fonts.load(`400 80px "ZCOOL QingKe HuangYou"`, headingText),
      document.fonts.load(`700 28px "PingFang SC"`, '先试一试'),
    ]);
    await document.fonts.ready;
  } catch {
    // 字体加载失败时使用系统回退字体
  }
}

export async function generatePoster(result: ResultData, dancerSrc: string): Promise<Blob> {
  const { style, top3, flavors, serial } = result;
  const main = top3[0];
  const alt = top3[1];

  await ensureFonts(style.archetype + style.name + style.tagline);
  const img = await loadImage(dancerSrc);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('当前浏览器不支持 Canvas');

  /* ---------- 背景：淡紫方格纸 ---------- */
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 2;
  for (let x = 36; x < W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 24; y < H; y += 72) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  /* ---------- 顶部品牌栏 ---------- */
  ctx.save();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(102, 78, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(102, 78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(102, 78, 4, 0, Math.PI * 2);
  ctx.fill();
  [58, 70, 52].forEach((w, i) => {
    rr(ctx, 18 + (i === 1 ? 8 : 0), 62 + i * 12, w - 22, 6, 3);
    ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.translate(144, 94);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.font = `400 46px ${F_ARCHIVO}`;
  ctx.fillStyle = C.ink;
  ctx.fillText('DANCE ID', 0, 0);
  ctx.restore();

  ctx.font = `400 38px ${F_TITLE}`;
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'right';
  ctx.fillText('舞 魂 人 格 鉴 定 卡', 1012, 92);
  ctx.textAlign = 'left';

  /* ---------- 主卡片 ---------- */
  const cx0 = 72;
  const cy0 = 136;
  const cw = 936;
  const ch = 1104;
  const bottom = cy0 + ch;

  // 硬阴影 + 白卡
  ctx.fillStyle = C.ink;
  rr(ctx, cx0 + 14, cy0 + 14, cw, ch, 44);
  ctx.fill();
  ctx.fillStyle = C.white;
  rr(ctx, cx0, cy0, cw, ch, 44);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.stroke();

  /* ---------- 紫色上半区 ---------- */
  const purpleH = 440;
  ctx.save();
  rr(ctx, cx0, cy0, cw, ch, 44);
  ctx.clip();
  ctx.fillStyle = C.violet;
  ctx.fillRect(cx0, cy0, cw, purpleH);
  // 半调网点
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let y = cy0 + 12; y < cy0 + purpleH; y += 20) {
    for (let x = cx0 + 12 + ((y - cy0) / 20) % 2 * 10; x < cx0 + cw; x += 20) {
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 黄色爆炸星
  ctx.save();
  ctx.translate(312, cy0 + 236);
  ctx.rotate(-0.12);
  starPath(ctx, 0, 0, 204, 136, 12);
  ctx.fillStyle = C.yellow;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // 舞者贴纸
  const imgH = 440;
  const imgW = (img.naturalWidth / img.naturalHeight) * imgH;
  const imgX = 318 - imgW / 2;
  const imgY = cy0 + purpleH - imgH + 12;
  ctx.save();
  ctx.shadowColor = 'rgba(16, 14, 20, 0.38)';
  ctx.shadowOffsetX = 9;
  ctx.shadowOffsetY = 11;
  ctx.shadowBlur = 0;
  ctx.drawImage(img, imgX, imgY, imgW, imgH);
  ctx.restore();

  // 左上贴纸 MY DANCE ID
  ctx.save();
  ctx.translate(150, cy0 + 66);
  ctx.rotate(-0.08);
  rr(ctx, 0, -27, 226, 54, 8);
  ctx.fillStyle = C.yellow;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 5;
  ctx.stroke();
  starPath(ctx, 28, 0, 12, 4.5, 4);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.font = `400 22px ${F_ARCHIVO}`;
  ctx.fillStyle = C.ink;
  ctx.fillText('MY DANCE ID', 48, 8);
  ctx.restore();

  // 右侧：本命舞种大字
  ctx.save();
  ctx.translate(742, cy0 + 242);
  ctx.rotate(-0.045);
  // 黑色小标签
  rr(ctx, -66, -176, 132, 42, 6);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.font = `700 24px ${F_ZH}`;
  ctx.fillStyle = C.white;
  ctx.textAlign = 'center';
  ctx.fillText('本命舞种', 0, -146);
  // 舞种名
  const nameSize = fitFont(ctx, style.name, 460, 152, F_ANTON);
  ctx.font = `400 ${nameSize}px ${F_ANTON}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = C.ink;
  ctx.strokeText(style.name, 0, 42);
  ctx.fillStyle = C.yellow;
  ctx.fillText(style.name, 0, 42);
  // 中文名 + 契合度
  ctx.font = `800 26px ${F_ZH}`;
  ctx.fillStyle = C.white;
  ctx.fillText(`${style.cn} · 契合度 ${main.pct}%`, 0, 96);
  ctx.textAlign = 'left';
  ctx.restore();

  // 右上角契合度圆章
  ctx.save();
  ctx.translate(944, cy0 + 62);
  ctx.rotate(0.16);
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.fillStyle = C.yellow;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.font = `400 46px ${F_ANTON}`;
  ctx.fillText(`${main.pct}%`, 0, 10);
  ctx.font = `800 19px ${F_ZH}`;
  ctx.fillText('命定契合', 0, 36);
  ctx.textAlign = 'left';
  ctx.restore();

  // 紫色区域底部黑色分隔线
  ctx.fillStyle = C.ink;
  ctx.fillRect(cx0, cy0 + purpleH - 4, cw, 8);

  /* ---------- 白色解读区 ---------- */
  const left = cx0 + 48;
  const maxW = cw - 96;
  let y = cy0 + purpleH + 50;

  ctx.fillStyle = C.muted;
  ctx.font = `600 24px ${F_ZH}`;
  ctx.fillText('你的舞魂人格', left, y);

  // 人格名
  y += 76;
  const archSize = fitFont(ctx, style.archetype, maxW, 78, F_TITLE);
  ctx.font = `400 ${archSize}px ${F_TITLE}`;
  ctx.fillStyle = C.ink;
  ctx.fillText(style.archetype, left, y);

  // 标签 pills
  y += 24;
  ctx.font = `700 24px ${F_ZH}`;
  let tx = left;
  for (const flavor of flavors.slice(0, 3)) {
    const label = `# ${flavor}`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 30;
    if (tx + pw > left + maxW) break;
    rr(ctx, tx, y, pw, 42, 10);
    ctx.fillStyle = C.violetSoft;
    ctx.fill();
    ctx.fillStyle = C.violetDeep;
    ctx.fillText(label, tx + 15, y + 29);
    tx += pw + 12;
  }

  // tagline
  y += 72;
  ctx.fillStyle = C.ink;
  ctx.font = `800 29px ${F_ZH}`;
  for (const line of wrapLines(ctx, `“${style.tagline}”`, maxW).slice(0, 2)) {
    ctx.fillText(line, left, y);
    y += 42;
  }

  // 虚线
  y += 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(16,14,20,0.28)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(left + maxW, y);
  ctx.stroke();
  ctx.restore();

  // 为什么是 XX？
  y += 50;
  starPath(ctx, left + 14, y - 9, 15, 6, 4);
  ctx.fillStyle = C.violet;
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = `900 30px ${F_ZH}`;
  ctx.fillText(`为什么是 ${style.name}？`, left + 40, y);

  y += 40;
  ctx.font = `500 24px ${F_ZH}`;
  ctx.fillStyle = C.body;
  for (const line of wrapLines(ctx, style.why, maxW).slice(0, 2)) {
    ctx.fillText(line, left, y);
    y += 37;
  }

  // 先试一试（黄色高亮开头）
  y += 12;
  const tryLines = wrapLines(ctx, style.firstLesson, maxW - 138).slice(0, 2);
  const markW = 128;
  rr(ctx, left, y - 30, markW, 40, 6);
  ctx.fillStyle = C.yellow;
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = `900 24px ${F_ZH}`;
  ctx.fillText('先试一试', left + 12, y);
  ctx.font = `500 24px ${F_ZH}`;
  ctx.fillStyle = C.body;
  ctx.fillText(tryLines[0] ?? '', left + 140, y);
  if (tryLines[1]) {
    y += 39;
    ctx.fillText(tryLines[1], left + 140, y);
  }

  // 底部：也可以试试 + 三颗星
  const footY = bottom - 56;
  ctx.fillStyle = C.ink;
  ctx.font = `600 25px ${F_ZH}`;
  const prefix = '也可以试试 ';
  ctx.fillText(prefix, left, footY);
  const pw = ctx.measureText(prefix).width;
  ctx.font = `900 25px ${F_ARCHIVO}`;
  ctx.fillText(alt.style.name, left + pw, footY);
  const nw = ctx.measureText(alt.style.name).width;
  ctx.font = `600 25px ${F_ZH}`;
  ctx.fillText(` · ${alt.pct}%`, left + pw + nw, footY);

  [0, 1, 2].forEach((i) => {
    starPath(ctx, left + maxW - 96 + i * 34, footY - 8, 13 + (i === 1 ? 3 : 0), 5, 4);
    ctx.fillStyle = C.violet;
    ctx.fill();
  });

  /* ---------- 页脚 ---------- */
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(16, 14, 20, 0.72)';
  ctx.font = `600 24px ${F_ZH}`;
  ctx.fillText('仅供娱乐 · 舞种没有高低，开心最重要', W / 2, 1308);
  ctx.fillStyle = 'rgba(16, 14, 20, 0.52)';
  ctx.font = `400 20px ${F_ARCHIVO}`;
  ctx.fillText(`${serial} · ${formatDate()} · DANCE ID`, W / 2, 1352);
  ctx.textAlign = 'left';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('海报生成失败'));
    }, 'image/png');
  });
}

/** 海报里展示的第一条诊断文案（保留给未来的分享文案扩展） */
export function pickPosterLine(result: ResultData): string {
  return result.diagLines[0]?.text ?? '';
}
