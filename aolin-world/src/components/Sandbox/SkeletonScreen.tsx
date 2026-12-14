import type { PresetKey } from '../../types/creator';

interface SkeletonScreenProps {
  preset: PresetKey;
}

/**
 * 弱网骨架屏：按真实能力页的结构占位（信息卡 → 预设页签 → 转盘/语音区），
 * 而不是几块无意义的灰条，加载完成时视觉不会「跳版」。
 */
export function SkeletonScreen({ preset }: SkeletonScreenProps) {
  return (
    <div className="skeleton" aria-label="弱网加载中" role="status">
      <div className="skeleton__card">
        <span className="skeleton__avatar" />
        <div className="skeleton__copy">
          <span className="skeleton__bone skeleton__bone--title" />
          <span className="skeleton__bone skeleton__bone--desc" />
          <span className="skeleton__bone skeleton__bone--tag" />
        </div>
      </div>

      <div className="skeleton__tabs">
        <span className="skeleton__bone skeleton__bone--label" />
        <div className="skeleton__pill-row">
          <span className="skeleton__bone skeleton__bone--pill" />
          <span className="skeleton__bone skeleton__bone--pill skeleton__bone--pill-wide" />
        </div>
      </div>

      {preset === 'wheel' ? (
        <div className="skeleton__stage">
          <div className="skeleton__wheel">
            <span className="skeleton__wheel-hub" />
          </div>
          <span className="skeleton__bone skeleton__bone--result" />
          <span className="skeleton__bone skeleton__bone--result-short" />
        </div>
      ) : (
        <div className="skeleton__stage">
          <span className="skeleton__mic" />
          <span className="skeleton__bone skeleton__bone--status" />
          <span className="skeleton__bone skeleton__bone--note" />
          <span className="skeleton__paragraph" />
        </div>
      )}

      <span className="sr-only">弱网骨架屏加载中，请稍候</span>
    </div>
  );
}
