import { QUESTIONS_BY_ID } from '../data/questions';
import { STYLE_LIST } from '../data/styles';
import type { ResultData } from '../lib/engine';
import { LETTERS } from '../lib/labels';
import Brand from './Brand';

interface LandingProps {
  lastResult: ResultData | null;
  onStart: () => void;
  onViewLast: () => void;
}

const MARQUEE_WORDS = [
  'K-POP',
  'JAZZ',
  'HIP-HOP',
  'HOUSE',
  'POPPING',
  'LOCKING',
  'WAACKING',
  'BREAKING',
  'URBAN',
  'KRUMP',
];

const SAMPLE_IDS = ['world_camera', 'world_studio'] as const;

export default function Landing({ lastResult, onStart, onViewLast }: LandingProps) {
  return (
    <div className="landing">
      <header className="site-head container">
        <Brand />
        <span className="head-note">跳舞人格鉴定所 · 仅供娱乐</span>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-star" aria-hidden="true">
                ✦
              </span>
              DANCE ID · 你的舞魂身份证
            </p>
            <h1 className="hero-title">
              测一测，
              <br />
              你的<span className="mark mark-acid">舞魂</span>是
              <br />
              什么<span className="mark mark-coral">味儿</span>？
            </h1>
            <p className="hero-lead">
              10 道舞室名场面选择题，从“户外拍舞来了人怎么办”到“上课遇到超帅的同学”。
              <b>第 2 题起，题目会跟着你的回答实时换卷</b>
              ——2 分钟测出你的跳舞人格，以及命中注定的舞种。
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={onStart}>
                开始鉴定 <span className="btn-arrow">→</span>
              </button>
              {lastResult && (
                <button type="button" className="btn btn-ghost" onClick={onViewLast}>
                  上次测出「{lastResult.style.archetype}」· 查看报告
                </button>
              )}
            </div>
            <ul className="hero-facts">
              <li>
                <b>10</b>道选择题
              </li>
              <li>
                <b>2</b>分钟出结果
              </li>
              <li>
                <b>10</b>大舞种匹配
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="disc">
              <svg className="disc-svg" viewBox="0 0 300 300">
                <defs>
                  <path
                    id="disc-circle"
                    d="M 150,150 m -113,0 a 113,113 0 1,1 226,0 a 113,113 0 1,1 -226,0"
                  />
                </defs>
                <circle cx="150" cy="150" r="146" className="disc-rim" />
                <circle cx="150" cy="150" r="128" className="disc-groove" />
                <circle cx="150" cy="150" r="92" className="disc-groove disc-groove-2" />
                <text className="disc-text">
                  <textPath href="#disc-circle" xlinkHref="#disc-circle" startOffset="0">
                    WHAT'S YOUR DANCE DNA · 10 QUESTIONS · 2 MINUTES · DANCE ID · LET'S DANCE ·
                  </textPath>
                </text>
                <circle cx="150" cy="150" r="62" className="disc-label" />
                <circle cx="150" cy="150" r="54" className="disc-label-ring" />
                <text x="150" y="148" textAnchor="middle" className="disc-char">
                  舞
                </text>
                <text x="150" y="174" textAnchor="middle" className="disc-sub">
                  DANCE ID
                </text>
              </svg>
            </div>

            <span className="sticker sticker-1">社牛鉴定</span>
            <span className="sticker sticker-2">卡点强迫症</span>
            <span className="sticker sticker-3">抽象艺术家</span>
            <span className="sticker sticker-4">地板焊工</span>

            <div className="ticket-wrap">
              <div className="ticket">
                <div className="ticket-top">
                  <span>ADMIT ONE</span>
                  <span>NO. 10 / 10</span>
                </div>
                <div className="ticket-main">舞魂鉴定入场券</div>
                <div className="ticket-sub">K-POP · JAZZ · HIP-HOP · HOUSE …</div>
                <span className="ticket-hole ticket-hole-l" />
                <span className="ticket-hole ticket-hole-r" />
              </div>
            </div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((group) => (
              <div className="marquee-group" key={group}>
                {MARQUEE_WORDS.map((word) => (
                  <span className="marquee-item" key={word}>
                    <i>✦</i>
                    {word}
                  </span>
                ))}
                <span className="marquee-item marquee-cn">
                  <i>✦</i>测测你的舞魂是什么味儿<i>✦</i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="how container">
          <div className="section-head">
            <span className="section-kicker">HOW IT WORKS</span>
            <h2>三步，领取你的舞魂报告</h2>
          </div>
          <ol className="how-grid">
            <li className="how-card">
              <span className="how-no">01</span>
              <h3>诚实作答 10 道名场面</h3>
              <p>
                户外拍舞来了人、舞室遇到超帅的同学、扒舞时总是卡不上拍……每一题都是跳舞人的真实社死与高光。
              </p>
            </li>
            <li className="how-card">
              <span className="how-no">02</span>
              <h3>题库跟着你的回答换卷</h3>
              <p>
                30 道动态题库，每局只抽 10 题。你的每个选择都会改写下一题——没有两个人的试卷是一样的。
              </p>
            </li>
            <li className="how-card">
              <span className="how-no">03</span>
              <h3>领取人格诊断与命定舞种</h3>
              <p>
                舞魂六维雷达、成分表、走心吐槽，还有从 K-POP 到 KRUMP 的十大舞种契合度排行，一次看个够。
              </p>
            </li>
          </ol>
        </section>

        <section className="preview container">
          <div className="section-head">
            <span className="section-kicker">SNEAK PEEK</span>
            <h2>题库先偷看两道</h2>
            <p className="section-desc">
              每局只会随机遇到其中一部分；第 2 题开始，题目会跟着你的回答实时切换。
            </p>
          </div>
          <div className="preview-grid">
            {SAMPLE_IDS.map((id) => {
              const q = QUESTIONS_BY_ID[id];
              return (
                <article className="sample-card" key={id}>
                  <div className="sample-top">
                    <span className="chip chip-scene">{q.scene}</span>
                    <span className="sample-tag">SAMPLE · 样题</span>
                  </div>
                  <h3>{q.text}</h3>
                  <ul className="sample-options">
                    {q.options.map((opt, i) => (
                      <li key={i}>
                        <span className="sample-letter">{LETTERS[i]}</span>
                        <span>{opt.text}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="sample-foot">选哪个？你的答案会决定下一题长什么样。</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="lineup container">
          <div className="section-head">
            <span className="section-kicker">10 DANCE IDENTITIES</span>
            <h2>你可能会测出这 10 种舞魂</h2>
          </div>
          <ul className="lineup-grid">
            {STYLE_LIST.map((style, i) => (
              <li className="lineup-item" key={style.id} style={{ ['--c' as string]: style.color }}>
                <span className="lineup-no">{String(i + 1).padStart(2, '0')}</span>
                <div className="lineup-info">
                  <b>{style.archetype}</b>
                  <span>
                    {style.name} · {style.cn}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="site-foot container">
        <div className="foot-brand">DANCE ID · 跳舞人格鉴定所</div>
        <p>
          本测评纯属娱乐，结果不具备任何科学、医学、职业或择偶指导效力。舞种没有高低，跳得开心最重要。
        </p>
      </footer>
    </div>
  );
}
