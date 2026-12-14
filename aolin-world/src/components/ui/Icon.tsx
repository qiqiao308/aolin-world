import type { CSSProperties } from 'react';

export type IconName =
  | 'chevron-down'
  | 'chevron-left'
  | 'check'
  | 'alert'
  | 'sun'
  | 'moon'
  | 'refresh'
  | 'mic'
  | 'wand'
  | 'arrow-right'
  | 'plus'
  | 'cloud-off';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
}

/** 线性图标统一 1.6px 描边，与 Apple 系「UI 后退、内容前置」的克制感一致 */
export function Icon({ name, size = 16, className, style, strokeWidth = 1.6 }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    style,
    'aria-hidden': true,
    focusable: false,
  };

  switch (name) {
    case 'chevron-down':
      return (
        <svg {...common}>
          <path d="M6 9.5 12 15.5 18 9.5" />
        </svg>
      );
    case 'chevron-left':
      return (
        <svg {...common}>
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M5 12.5 10 17.5 19 7" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...common}>
          <path d="M12 3.8h0L21 19.5H3L12 3.8Z" />
          <path d="M12 9v5" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...common}>
          <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4Z" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M20 12a8 8 0 1 1-2.4-5.7" />
          <path d="M20 4v4.2h-4.2" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="10.5" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
          <path d="M12 18v3" />
        </svg>
      );
    case 'wand':
      return (
        <svg {...common}>
          <path d="M4.5 19.5 14.8 9.2" />
          <path d="M17.4 4.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" />
          <path d="M8.4 4.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg {...common}>
          <path d="M4.5 12h15" />
          <path d="M13.5 6l6 6-6 6" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'cloud-off':
      return (
        <svg {...common}>
          <path d="M4 8.6A4.6 4.6 0 0 1 9.4 5c2 0 3.6 1.2 4.3 2.9" />
          <path d="M17.6 8.4A4.4 4.4 0 0 1 20 12.4c0 1.4-.6 2.6-1.6 3.4" />
          <path d="M4.6 12.6A4.4 4.4 0 0 0 8 19h8" />
          <path d="M3.5 3.5l17 17" />
        </svg>
      );
    default:
      return null;
  }
}

/** 品牌符号：半明半暗的数字生命之眼 —— 呼应「万物有灵」的双面性 */
export function BrandMark({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden focusable="false">
      <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2.8a9.2 9.2 0 0 1 0 18.4Z" fill="currentColor" />
    </svg>
  );
}
