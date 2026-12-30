import { useEffect, useRef, useState } from 'react';
import { DIMS, DIM_ORDER } from '../data/dims';
import type { ResultData } from '../lib/engine';
import { buildShareText, copyText, formatDate } from '../lib/share';
import Brand from './Brand';
import MatchRing from './MatchRing';
import RadarChart from './RadarChart';
import Reveal from './Reveal';

interface ResultProps {
  result: ResultData;
  /** 是否播放“正在解析舞魂”的过场动画 */
  reveal: boolean;
  onRestart: () => void;
  onHome: () => void;
}

type Phase = 'revealing' | 'leaving' | 'done';

export default function Result({ result, reveal, onRestart, onHome }: ResultProps) {
  const [phase, setPhase] = useState<Phase>(reveal ? 'revealing' : 'done');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const { style, top3, allMatches, diagLines, shares, flavors, norm, serial } = result;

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
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyText(buildShareText(result));
    setToast(ok ? '已复制！快去群里炫耀你的舞魂报告' : '复制失败了，手动截图分享吧');
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const ready = phase === 'done';
  const main = top3[0];
  const date = formatDate();

  return (
    <div className="result-page" style={{ ['--accent' as string]: style.color }}>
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
          <header className="site-head container">
            <Brand onClick={onHome} />
            <span className="head-note">舞魂鉴定报告 · 仅供娱乐</span>
          </header>

          <main className="container result-main">
            {/* ① 主报告 */}
            <section className="report-hero reveal-up" style={{ ['--d' as string]: 0 }}>
              <div className="report-stamp">
                <span className="report-stamp-star" aria-hidden="true">
                  ✦
                </span>
                DANCE ID 鉴定证书 · NO. {serial} · {date}
              </div>
              <div className="report-grid">
                <div className="report-headline">
                  <p className="report-kicker">你的舞魂人格是</p>
                  <h1 className="archetype">{style.archetype}</h1>
                  <div className="destined">
                    <span className="destined-label">命定舞种</span>
                    <span className="destined-name">{style.name}</span>
                    <span className="destined-cn">{style.cn}</span>
                  </div>
                  <p className="tagline">“{style.tagline}”</p>
                  <div className="flavors">
                    {flavors.map((flavor, i) => (
                      <span className={`flavor flavor-${i}`} key={flavor}>
                        {flavor}
                      </span>
                    ))}
                  </div>
                </div>
                <MatchRing pct={main.pct} color={style.color} />
              </div>
            </section>

            {/* ② 舞魂诊断 */}
            <section className="panel diagnosis reveal-up" style={{ ['--d' as string]: 1 }}>
              <div className="panel-head">
                <span className="panel-no">01</span>
                <h2>舞魂诊断</h2>
              </div>
              <p className="diag-desc">{style.desc}</p>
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

            {/* ③ 六维 + 成分 */}
            <div className="result-grid reveal-up" style={{ ['--d' as string]: 2 }}>
              <section className="panel radar-panel">
                <div className="panel-head">
                  <span className="panel-no">02</span>
                  <h2>舞魂六维</h2>
                </div>
                <RadarChart values={norm} color={style.color} />
                <p className="panel-note">55 分约等于“和大多数人差不多”，越高说明这项特质在你跳舞时越常上线。</p>
              </section>

              <section className="panel comp-panel">
                <div className="panel-head">
                  <span className="panel-no">03</span>
                  <h2>舞魂成分表</h2>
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

            {/* ④ 命定舞种 TOP3 */}
            <section className="panel styles-panel reveal-up" style={{ ['--d' as string]: 3 }}>
              <div className="panel-head">
                <span className="panel-no">04</span>
                <h2>命定舞种 TOP 3</h2>
              </div>

              <article className="style-main">
                <div className="style-main-top">
                  <div>
                    <span className="rank-badge">TOP 1 · 命定舞种</span>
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
                  <i style={{ ['--w' as string]: `${main.pct}%` }} />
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
                    style={{ ['--accent' as string]: m.style.color }}
                  >
                    <div className="style-sub-head">
                      <span className="rank-badge">TOP {m.rank}</span>
                      <span className="style-sub-match">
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

            {/* ⑤ 全舞种排行 */}
            <section className="panel all-panel reveal-up" style={{ ['--d' as string]: 4 }}>
              <div className="panel-head">
                <span className="panel-no">05</span>
                <h2>十大舞种匹配度</h2>
              </div>
              <div className="all-list">
                {allMatches.map((m) => (
                  <div key={m.id} className={`all-row${m.rank === 1 ? ' is-top' : ''}`}>
                    <span className="all-rank">{String(m.rank).padStart(2, '0')}</span>
                    <span className="all-name" style={{ color: m.style.color }}>
                      {m.style.name}
                      <small>{m.style.cn}</small>
                    </span>
                    <div className="all-track">
                      <i
                        style={{
                          ['--w' as string]: `${m.pct}%`,
                          background: m.style.color,
                          animationDelay: `${0.08 + m.rank * 0.04}s`,
                        }}
                      />
                    </div>
                    <span className="all-pct">{m.pct}%</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ⑥ 操作区 */}
            <div className="report-actions reveal-up" style={{ ['--d' as string]: 5 }}>
              <button type="button" className="btn btn-primary btn-lg" onClick={handleCopy}>
                复制我的舞魂报告
              </button>
              <button type="button" className="btn btn-ghost btn-lg" onClick={onRestart}>
                再测一次 · 题目会不一样
              </button>
            </div>

            <p className="disclaimer">
              本报告由 DANCE ID 娱乐实验室依据 10 道“不正经”选择题生成，仅供娱乐参考，不构成任何科学、医学、职业或择偶建议。
              <br />
              舞种没有高低，跳舞嘛，开心最重要。
            </p>
          </main>
        </>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
