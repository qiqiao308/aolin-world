import { PRESET_LABEL } from '../../data/presets';
import { Icon } from '../ui/Icon';
import type { CreatorForm, FieldErrors, ParseOutcome, PresetKey } from '../../types/creator';

interface PlayConfigStepProps {
  form: CreatorForm;
  errors: FieldErrors;
  attempted: boolean;
  parse: ParseOutcome;
  wakeWordList: string[];
  onChange: <K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) => void;
  onApplyPreset: (key: PresetKey) => void;
  onNext: () => void;
}

const PRESET_ORDER: ReadonlyArray<{ key: PresetKey; color: string }> = [
  { key: 'wheel', color: '#0a84ff' },
  { key: 'voice', color: '#6c4ce0' },
];

export function PlayConfigStep({
  form,
  errors,
  attempted,
  parse,
  wakeWordList,
  onChange,
  onApplyPreset,
  onNext,
}: PlayConfigStepProps) {
  const wakeError = attempted ? errors.wakeWords : undefined;

  return (
    <div>
      <div className="field-row">
        <label className="field-label" htmlFor="field-wake">
          唤醒词<span className="field-label__req">*</span>
        </label>
        <div className="field-stack">
          <input
            id="field-wake"
            className={`field-input${wakeError ? ' is-error' : ''}`}
            value={form.wakeWords}
            onChange={(event) => onChange('wakeWords', event.target.value)}
            placeholder="今晚吃什么、晚饭吃啥"
            aria-invalid={Boolean(wakeError)}
            aria-describedby={wakeError ? 'field-wake-error' : undefined}
          />
          <div className="field-help">
            {wakeWordList.length > 0
              ? `已识别 ${wakeWordList.length} 个唤醒词：${wakeWordList.join(' / ')}`
              : '用「、」分隔多个说法，用户说出任意一个即可唤起能力'}
          </div>
          {wakeError && (
            <p className="field-error" id="field-wake-error" role="alert">
              <Icon name="alert" size={12} strokeWidth={1.8} />
              {wakeError}
            </p>
          )}
        </div>
      </div>

      <div className="field-row">
        <label className="field-label" htmlFor="field-json">
          玩法配置
          <br />
          <span style={{ fontSize: 10, color: '#a1a1a6' }}>JSON</span>
        </label>
        <div className="field-stack">
          <div className="json-toolbar">
            {PRESET_ORDER.map((preset) => (
              <button
                key={preset.key}
                type="button"
                className="template-btn"
                onClick={() => onApplyPreset(preset.key)}
              >
                <span className="template-btn__dot" style={{ backgroundColor: preset.color }} />
                {PRESET_LABEL[preset.key]}
              </button>
            ))}
            <span className="json-toolbar__label">一键填入预设模板</span>
          </div>

          <textarea
            id="field-json"
            className={`json-editor${!parse.ok ? ' is-error' : ''}`}
            value={form.playJson}
            onChange={(event) => onChange('playJson', event.target.value)}
            spellCheck={false}
            wrap="off"
            aria-invalid={!parse.ok}
            aria-describedby={!parse.ok ? 'field-json-error' : 'field-json-ok'}
          />

          {!parse.ok && (
            <div className="json-error" id="field-json-error" role="alert">
              <span className="json-error__pos">
                {parse.line ? `L${parse.line}:${parse.column ?? 1}` : 'JSON'}
              </span>
              <span>
                {parse.line ? `第 ${parse.line} 行第 ${parse.column ?? 1} 列：` : ''}
                {parse.message}
              </span>
            </div>
          )}

          {parse.ok && (
            <div className="json-ok" id="field-json-ok">
              <Icon name="check" size={12} strokeWidth={2.2} />
              JSON 校验通过
              <span className="json-ok__meta">
                {parse.config.type === 'wheel'
                  ? `wheel · ${parse.config.options.length} 个转盘选项`
                  : `voice · ${parse.config.reply.length} 字回复`}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="step-actions">
        <span className="step-actions__note">
          {parse.ok ? '配置改动会实时同步到右侧 375×812 手机框' : '修好语法错误后，手机框会自动恢复实时预览'}
        </span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onNext}>
          下一步：门禁校验
          <Icon name="arrow-right" size={13} />
        </button>
      </div>
    </div>
  );
}
