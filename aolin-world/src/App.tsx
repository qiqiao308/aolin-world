import { useCallback, useEffect, useState } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { CreatorPanel } from './components/Creator/CreatorPanel';
import { ConfirmDialog } from './components/Creator/ConfirmDialog';
import { SandboxPanel } from './components/Sandbox/SandboxPanel';
import { Toast } from './components/ui/Toast';
import { PRESET_LABEL, ZONE_LABEL } from './data/presets';
import { useCreatorState } from './hooks/useCreatorState';
import { useSdkEvents } from './hooks/useSdkEvents';
import type { CreatorStep, PresetKey, PreviewMode } from './types/creator';

type PendingConfirm = { kind: 'reset' } | { kind: 'preset'; key: PresetKey };

export default function App() {
  const creator = useCreatorState();
  const sdk = useSdkEvents();

  const [previewMode, setPreviewMode] = useState<PreviewMode>('normal');
  const [isDark, setIsDark] = useState(false);
  const [activePreset, setActivePreset] = useState<PresetKey>(creator.previewConfig.type);
  const [attempted, setAttempted] = useState(false);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const parse = creator.parse;

  const focusField = (fieldId: string) => {
    window.setTimeout(() => {
      const node = document.getElementById(fieldId);
      if (node instanceof HTMLElement) {
        node.focus({ preventScroll: true });
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 140);
  };

  const handlePublish = () => {
    if (creator.firstIssue) {
      setAttempted(true);
      creator.goStep(creator.firstIssue.step);
      focusField(creator.firstIssue.fieldId);
      notify(creator.firstIssue.message);
      return;
    }
    creator.save();
    setAttempted(false);
    notify(`已保存并发布到「小小世界 · ${ZONE_LABEL[creator.form.zone]}」`);
  };

  const handleFixIssue = (step: CreatorStep, fieldId: string) => {
    creator.goStep(step);
    focusField(fieldId);
  };

  const applyPresetNow = (key: PresetKey) => {
    creator.applyPreset(key);
    setActivePreset(key);
    setAttempted(false);
    notify(`已载入「${PRESET_LABEL[key]}」模板`);
  };

  const handleApplyPreset = (key: PresetKey) => {
    if (creator.isDirty) {
      setConfirm({ kind: 'preset', key });
      return;
    }
    applyPresetNow(key);
  };

  const resetNow = () => {
    creator.reset();
    setActivePreset('wheel');
    setAttempted(false);
    setPreviewMode('normal');
    notify('草稿已重置为初始模板');
  };

  const handleReset = () => {
    if (creator.isDirty) {
      setConfirm({ kind: 'reset' });
      return;
    }
    resetNow();
  };

  const confirmContent =
    confirm?.kind === 'reset'
      ? {
          eyebrow: '未保存改动',
          title: '重置整份草稿？',
          description: '名称、简介、唤醒词与 JSON 配置都会回到初始模板，已保存的草稿不会被自动恢复。',
          confirmLabel: '确认重置',
        }
      : confirm?.kind === 'preset'
        ? {
            eyebrow: '未保存改动',
            title: '套用模板会覆盖当前草稿',
            description: `「${PRESET_LABEL[confirm.key]}」将替换名称、简介、唤醒词与 JSON 配置，当前未保存的内容会丢失。`,
            confirmLabel: '丢弃并套用',
          }
        : null;

  const savedLabel = creator.isDirty ? '未保存改动' : creator.savedAt ? '草稿已保存' : '未发布草稿';

  return (
    <div className="app">
      <AppHeader
        step={creator.form.step}
        dirty={creator.isDirty}
        savedLabel={savedLabel}
        onStep={creator.goStep}
        onPublish={handlePublish}
      />

      <main className="workspace">
        <CreatorPanel
          creator={creator}
          attempted={attempted}
          onApplyPreset={handleApplyPreset}
          onReset={handleReset}
          onSave={handlePublish}
          onFixIssue={handleFixIssue}
        />

        <SandboxPanel
          form={creator.form}
          config={creator.previewConfig}
          parse={parse}
          mode={previewMode}
          isDark={isDark}
          preset={activePreset}
          events={sdk.events}
          emit={sdk.emit}
          onModeChange={setPreviewMode}
          onToggleTheme={() => setIsDark((value) => !value)}
          onPresetChange={setActivePreset}
          onRetry={() => {
            setPreviewMode('normal');
            notify('已重新拉取能力配置');
          }}
          onClearEvents={sdk.clear}
        />
      </main>

      <ConfirmDialog
        open={confirmContent !== null}
        eyebrow={confirmContent?.eyebrow}
        title={confirmContent?.title ?? ''}
        description={confirmContent?.description ?? ''}
        confirmLabel={confirmContent?.confirmLabel ?? '确认'}
        cancelLabel="继续编辑"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.kind === 'reset') resetNow();
          if (confirm?.kind === 'preset') applyPresetNow(confirm.key);
          setConfirm(null);
        }}
      />

      <Toast message={toast} />
    </div>
  );
}
