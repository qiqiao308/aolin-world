import type { ReactNode } from 'react';
import { PHONE_SHELL_HEIGHT } from '../../hooks/usePhoneScale';

const SCREEN_W = 375;
const SCREEN_H = 812;

function StatusBar({ isDark }: { isDark: boolean }) {
  const tint = isDark ? '#ffffff' : '#1d1d1f';
  return (
    <div className="status-bar">
      <span className="status-bar__time">9:41</span>
      <span className="status-bar__icons">
        <svg width="17" height="11" viewBox="0 0 17 11" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" fill={tint} />
          <rect x="4.6" y="5" width="3" height="6" rx="1" fill={tint} />
          <rect x="9.2" y="2.6" width="3" height="8.4" rx="1" fill={tint} />
          <rect x="13.8" y="0" width="3" height="11" rx="1" fill={tint} />
        </svg>
        <svg width="15" height="11" viewBox="0 0 15 11" aria-hidden>
          <path d="M7.5 9.6a1.05 1.05 0 1 0 0-2.1 1.05 1.05 0 0 0 0 2.1Z" fill={tint} />
          <path
            d="M3.4 5.6a6 6 0 0 1 8.2 0M1 3.2a9.4 9.4 0 0 1 13 0"
            stroke={tint}
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <svg width="24" height="11" viewBox="0 0 24 11" aria-hidden>
          <rect x="0.5" y="0.5" width="19" height="10" rx="3" stroke={tint} strokeOpacity="0.4" fill="none" />
          <rect x="2" y="2" width="14.5" height="7" rx="1.8" fill={tint} />
          <path d="M21 4v3a2.2 2.2 0 0 0 0-3Z" fill={tint} fillOpacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

interface PhoneFrameProps {
  isDark: boolean;
  scale: number;
  children: ReactNode;
}

/**
 * 纯 CSS 手机框：屏幕严格 375 × 812，不引入任何设备模拟库。
 * 外层 scale 只做「一屏放得下」的视觉缩放，DOM 尺寸仍是 375×812。
 */
export function PhoneFrame({ isDark, scale, children }: PhoneFrameProps) {
  return (
    <div className="phone-slot" style={{ height: Math.round(PHONE_SHELL_HEIGHT * scale) }}>
      <div
        className="phone"
        style={{ transform: `scale(${scale})` }}
        aria-label={`手机沙盒预览，屏幕 ${SCREEN_W} × ${SCREEN_H}`}
      >
        <div className="phone__screen" data-theme={isDark ? 'dark' : 'light'}>
          <div className="dynamic-island" aria-hidden />
          <StatusBar isDark={isDark} />
          {children}
        </div>
      </div>
    </div>
  );
}
