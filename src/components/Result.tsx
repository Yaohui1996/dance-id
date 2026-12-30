import { useEffect, useMemo, useRef, useState } from 'react';
import { DIMS, DIM_ORDER } from '../data/dims';
import { QUESTIONS_BY_ID } from '../data/questions';
import type { Answer, Dim } from '../data/types';
import { dancerForBucket } from '../lib/dancer';
import type { ResultData } from '../lib/engine';
import { LETTERS } from '../lib/labels';
import { generatePoster } from '../lib/poster';
import { buildShareText, copyText, formatDate } from '../lib/share';
import { playTap } from '../lib/sound';
import Dialog from './Dialog';
import {
  BurstStar,
  CopyIcon,
  DownloadIcon,
  RefreshIcon,
  Sparkle4,
} from './Doodles';
import RadarChart from './RadarChart';
import Reveal from './Reveal';
import Tape from './Tape';

interface ResultProps {
  result: ResultData;
  answers: Answer[];
  /** 是否播放“正在解析舞魂”的过场动画 */
  reveal: boolean;
  onRestart: () => void;
}

type Phase = 'revealing' | 'leaving' | 'done';

interface ReviewItem {
  questionId: string;
  scene: string;
  text: string;
  optionIndex: number;
  optionText: string;
  weight: number;
}

function buildReview(answers: Answer[], topDim: Dim): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const a of answers) {
    const q = QUESTIONS_BY_ID[a.questionId];
    const opt = q?.options[a.optionIndex];
    if (!q || !opt) continue;
    items.push({
      questionId: q.id,
      scene: q.scene,
      text: q.text,
      optionIndex: a.optionIndex,
      optionText: opt.text,
      weight: opt.w?.[topDim] ?? 0,
    });
  }
  return items;
}

export default function Result({ result, answers, reveal, onRestart }: ResultProps) {
  const [phase, setPhase] = useState<Phase>(reveal ? 'revealing' : 'done');
  const [toast, setToast] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterError, setPosterError] = useState(false);
  const posterUrlRef = useRef<string | null>(null);
  const posterBusyRef = useRef(false);
  const toastTimer = useRef<number | null>(null);

  const { style, top3, allMatches, diagLines, shares, flavors, norm, serial } = result;
  const main = top3[0];
  const date = formatDate();
  const dancer = useMemo(() => dancerForBucket(style.bucket), [style.bucket]);

  const reviewItems = useMemo(
    () => buildReview(answers, result.rankedDims[0]),
    [answers, result.rankedDims],
  );
  const highlightIdx = useMemo(() => {
    let idx = -1;
    let best = 1;
    reviewItems.forEach((it, i) => {
      if (it.weight > best) {
        best = it.weight;
        idx = i;
      }
    });
    return idx;
  }, [reviewItems]);

  useEffect(() => {
    if (!reveal) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const t1 = window.setTimeout(() => setPhase('leaving'), reduce ? 0 : 1380);
    const t2 = window.setTimeout(() => setPhase('done'), reduce ? 20 : 1620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reveal]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (posterUrlRef.current) URL.revokeObjectURL(posterUrlRef.current);
    },
    [],
  );

  const showToast = (text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const handleCopy = async () => {
    playTap();
    const ok = await copyText(buildShareText(result));
    showToast(ok ? '已复制！快去群里炫耀你的舞魂报告' : '复制失败了，手动截图分享吧');
  };

  const openPoster = async () => {
    playTap();
    setPosterOpen(true);
    if (posterUrl || posterBusyRef.current) return;
    posterBusyRef.current = true;
    setPosterError(false);
    try {
      const blob = await generatePoster(result, dancer);
      const url = URL.createObjectURL(blob);
      if (posterUrlRef.current) URL.revokeObjectURL(posterUrlRef.current);
      posterUrlRef.current = url;
      setPosterUrl(url);
    } catch {
      setPosterError(true);
    } finally {
      posterBusyRef.current = false;
    }
  };

  const ready = phase === 'done';

  return (
    <div className="result-page" style={{ ['--style-color' as string]: style.color }}>
      {!ready && (
        <Reveal
          leaving={phase === 'leaving'}
          onSkip={() => {
            setPhase('done');
          }}
        />
      )}

      {ready && (
        <>
          <main className="result-main container">
            {/* ① 主结果卡 */}
            <div className="reveal-up" style={{ ['--d' as string]: 0 }}>
              <section className="result-card" aria-labelledby="archetype-title">
                <div className="poster-panel">
                  <span className="poster-label">
                    <Sparkle4 className="poster-label-star" />
                    MY DANCE ID
                  </span>
                  <div className="poster-art">
                    <BurstStar className="poster-burst" />
                    <img
                      className="poster-dancer"
                      src={dancer}
                      alt=""
                      width="737"
                      height="1000"
                      decoding="async"
                    />
                  </div>
                  <div className="poster-style">
                    <span className="style-tag">本命舞种</span>
                    <div className="poster-name">{style.name}</div>
                    <div className="poster-cn">
                      {style.cn} · 契合度 {main.pct}%
                    </div>
                  </div>
                  <div className="poster-meta">
                    NO. {serial} · {date}
                  </div>
                  <span className="match-sticker" aria-label={`命定契合度 ${main.pct}%`}>
                    <b>{main.pct}%</b>
                    <span>命定契合</span>
                  </span>
                </div>

                <div className="reading-panel">
                  <p className="reading-kicker">你的舞魂人格</p>
                  <h1 className="archetype" id="archetype-title">
                    {style.archetype}
                  </h1>
                  <div className="flavors">
                    {flavors.map((flavor) => (
                      <span className="flavor" key={flavor}>
                        # {flavor}
                      </span>
                    ))}
                  </div>
                  <p className="tagline">“{style.tagline}”</p>
                  <p className="desc">{style.desc}</p>
                  <p className="reading-quote">
                    <span aria-hidden="true">“</span>
                    {diagLines[0].text}
                  </p>

                  <div className="why-block">
                    <h2 className="why-title">
                      <span className="why-star" aria-hidden="true">
                        ✦
                      </span>
                      为什么是 {style.name} {style.cn}？
                    </h2>
                    <p className="why-text">{style.why}</p>
                    <p className="try-text">
                      <mark className="try-mark">先试一试</mark>
                      {style.firstLesson}
                    </p>
                  </div>

                  <div className="also-line">
                    <span>
                      也可以试试 <b>{top3[1].style.name}</b> {top3[1].style.cn} · {top3[1].pct}%
                    </span>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        playTap();
                        setReviewOpen(true);
                      }}
                    >
                      查看我的选择
                    </button>
                  </div>
                </div>
              </section>
            </div>

            {/* ② 操作按钮 */}
            <div className="result-actions reveal-up" style={{ ['--d' as string]: 1 }}>
              <button type="button" className="btn btn-yellow" onClick={openPoster}>
                <DownloadIcon className="btn-icon" />
                保存结果卡
              </button>
              <button type="button" className="btn btn-white" onClick={handleCopy}>
                <CopyIcon className="btn-icon" />
                复制文案
              </button>
              <button type="button" className="btn btn-white" onClick={onRestart}>
                <RefreshIcon className="btn-icon" />
                再测一次
              </button>
            </div>
            <p className="result-note reveal-up" style={{ ['--d' as string]: 1 }}>
              测评仅供娱乐，喜欢的舞种都值得一试。
            </p>

            {/* ③ 舞魂诊断 */}
            <section className="panel reveal-up" style={{ ['--d' as string]: 2 }}>
              <div className="panel-head">
                <span className="panel-no">01</span>
                <h2 className="panel-title">
                  <span className="p-star" aria-hidden="true">
                    ✦
                  </span>
                  舞魂诊断
                </h2>
                <span className="panel-sub">你的专属吐槽</span>
              </div>
              <ul className="diag-lines">
                {diagLines.map((line, i) => (
                  <li key={line.dim}>
                    <span className="diag-no">{String(i + 1).padStart(2, '0')}</span>
                    <div className="diag-body">
                      <b>{line.label}</b>
                      <p>{line.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* ④ 六维 + 成分 */}
            <div className="result-grid reveal-up" style={{ ['--d' as string]: 3 }}>
              <section className="panel radar-panel">
                <div className="panel-head">
                  <span className="panel-no">02</span>
                  <h2 className="panel-title">
                    <span className="p-star" aria-hidden="true">
                      ✦
                    </span>
                    舞魂六维
                  </h2>
                </div>
                <RadarChart values={norm} />
                <p className="panel-note">55 分约等于“和大多数人差不多”，越高说明这项特质在你跳舞时越常上线。</p>
              </section>

              <section className="panel comp-panel">
                <div className="panel-head">
                  <span className="panel-no">03</span>
                  <h2 className="panel-title">
                    <span className="p-star" aria-hidden="true">
                      ✦
                    </span>
                    舞魂成分表
                  </h2>
                </div>
                <div className="comp-chips">
                  {shares.map((s) => (
                    <span key={s.dim} className={`comp-chip${s.dim === 'other' ? ' is-other' : ''}`}>
                      <b>{s.pct}%</b>
                      {s.label}
                    </span>
                  ))}
                </div>
                <div className="bars">
                  {DIM_ORDER.map((d) => (
                    <div className="bar-row" key={d}>
                      <span className="bar-name">{DIMS[d].name}</span>
                      <div className="bar-track">
                        <i
                          style={{
                            ['--w' as string]: `${norm[d]}%`,
                            background: DIMS[d].color,
                          }}
                        />
                      </div>
                      <span className="bar-val">{norm[d]}</span>
                    </div>
                  ))}
                </div>
                <p className="panel-note">成分按六个维度的得分占比换算，四舍五入后合计 100%。</p>
              </section>
            </div>

            {/* ⑤ 命定舞种 TOP3 */}
            <section className="panel styles-panel reveal-up" style={{ ['--d' as string]: 4 }}>
              <div className="panel-head">
                <span className="panel-no">04</span>
                <h2 className="panel-title">
                  <span className="p-star" aria-hidden="true">
                    ✦
                  </span>
                  命定舞种 TOP 3
                </h2>
              </div>

              <article className="style-main" style={{ ['--c' as string]: style.color }}>
                <div className="style-main-top">
                  <div>
                    <span className="rank-tag" style={{ background: style.color }}>
                      TOP 1 · 命定舞种
                    </span>
                    <h3 className="style-title">
                      {style.name}
                      <small>{style.cn}</small>
                    </h3>
                  </div>
                  <div className="style-match">
                    <b>
                      {main.pct}
                      <small>%</small>
                    </b>
                    <span>契合度</span>
                  </div>
                </div>
                <div className="match-track">
                  <i style={{ ['--w' as string]: `${main.pct}%`, background: style.color }} />
                </div>
                <p className="style-why">{style.why}</p>
                <dl className="style-facts">
                  <div>
                    <dt>适配 BGM</dt>
                    <dd>{style.bgm}</dd>
                  </div>
                  <div>
                    <dt>第一节课生存指南</dt>
                    <dd>{style.firstLesson}</dd>
                  </div>
                  <div>
                    <dt>体质关键词</dt>
                    <dd className="kw">
                      {style.keywords.map((k) => (
                        <span key={k}>{k}</span>
                      ))}
                    </dd>
                  </div>
                </dl>
              </article>

              <div className="style-subs">
                {top3.slice(1).map((m) => (
                  <article
                    className="style-sub"
                    key={m.id}
                    style={{ ['--c' as string]: m.style.color }}
                  >
                    <div className="style-sub-top">
                      <span className="rank-tag" style={{ background: m.style.color }}>
                        TOP {m.rank}
                      </span>
                      <span className="style-sub-pct">
                        {m.pct}
                        <small>%</small>
                      </span>
                    </div>
                    <h4>
                      {m.style.name}
                      <small>{m.style.cn}</small>
                    </h4>
                    <p className="style-sub-arch">
                      {m.style.archetype} · {m.style.tagline}
                    </p>
                    <p className="style-sub-why">{m.style.why}</p>
                    <div className="kw">
                      {m.style.keywords.map((k) => (
                        <span key={k}>{k}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* ⑥ 全部舞种排行 */}
            <section className="panel all-panel reveal-up" style={{ ['--d' as string]: 5 }}>
              <div className="panel-head">
                <span className="panel-no">05</span>
                <h2 className="panel-title">
                  <span className="p-star" aria-hidden="true">
                    ✦
                  </span>
                  十大舞种匹配度
                </h2>
              </div>
              <div className="all-list">
                {allMatches.map((m) => (
                  <div key={m.id} className={`all-row${m.rank === 1 ? ' is-top' : ''}`}>
                    <span className="all-rank">{String(m.rank).padStart(2, '0')}</span>
                    <span className="all-name">
                      <i style={{ background: m.style.color }} aria-hidden="true" />
                      {m.style.name}
                      <small>{m.style.cn}</small>
                    </span>
                    <div className="all-track">
                      <i
                        style={{
                          ['--w' as string]: `${m.pct}%`,
                          background: m.style.color,
                          animationDelay: `${0.1 + m.rank * 0.04}s`,
                        }}
                      />
                    </div>
                    <span className="all-pct">{m.pct}%</span>
                  </div>
                ))}
              </div>
            </section>

            <p className="disclaimer reveal-up" style={{ ['--d' as string]: 6 }}>
              本报告由 DANCE ID 娱乐实验室依据 10 道“不正经”选择题生成，仅供娱乐参考，不构成任何科学、医学、职业或择偶建议。
              <br />
              舞种没有高低，跳舞嘛，开心最重要。
            </p>
          </main>

          <div className="reveal-up result-tape" style={{ ['--d' as string]: 6 }}>
            <Tape slim />
          </div>
        </>
      )}

      {/* 答题回顾 */}
      <Dialog
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="答题回顾"
        wide
        footer={
          <button type="button" className="btn btn-yellow btn-block" onClick={() => setReviewOpen(false)}>
            回到结果
          </button>
        }
      >
        {reviewItems.length === 0 ? (
          <p className="review-empty">暂时没有找到这轮作答记录。</p>
        ) : (
          <>
            <p className="review-lead">
              这是你刚才的 10 道题与选择，
              <span className="review-lead-star">✦</span> 标出的是最有你内味的一题。
            </p>
            <ol className="review-list">
              {reviewItems.map((it, i) => (
                <li key={it.questionId} className={`review-item${i === highlightIdx ? ' is-hl' : ''}`}>
                  <div className="review-item-top">
                    <span className="review-no">{String(i + 1).padStart(2, '0')}</span>
                    <span className="scene-chip">
                      <span aria-hidden="true">✦</span> {it.scene}
                    </span>
                    {i === highlightIdx && <span className="review-flag">✦ 最有你内味的一题</span>}
                  </div>
                  <p className="review-q">{it.text}</p>
                  <p className="review-a">
                    <span className="review-letter">{LETTERS[it.optionIndex]}</span>
                    {it.optionText}
                  </p>
                </li>
              ))}
            </ol>
          </>
        )}
      </Dialog>

      {/* 结果卡海报 */}
      <Dialog
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        title="我的舞魂鉴定卡"
        footer={
          posterUrl ? (
            <div className="poster-foot">
              <a
                className="btn btn-yellow btn-block"
                href={posterUrl}
                download={`DANCE-ID-${style.name}.png`}
                onClick={() => playTap()}
              >
                <DownloadIcon className="btn-icon" />
                下载图片
              </a>
              <p className="poster-hint">也可以长按或右键保存图片</p>
            </div>
          ) : undefined
        }
      >
        {posterError ? (
          <div className="poster-error">
            <p>这个浏览器暂时画不出卡片，先截个图保存结果吧。</p>
          </div>
        ) : posterUrl ? (
          <div className="poster-preview">
            <img src={posterUrl} alt={`${style.archetype} · ${style.name} 舞魂鉴定卡`} />
          </div>
        ) : (
          <div className="poster-loading">
            <div className="poster-spinner" aria-hidden="true">
              舞
            </div>
            <p>正在绘制你的专属卡片…</p>
          </div>
        )}
      </Dialog>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
