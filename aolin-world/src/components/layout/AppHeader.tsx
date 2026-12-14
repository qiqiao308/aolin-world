import type { CreatorStep } from '../../types/creator';

const STEPS: ReadonlyArray<{ step: CreatorStep; label: string }> = [
  { step: 1, label: '基础信息' },
  { step: 2, label: '触发与配置' },
  { step: 3, label: '门禁与发布' },
];

interface AppHeaderProps {
  step: CreatorStep;
  dirty: boolean;
  savedLabel: string;
  onStep: (step: CreatorStep) => void;
  onPublish: () => void;
}

export function AppHeader({ step, dirty, savedLabel, onStep, onPublish }: AppHeaderProps) {
  return (
    <>
      <header className="global-nav">
        <div className="global-nav__inner">
          <span className="nav-title">小小世界 创作者发布台</span>
          <nav className="nav-crumbs" aria-label="面包屑">
            <span>创作者中心</span>
            <span className="nav-crumbs__sep">/</span>
            <span>小小世界</span>
            <span className="nav-crumbs__sep">/</span>
            <span>能力创建器</span>
          </nav>
          <span className="nav-meta">
            <span className={`nav-meta__dot${dirty ? ' nav-meta__dot--dirty' : ''}`} aria-hidden />
            预览设备：iPhone 13 Pro（375 × 812）· {savedLabel}
          </span>
        </div>
      </header>

      <div className="sub-nav">
        <h1 className="sub-nav__title">新建数字生命能力</h1>

        <nav className="step-rail" aria-label="创建步骤">
          {STEPS.map((item, index) => {
            const done = item.step < step;
            const active = item.step === step;
            return (
              <span key={item.step} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {index > 0 && <span className="step-rail__line" aria-hidden />}
                <button
                  type="button"
                  className={`step-rail__link${active ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                  onClick={() => onStep(item.step)}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className="step-rail__num">{done ? '✓' : `0${item.step}`}</span>
                  {item.label}
                </button>
              </span>
            );
          })}
        </nav>

        <button type="button" className="btn btn--primary btn--sm" onClick={onPublish}>
          发布到小小世界
        </button>
      </div>
    </>
  );
}
