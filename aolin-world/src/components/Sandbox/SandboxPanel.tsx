import { ZONE_LABEL, VOICE_TEMPLATE, WHEEL_TEMPLATE } from '../../data/presets';
import { PHONE_SHELL_WIDTH, usePhoneScale } from '../../hooks/usePhoneScale';
import { Icon } from '../ui/Icon';
import { CapabilityPreview } from './CapabilityPreview';
import { PhoneFrame } from './PhoneFrame';
import { PreviewToolbar } from './PreviewToolbar';
import { SdkEventBar } from './SdkEventBar';
import type {
  CreatorForm,
  EmitFn,
  ParseOutcome,
  PlayConfig,
  PresetKey,
  PreviewMode,
  SdkEvent,
} from '../../types/creator';

interface SandboxPanelProps {
  form: CreatorForm;
  /** 最近一次解析成功的配置：JSON 出错时手机框仍可继续玩上一版 */
  config: PlayConfig | null;
  parse: ParseOutcome;
  mode: PreviewMode;
  isDark: boolean;
  preset: PresetKey;
  events: SdkEvent[];
  emit: EmitFn;
  onModeChange: (mode: PreviewMode) => void;
  onToggleTheme: () => void;
  onPresetChange: (key: PresetKey) => void;
  onRetry: () => void;
  onClearEvents: () => void;
}

export function SandboxPanel({
  form,
  config,
  parse,
  mode,
  isDark,
  preset,
  events,
  emit,
  onModeChange,
  onToggleTheme,
  onPresetChange,
  onRetry,
  onClearEvents,
}: SandboxPanelProps) {
  const scale = usePhoneScale();
  const shellWidth = Math.round(PHONE_SHELL_WIDTH * scale);
  const wheelConfig = config?.type === 'wheel' ? config : WHEEL_TEMPLATE;
  const voiceConfig = config?.type === 'voice' ? config : VOICE_TEMPLATE;

  return (
    <section className="sandbox-panel" aria-label="手机沙盒预览器">
      <div className="sandbox-stage">
        <div className="sandbox-toolbar-shell" style={{ width: shellWidth }}>
          <PreviewToolbar
            mode={mode}
            isDark={isDark}
            compact={scale < 0.82}
            onModeChange={onModeChange}
            onToggleTheme={onToggleTheme}
          />
        </div>

        {!parse.ok && (
          <div className="parse-banner" role="status" style={{ maxWidth: Math.max(shellWidth, 280) }}>
            <Icon name="alert" size={12} strokeWidth={1.8} />
            JSON 暂未通过校验，手机框继续沿用上一次有效配置；其余字段仍在实时联动。
          </div>
        )}

        <PhoneFrame isDark={isDark} scale={scale}>
          <CapabilityPreview
            mode={mode}
            form={form}
            zoneLabel={ZONE_LABEL[form.zone]}
            wheelConfig={wheelConfig}
            voiceConfig={voiceConfig}
            preset={preset}
            emit={emit}
            onPresetChange={onPresetChange}
            onRetry={onRetry}
          />
          <SdkEventBar events={events} isDark={isDark} onClear={onClearEvents} />
        </PhoneFrame>
      </div>

      <div className="sandbox-foot">
        <span>纯 CSS 设备框 · 无第三方设备库</span>
        <span className="sandbox-foot__sep" aria-hidden />
        <span>左侧编辑实时联动</span>
        <span className="sandbox-foot__sep" aria-hidden />
        <span>宿主 SDK 事件可清空重录</span>
      </div>
    </section>
  );
}
