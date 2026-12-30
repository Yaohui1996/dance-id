import { QUESTIONS_BY_ID } from '../data/questions';
import { STYLE_LIST } from '../data/styles';
import { dancerA } from '../lib/dancer';
import type { ResultData } from '../lib/engine';
import { LETTERS } from '../lib/labels';
import {
  Bolt,
  BurstStar,
  ClockIcon,
  CurlyArrow,
  PlayIcon,
  ShoutMarks,
  SmileySticker,
  Sparkle4,
} from './Doodles';
import Tape from './Tape';

interface LandingProps {
  lastResult: ResultData | null;
  onStart: () => void;
  onViewLast: () => void;
}

const SAMPLE_IDS = ['world_camera', 'world_studio'] as const;

export default function Landing({ lastResult, onStart, onViewLast }: LandingProps) {
  return (
    <div className="landing">
      <main>
        {/* ---------- 首屏 Hero ---------- */}
        <section className="hero container">
          <div className="hero-copy">
            <p className="hero-sticker">
              <span aria-hidden="true">✦</span> DANCE PERSONALITY TEST
            </p>
            <h1 className="hero-title" aria-label="测测你的舞魂人格">
              <span className="hero-title-top">
                测测你的
                <ShoutMarks className="title-shout" />
              </span>
              <span className="hero-title-punch" data-text="舞魂人格">
                舞魂人格
              </span>
            </h1>
            <p className="hero-sub">
              10 道会随回答换卷的舞室名场面题，
              <br />
              解锁你的<em>命定舞种</em>！
            </p>

            <div className="hero-actions">
              <button type="button" className="btn btn-yellow btn-hero" onClick={onStart}>
                <PlayIcon className="btn-play" />
                <span>开始鉴定</span>
              </button>
              <CurlyArrow className="hero-arrow" />
            </div>

            <p className="hero-meta">
              <ClockIcon className="meta-clock" />
              约 2 分钟 <i /> 10 道题 <i /> 仅供娱乐
            </p>

            {lastResult && (
              <button type="button" className="hero-last btn btn-white btn-sm" onClick={onViewLast}>
                上次测出「{lastResult.style.archetype}」· 查看报告
              </button>
            )}
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-dots" />
            <BurstStar className="art-burst" />
            <Bolt className="art-bolt" />
            <Sparkle4 className="art-spark art-spark-1" />
            <Sparkle4 className="art-spark art-spark-2" fill="var(--white)" />
            <Sparkle4 className="art-spark art-spark-3" fill="var(--violet)" />
            <svg className="art-swish" viewBox="0 0 620 620" fill="none">
              <path
                d="M96 500Q-18 420 82 286C190 142 450 46 532 130Q578 178 528 248"
                stroke="var(--ink)"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path d="M46 372Q22 414 44 452M548 112q36 16 30 58" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" />
            </svg>
            <img
              className="art-dancer"
              src={dancerA}
              alt=""
              width="737"
              height="1000"
              fetchPriority="high"
              decoding="async"
            />
            <SmileySticker className="art-smiley" />
            <span className="art-chip">10 大舞种 · 谁是你的本命</span>
          </div>
        </section>

        <Tape />

        {/* ---------- 三步说明 ---------- */}
        <section className="section how container">
          <header className="section-head">
            <span className="kicker-sticker">HOW IT WORKS</span>
            <h2 className="section-title">三步，领取你的舞魂报告</h2>
          </header>
          <ol className="how-grid">
            <li className="how-card">
              <div className="how-top">
                <span className="how-no">01</span>
                <Sparkle4 className="how-doodle" fill="var(--violet)" />
              </div>
              <h3>诚实作答 10 道名场面</h3>
              <p>户外拍舞来了路人、舞室遇到超帅的同学、扒舞总是慢半拍……每一题都是跳舞人的真实社死与高光。</p>
            </li>
            <li className="how-card">
              <div className="how-top">
                <span className="how-no">02</span>
                <Bolt className="how-doodle how-doodle-bolt" />
              </div>
              <h3>题库跟着你的回答换卷</h3>
              <p>30 道动态题库，每局只抽 10 题。选完一题，下一题就按你的性格画像即时抽取，没有两个人的卷子一样。</p>
            </li>
            <li className="how-card">
              <div className="how-top">
                <span className="how-no">03</span>
                <SmileySticker className="how-doodle" />
              </div>
              <h3>解锁本命舞种与专属卡片</h3>
              <p>舞魂诊断、六维雷达、命定舞种 TOP 3 一次看齐，还能生成专属结果卡，发给舞搭子对答案。</p>
            </li>
          </ol>
        </section>

        {/* ---------- 样题预览 ---------- */}
        <section className="section preview container">
          <header className="section-head">
            <span className="kicker-sticker kicker-violet">SNEAK PEEK</span>
            <h2 className="section-title">题库先偷看两道</h2>
            <p className="section-desc">每局只会随机遇到其中一部分；第 2 题开始，题目会跟着你的回答实时切换。</p>
          </header>
          <div className="preview-grid">
            {SAMPLE_IDS.map((id) => {
              const q = QUESTIONS_BY_ID[id];
              return (
                <article className="sample-card" key={id}>
                  <div className="sample-top">
                    <span className="sample-scene">{q.scene}</span>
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

        {/* ---------- 10 种舞魂图鉴 ---------- */}
        <section className="section lineup container">
          <header className="section-head">
            <span className="kicker-sticker kicker-violet">10 DANCE IDENTITIES</span>
            <h2 className="section-title">你可能会测出这 10 种舞魂</h2>
          </header>
          <ul className="lineup-grid">
            {STYLE_LIST.map((style, i) => (
              <li className="lineup-item" key={style.id}>
                <span className="lineup-no" style={{ background: style.color }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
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

      <footer className="site-footer container">
        <p className="site-footer-brand">DANCE ID · 跳舞人格鉴定所</p>
        <p className="site-footer-note">
          本测评纯属娱乐，结果不具备任何科学、医学、职业或择偶指导效力。舞种没有高低，跳得开心最重要。
        </p>
      </footer>
    </div>
  );
}
