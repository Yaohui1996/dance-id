import { useState } from 'react';
import Landing from './components/Landing';
import Quiz from './components/Quiz';
import Result from './components/Result';
import type { Answer } from './data/types';
import { buildResult, type ResultData } from './lib/engine';
import { loadSavedAnswers, saveAnswers } from './lib/storage';

type Screen = 'landing' | 'quiz' | 'result';

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [result, setResult] = useState<ResultData | null>(null);
  const [reveal, setReveal] = useState(false);
  const [lastResult, setLastResult] = useState<ResultData | null>(() => {
    const saved = loadSavedAnswers();
    return saved ? buildResult(saved) : null;
  });

  const scrollTop = () => window.scrollTo(0, 0);

  const goLanding = () => {
    setScreen('landing');
    scrollTop();
  };

  const startQuiz = () => {
    setAnswers([]);
    setResult(null);
    setReveal(false);
    setScreen('quiz');
    scrollTop();
  };

  const handleFinish = (finalAnswers: Answer[]) => {
    const res = buildResult(finalAnswers);
    saveAnswers(finalAnswers);
    setAnswers(finalAnswers);
    setResult(res);
    setLastResult(res);
    setReveal(true);
    setScreen('result');
    scrollTop();
  };

  const viewLast = () => {
    if (!lastResult) return;
    setResult(lastResult);
    setAnswers([]);
    setReveal(false);
    setScreen('result');
    scrollTop();
  };

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true">
        <span className="blob blob-a" />
        <span className="blob blob-b" />
        <span className="blob blob-c" />
        <div className="grain" />
      </div>

      <div className="app-content">
        {screen === 'landing' && (
          <Landing lastResult={lastResult} onStart={startQuiz} onViewLast={viewLast} />
        )}
        {screen === 'quiz' && (
          <Quiz answers={answers} onChange={setAnswers} onFinish={handleFinish} onExit={goLanding} />
        )}
        {screen === 'result' && result && (
          <Result result={result} reveal={reveal} onRestart={startQuiz} onHome={goLanding} />
        )}
      </div>
    </div>
  );
}
