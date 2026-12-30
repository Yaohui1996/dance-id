import { useState } from 'react';
import Dialog from './components/Dialog';
import InfoDialog from './components/InfoDialog';
import Landing from './components/Landing';
import Quiz from './components/Quiz';
import Result from './components/Result';
import SiteHeader from './components/SiteHeader';
import type { Answer } from './data/types';
import { buildResult, type ResultData } from './lib/engine';
import {
  clearProgress,
  loadProgress,
  loadSavedAnswers,
  saveAnswers,
  saveProgress,
} from './lib/storage';

type Screen = 'landing' | 'quiz' | 'result';

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    (loadProgress()?.length ?? 0) > 0 ? 'quiz' : 'landing',
  );
  const [answers, setAnswers] = useState<Answer[]>(() => loadProgress() ?? []);
  const [result, setResult] = useState<ResultData | null>(null);
  const [reveal, setReveal] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [lastResult, setLastResult] = useState<ResultData | null>(() => {
    const saved = loadSavedAnswers();
    return saved ? buildResult(saved) : null;
  });

  const scrollTop = () => window.scrollTo(0, 0);

  const goLanding = () => {
    clearProgress();
    setAnswers([]);
    setResult(null);
    setLeaveOpen(false);
    setScreen('landing');
    scrollTop();
  };

  const startQuiz = () => {
    clearProgress();
    setAnswers([]);
    setResult(null);
    setReveal(false);
    setScreen('quiz');
    scrollTop();
  };

  const handleChange = (next: Answer[]) => {
    setAnswers(next);
    saveProgress(next);
  };

  const handleFinish = (finalAnswers: Answer[]) => {
    clearProgress();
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
    clearProgress();
    setAnswers(loadSavedAnswers() ?? []);
    setResult(lastResult);
    setReveal(false);
    setScreen('result');
    scrollTop();
  };

  const handleLogoClick = () => {
    if (screen === 'landing') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (screen === 'quiz' && answers.length > 0) {
      setLeaveOpen(true);
      return;
    }
    goLanding();
  };

  return (
    <div className={`app app-${screen}`}>
      <SiteHeader onLogoClick={handleLogoClick} onOpenInfo={() => setInfoOpen(true)} />

      <div className="app-content">
        {screen === 'landing' && (
          <Landing lastResult={lastResult} onStart={startQuiz} onViewLast={viewLast} />
        )}
        {screen === 'quiz' && (
          <Quiz answers={answers} onChange={handleChange} onFinish={handleFinish} onExit={goLanding} />
        )}
        {screen === 'result' && result && (
          <Result result={result} answers={answers} reveal={reveal} onRestart={startQuiz} />
        )}
      </div>

      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />

      <Dialog
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="要离开测评吗？"
        footer={
          <div className="dialog-actions">
            <button type="button" className="btn btn-white btn-sm" onClick={goLanding}>
              返回首页
            </button>
            <button type="button" className="btn btn-yellow btn-sm" onClick={() => setLeaveOpen(false)}>
              继续答题
            </button>
          </div>
        }
      >
        <p className="leave-text">这轮答题进度会清空，确定回到首页吗？</p>
      </Dialog>
    </div>
  );
}
