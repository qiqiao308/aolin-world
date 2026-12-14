import { Icon } from '../ui/Icon';
import type { PreviewMode } from '../../types/creator';

const MODES: ReadonlyArray<{ mode: PreviewMode; label: string; en: string }> = [
  { mode: 'normal', label: '正常', en: 'Normal' },
  { mode: 'skeleton', label: '骨架屏', en: 'Skeleton' },
  { mode: 'error', label: '报错态', en: 'Error' },
];

interface PreviewToolbarProps {
  mode: PreviewMode;
  isDark: boolean;
  /** 手机被缩放得较小时隐藏设备标注，把空间让给四态切换 */
  compact: boolean;
  onModeChange: (mode: PreviewMode) => void;
  onToggleTheme: () => void;
}

export function PreviewToolbar({
  mode,
  isDark,
  compact,
  onModeChange,
  onToggleTheme,
}: PreviewToolbarProps) {
  return (
    <div className={`sandbox-toolbar${compact ? ' is-compact' : ''}`}>
      {!compact && (
        <span className="sandbox-toolbar__label">调试切换条</span>
      )}

      <div className="segmented" role="tablist" aria-label="预览态切换">
        {MODES.map((item) => (
          <button
            key={item.mode}
            type="button"
            role="tab"
            aria-selected={mode === item.mode}
            className={`segmented__item${mode === item.mode ? ' is-active' : ''}`}
            onClick={() => onModeChange(item.mode)}
          >
            {item.label}
            <span className="segmented__en">{item.en}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={`theme-toggle${isDark ? ' is-dark' : ''}`}
        onClick={onToggleTheme}
        aria-pressed={isDark}
        aria-label={isDark ? '切换到浅色氛围' : '切换到暗黑氛围'}
        title={isDark ? '浅色氛围' : '暗黑氛围'}
      >
        <Icon name={isDark ? 'sun' : 'moon'} size={15} strokeWidth={1.6} />
      </button>
    </div>
  );
}
