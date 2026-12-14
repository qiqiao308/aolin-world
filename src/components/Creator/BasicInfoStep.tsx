import { ICONS, THEME_SWATCHES, ZONES } from '../../data/presets';
import { Icon } from '../ui/Icon';
import type { CreatorForm, FieldErrors } from '../../types/creator';

interface BasicInfoStepProps {
  form: CreatorForm;
  errors: FieldErrors;
  attempted: boolean;
  onChange: <K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) => void;
  onNext: () => void;
}

const NAME_MAX = 24;
const TAGLINE_MAX = 60;

export function BasicInfoStep({ form, errors, attempted, onChange, onNext }: BasicInfoStepProps) {
  const nameError = attempted ? errors.name : undefined;
  const taglineError = attempted ? errors.tagline : undefined;
  const selectedZone = ZONES.find((zone) => zone.id === form.zone) ?? ZONES[0];

  return (
    <div>
      <div className="field-row">
        <label className="field-label" htmlFor="field-name">
          能力名称<span className="field-label__req">*</span>
        </label>
        <div className="field-stack">
          <input
            id="field-name"
            className={`field-input${nameError ? ' is-error' : ''}`}
            value={form.name}
            onChange={(event) => onChange('name', event.target.value)}
            placeholder="例如：今晚吃什么转盘"
            maxLength={NAME_MAX + 10}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? 'field-name-error' : undefined}
          />
          <div className="field-help">
            {form.name.length}/{NAME_MAX} 字 · 「小」字辈命名更贴近小小世界调性
          </div>
          {nameError && (
            <p className="field-error" id="field-name-error" role="alert">
              <Icon name="alert" size={12} strokeWidth={1.8} />
              {nameError}
            </p>
          )}
        </div>
      </div>

      <div className="field-row">
        <label className="field-label" htmlFor="field-tagline">
          一句话简介<span className="field-label__req">*</span>
        </label>
        <div className="field-stack">
          <input
            id="field-tagline"
            className={`field-input${taglineError ? ' is-error' : ''}`}
            value={form.tagline}
            onChange={(event) => onChange('tagline', event.target.value)}
            placeholder="用一句话说清它能陪用户做什么"
            maxLength={TAGLINE_MAX + 10}
            aria-invalid={Boolean(taglineError)}
            aria-describedby={taglineError ? 'field-tagline-error' : undefined}
          />
          <div className="field-help">
            {form.tagline.length}/{TAGLINE_MAX} 字 · 展示在小小世界入口卡片上
          </div>
          {taglineError && (
            <p className="field-error" id="field-tagline-error" role="alert">
              <Icon name="alert" size={12} strokeWidth={1.8} />
              {taglineError}
            </p>
          )}
        </div>
      </div>

      <div className="field-row">
        <span className="field-label">
          所属分区<span className="field-label__req">*</span>
        </span>
        <div className="field-stack">
          <div className="chip-row" role="radiogroup" aria-label="所属分区">
            {ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                role="radio"
                aria-checked={zone.id === form.zone}
                className={`chip${zone.id === form.zone ? ' is-selected' : ''}`}
                onClick={() => onChange('zone', zone.id)}
              >
                {zone.label}
              </button>
            ))}
          </div>
          <div className="field-help">{selectedZone.hint}</div>
        </div>
      </div>

      <div className="field-row">
        <span className="field-label">图标 / 主题色</span>
        <div className="field-stack">
          <div className="swatch-row">
            {THEME_SWATCHES.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                className={`swatch${swatch.value === form.themeColor ? ' is-selected' : ''}`}
                style={{ backgroundColor: swatch.value }}
                onClick={() => onChange('themeColor', swatch.value)}
                aria-label={`主题色 ${swatch.label}`}
                aria-pressed={swatch.value === form.themeColor}
                title={swatch.label}
              />
            ))}
            <span className="swatch-legend">{form.themeColor.toUpperCase()}</span>
            <span className="swatch-divider" aria-hidden />
            {ICONS.map((icon) => (
              <button
                key={icon.glyph}
                type="button"
                className={`icon-chip${icon.glyph === form.icon ? ' is-selected' : ''}`}
                onClick={() => onChange('icon', icon.glyph)}
                aria-label={`图标 ${icon.label}`}
                aria-pressed={icon.glyph === form.icon}
                title={icon.label}
              >
                {icon.glyph}
              </button>
            ))}
          </div>
          <div className="field-help">主题色会同步到入口卡片、转盘扇区与结果高亮</div>
        </div>
      </div>

      <div className="step-actions">
        <span className="step-actions__note">第 1 / 3 步 · 信息随时可回来改</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onNext}>
          下一步：配置玩法
          <Icon name="arrow-right" size={13} />
        </button>
      </div>
    </div>
  );
}
