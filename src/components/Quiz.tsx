import { useCallback, useEffect, useRef, useState } from 'react';
import type { Answer } from '../data/types';
import { TOTAL_ROUNDS, currentRound, getNextQuestion } from '../lib/engine';
import { LETTERS } from '../lib/labels';
import Brand from './Brand';

interface QuizProps {
  answers: Answer[];
  onChange: (answers: Answer[]) => void;
  onFinish: (answers: Answer[]) => void;
  onExit: () => void;
}

/** 选中选项后展示吐槽贴纸的停留时长（ms） */
const ADVANCE_DELAY = 640;

const NUMBER_KEYS = ['1', '2', '3', '4'];

export default function Quiz({ answers, onChange, onFinish, onExit }: QuizProps) {
  const question = getNextQuestion(answers);
  const round = currentRound(answers);
  const [pending, setPending] = useState<{ optionIndex: number; quip: string } | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const choose = useCallback(
    (index: number) => {
      if (!question || lockRef.current) return;
      const opt = question.options[index];
      if (!opt) return;

      lockRef.current = true;
      setPending({ optionIndex: index, quip: opt.quip });
      const next: Answer[] = [...answers, { questionId: question.id, optionIndex: index }];

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockRef.current = false;
        setPending(null);
        setDirection('next');
        if (next.length >= TOTAL_ROUNDS) onFinish(next);
        else onChange(next);
      }, ADVANCE_DELAY);
    },
    [answers, onChange, onFinish, question],
  );

  const goBack = useCallback(() => {
    if (lockRef.current || answers.length === 0) return;
    setPending(null);
    setDirection('prev');
    onChange(answers.slice(0, -1));
  }, [answers, onChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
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

  return (
    <div className="quiz-screen">
      <header className="quiz-head container-narrow">
        <Brand onClick={onExit} />
        <div className="quiz-counter" aria-label={`第 ${round} 题，共 ${TOTAL_ROUNDS} 题`}>
          <span className="quiz-counter-now">{String(round).padStart(2, '0')}</span>
          <span className="quiz-counter-total">/ {TOTAL_ROUNDS}</span>
        </div>
      </header>

      <div
        className="progress container-narrow"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL_ROUNDS}
        aria-valuenow={round}
        aria-label="答题进度"
      >
        {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
          <span
            key={i}
            className={`seg${i < answers.length ? ' is-done' : ''}${i === answers.length ? ' is-current' : ''}`}
          />
        ))}
      </div>

      <main className="quiz-main container-narrow">
        <div className={`q-card ${direction}`} key={question.id}>
          {pending && (
            <div className="quip" role="status">
              <span className="quip-spark" aria-hidden="true">
                ✦
              </span>
              {pending.quip}
            </div>
          )}

          <div className="q-meta">
            <span className="chip chip-scene">{question.scene}</span>
            {round > 1 ? (
              <span className="chip chip-adaptive">
                <i className="pulse-dot" aria-hidden="true" />
                已根据你的回答实时换题
              </span>
            ) : (
              <span className="chip chip-ghost">固定开场题</span>
            )}
          </div>

          <h1 className="q-text">{question.text}</h1>

          <div className="options" role="group" aria-label="选项">
            {question.options.map((opt, i) => {
              const selected = pending?.optionIndex === i;
              const cls = [
                'option',
                `option-${i}`,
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
                  <span className="option-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18">
                      <path
                        d="M5 12h14M13 6l6 6-6 6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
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

        <div className="quiz-foot">
          <button type="button" className="back-btn" onClick={goBack} disabled={answers.length === 0 || locked}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                d="M19 12H5M11 6l-6 6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            上一题
          </button>
          <span className="quiz-hint" aria-hidden="true">
            键盘{' '}
            {LETTERS.slice(0, question.options.length).map((letter) => (
              <kbd key={letter}>{letter}</kbd>
            ))}{' '}
            也能选
          </span>
        </div>
      </main>
    </div>
  );
}
