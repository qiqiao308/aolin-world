import { Icon } from '../ui/Icon';
import { PRESET_LABEL } from '../../data/presets';
import { hexToRgba } from '../../lib/color';
import { SkeletonScreen } from './SkeletonScreen';
import { ErrorScreen } from './ErrorScreen';
import { VoicePreset } from './VoicePreset';
import { WheelPreset } from './WheelPreset';
import type { CreatorForm, EmitFn, PresetKey, PreviewMode, VoiceConfig, WheelConfig } from '../../types/creator';

interface CapabilityPreviewProps {
  mode: PreviewMode;
  form: CreatorForm;
  zoneLabel: string;
  wheelConfig: WheelConfig;
  voiceConfig: VoiceConfig;
  preset: PresetKey;
  emit: EmitFn;
  onPresetChange: (key: PresetKey) => void;
  onRetry: () => void;
}

export function CapabilityPreview({
  mode,
  form,
  zoneLabel,
  wheelConfig,
  voiceConfig,
  preset,
  emit,
  onPresetChange,
  onRetry,
}: CapabilityPreviewProps) {
  const firstWake = form.wakeWords.split(/[、,，]/).map((word) => word.trim()).filter(Boolean)[0];

  return (
    <>
      <div className="phone-appbar">
        <button
          type="button"
          className="phone-appbar__back"
          aria-label="返回小小世界"
          onClick={() => emit('navigateBack', { from: 'ability-detail' })}
        >
          <Icon name="chevron-left" size={16} strokeWidth={1.9} />
        </button>
        <span className="phone-appbar__title">小小世界 · {zoneLabel}</span>
        <span aria-hidden />
      </div>

      <div className="phone-body">
        {mode === 'skeleton' && <SkeletonScreen preset={preset} />}
        {mode === 'error' && (
          <ErrorScreen
            onRetry={() => {
              emit('requestRetry', { path: '/miniworld/ability' });
              onRetry();
            }}
          />
        )}

        {mode === 'normal' && (
          <>
            <div className="cap-card">
              <span
                className="cap-card__icon"
                style={{ backgroundColor: hexToRgba(form.themeColor, 0.13) }}
                aria-hidden
              >
                {form.icon}
              </span>
              <div>
                <p className="cap-card__name">{form.name || '未命名能力'}</p>
                <p className="cap-card__desc">{form.tagline || '用一句话介绍它，卡片会实时显示在这里'}</p>
                <div className="cap-card__meta">
                  <span className="cap-card__pill">{zoneLabel}</span>
                  {firstWake && <span>说「{firstWake}」唤起</span>}
                </div>
              </div>
            </div>

            <p className="preset-switch__label">内置预设 · 点开即玩</p>
            <div className="preset-switch" role="tablist" aria-label="预设能力">
              {(['wheel', 'voice'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={preset === key}
                  className={`preset-pill${preset === key ? ' is-active' : ''}`}
                  onClick={() => onPresetChange(key)}
                >
                  <span aria-hidden>{key === 'wheel' ? '🎲' : '🎙️'}</span>
                  {PRESET_LABEL[key]}
                </button>
              ))}
            </div>

            {preset === 'wheel' ? (
              <WheelPreset config={wheelConfig} emit={emit} />
            ) : (
              <VoicePreset config={voiceConfig} emit={emit} />
            )}
          </>
        )}
      </div>
    </>
  );
}
