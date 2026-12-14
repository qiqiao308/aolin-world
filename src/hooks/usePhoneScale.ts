import { useEffect, useState } from 'react';

export const PHONE_SHELL_WIDTH = 395;
export const PHONE_SHELL_HEIGHT = 830;
const RESERVED_CHROME = 210;
const MIN_SCALE = 0.6;

/**
 * 手机框只做视觉缩放：DOM 尺寸始终是 375 × 812 的屏幕 + 9px 边框。
 * 这里根据视口高度算出「整机可见」的缩放比，避免在小屏笔记本上被裁掉。
 */
export function usePhoneScale(): number {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const compute = () => {
      const available = window.innerHeight - RESERVED_CHROME;
      const next = Math.min(1, Math.max(MIN_SCALE, available / PHONE_SHELL_HEIGHT));
      setScale(Number(next.toFixed(3)));
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  return scale;
}
