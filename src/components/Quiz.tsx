import { useCallback, useEffect, useRef, useState } from 'react';
import type { Answer } from '../data/types';
import { TOTAL_ROUNDS, currentRound, getNextQuestion } from '../lib/engine';
import { LETTERS } from '../lib/labels';
import { playFinish, playPick, playTap } from '../lib/sound';
import { BackIcon, SmileySticker, Sparkle4 } from './Doodles';

interface QuizProps {
  answers: Answer[];
  onChange: (answers: Answer[]) => void;
  onFinish: (answers: Answer[]) => void;
  onExit: () => void;
}

/** 选中选项后展示吐槽贴纸的停留时长（ms） */
const ADVANCE_DELAY = 620;

const NUMBER_KEYS = ['1', '2', '3', '4'];

export default function Quiz({ answers, onChange, onFinish, onExit }: QuizProps) {
  const question = getNextQuestion(answers);
  const round = currentRound(answers);
  const [pending, setPending] = useState<{ optionIndex: number; quip: string } | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  /** 点“上一题”返回时，保留并高亮上一题刚才选的那个选项 */
  const [revisit, setRevisit] = useState<Answer | null>(null);
  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // 切题后把焦点交给题干（读屏更友好，也避免焦点停留在上一题的按钮上）
  const questionId = question?.id;
  useEffect(() => {
    if (questionId) headingRef.current?.focus({ preventScroll: true });
  }, [questionId]);

  const choose = useCallback(
    (index: number) => {
      if (!question || lockRef.current) return;
      const opt = question.options[index];
      if (!opt) return;

      lockRef.current = true;
      setRevisit(null);
      setPending({ optionIndex: index, quip: opt.quip });
      playPick();
      const next: Answer[] = [...answers, { questionId: question.id, optionIndex: index }];

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockRef.current = false;
        setPending(null);
        setDirection('next');
        if (next.length >= TOTAL_ROUNDS) {
          playFinish();
          onFinish(next);
        } else {
          onChange(next);
        }
      }, ADVANCE_DELAY);
    },
    [answers, onChange, onFinish, question],
  );

  const goBack = useCallback(() => {
    if (lockRef.current || answers.length === 0) return;
    const popped = answers[answers.length - 1];
    setPending(null);
    setRevisit(popped);
    setDirection('prev');
    playTap();
    onChange(answers.slice(0, -1));
  }, [answers, onChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (document.querySelector('dialog[open]')) return;

      const key = e.key.toLowerCase();
      let idx = -1;
      const letterIdx = (LETTERS as readonly string[]).indexOf(key.toUpperCase());
      if (letterIdx >= 0) idx = letterIdx;
      else if (NUMBER_KEYS.includes(key)) idx = Number(key) - 1;

      if (idx >= 0 && question && idx < question.options.length) {
        e.preventDefault();
        choose(idx);
        return;
      }
      if ((key === 'backspace' || key === 'arrowleft') && answers.length > 0) {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answers.length, choose, goBack, question]);

  if (!question) return null;

  const locked = pending !== null;
  const highlighted =
    pending !== null
      ? pending.optionIndex
      : revisit && revisit.questionId === question.id
        ? revisit.optionIndex
        : null;

  return (
    <div className="quiz-screen">
      <main className="quiz-stage container-narrow">
        <div className={`q-frame ${direction}`} key={question.id}>
          {pending && (
            <div className="quip" role="status">
              <span aria-hidden="true">✦</span>
              {pending.quip}
            </div>
          )}
          <SmileySticker className="q-smiley" />
          <div className="q-stars" aria-hidden="true">
            <Sparkle4 className="q-star-big" />
            <Sparkle4 className="q-star-small" fill="var(--violet)" />
          </div>

          <div className="q-card">
            <div className="q-top">
              <div className="q-num" aria-hidden="true">
                <b>{String(round).padStart(2, '0')}</b>
                <span>/ {TOTAL_ROUNDS}</span>
              </div>
              <div className="q-chips">
                <span className="scene-chip">
                  <span aria-hidden="true">✦</span> {question.scene}
                </span>
                {round > 1 ? (
                  <span className="adaptive-chip">
                    <i aria-hidden="true" />
                    已按你的回答换题
                  </span>
                ) : (
                  <span className="ghost-chip">固定开场题</span>
                )}
              </div>
            </div>

            <div
              className="q-progress"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={TOTAL_ROUNDS}
              aria-valuenow={round}
              aria-label="答题进度"
            >
              {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
                <span
                  key={i}
                  className={`q-seg${i < answers.length ? ' is-done' : ''}${i === answers.length ? ' is-current' : ''}`}
                />
              ))}
            </div>

            <h2 className="q-text" ref={headingRef} tabIndex={-1}>
              <span className="sr-only">第 {round} 题，共 {TOTAL_ROUNDS} 题。</span>
              {question.text}
            </h2>

            <div className="options" role="group" aria-label="选项">
              {question.options.map((opt, i) => {
                const selected = highlighted === i;
                const cls = [
                  'option',
                  selected ? 'is-selected' : '',
                  locked && !selected ? 'is-dimmed' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls}
                    style={{ ['--i' as string]: i }}
                    onClick={() => choose(i)}
                    disabled={locked}
                    aria-pressed={selected}
                  >
                    <span className="option-letter">{LETTERS[i]}</span>
                    <span className="option-text">{opt.text}</span>
                    <span className="option-check" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="22" height="22">
                        <path
                          d="M4 12.8 9.4 18 20 6.4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="quiz-foot">
          {answers.length === 0 ? (
            <button type="button" className="back-btn" onClick={onExit}>
              <BackIcon className="back-icon" />
              返回首页
            </button>
          ) : (
            <button type="button" className="back-btn" onClick={goBack} disabled={locked}>
              <BackIcon className="back-icon" />
              上一题
            </button>
          )}

          <div className="quiz-foot-right">
            <span className="quiz-keys" aria-hidden="true">
              {LETTERS.slice(0, question.options.length).map((letter) => (
                <kbd key={letter}>{letter}</kbd>
              ))}
            </span>
            <span className="quiz-hint">单选 · 跟着第一反应走</span>
          </div>
        </div>
      </main>
    </div>
  );
}
