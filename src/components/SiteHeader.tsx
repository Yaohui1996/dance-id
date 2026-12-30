import { useSyncExternalStore } from 'react';
import { isSoundOn, subscribeSound, toggleSound } from '../lib/sound';
import { LogoMark } from './Doodles';

interface SiteHeaderProps {
  onLogoClick: () => void;
  onOpenInfo: () => void;
}

export default function SiteHeader({ onLogoClick, onOpenInfo }: SiteHeaderProps) {
  const soundOn = useSyncExternalStore(subscribeSound, isSoundOn, isSoundOn);

  return (
    <header className="site-header container">
      <button type="button" className="logo" onClick={onLogoClick} aria-label="DANCE ID 首页">
        <LogoMark className="logo-svg" />
        <span className="logo-text">DANCE ID</span>
      </button>

      <div className="header-controls">
        <button
          type="button"
          className={`sound-btn${soundOn ? ' is-on' : ''}`}
          onClick={() => toggleSound()}
          aria-pressed={soundOn}
          aria-label={soundOn ? '关闭背景音乐' : '播放背景音乐'}
          title={soundOn ? '关闭背景音乐' : '播放背景音乐'}
        >
          <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path className="sb-bar" d="M3 11v4" />
            <path className="sb-bar" d="M8 7.5v11" />
            <path className="sb-bar" d="M13 4v18" />
            <path className="sb-bar" d="M18 8v10" />
            <path className="sb-bar" d="M23 11v4" />
            <path className="sb-slash" d="M4.5 22 21.5 4" />
          </svg>
        </button>
        <button type="button" className="info-btn" onClick={onOpenInfo}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9.6" />
            <path d="M9.2 9.1a2.9 2.9 0 1 1 4.6 2.4c-.9.6-1.8 1.1-1.8 2.2" />
            <path d="M12 16.9h.01" />
          </svg>
          测评说明
        </button>
      </div>
    </header>
  );
}
