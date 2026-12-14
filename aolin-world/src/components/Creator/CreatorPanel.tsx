import { useEffect, useRef, useState } from 'react';
import { ZONE_LABEL } from '../../data/presets';
import type { CreatorApi } from '../../hooks/useCreatorState';
import { BasicInfoStep } from './BasicInfoStep';
import { GateStep } from './GateStep';
import { PlayConfigStep } from './PlayConfigStep';
import { StepCard } from './StepCard';
import type { CreatorStep, GateCheck, PresetKey } from '../../types/creator';

interface CreatorPanelProps {
  creator: CreatorApi;
  attempted: boolean;
  onApplyPreset: (key: PresetKey) => void;
  onReset: () => void;
  onSave: () => void;
  onFixIssue: (step: CreatorStep, fieldId: string) => void;
}

export function CreatorPanel({ creator, attempted, onApplyPreset, onReset, onSave, onFixIssue }: CreatorPanelProps) {
  const { form, errors, gates, parse, wakeWordList } = creator;
  const [openMap, setOpenMap] = useState<Record<CreatorStep, boolean>>({ 1: true, 2: true, 3: true });
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const lastScrolledStep = useRef<CreatorStep>(form.step);

  useEffect(() => {
    // 只在步骤真正变化时滚动；StrictMode 下 effect 会重复执行，这里必须幂等
    if (lastScrolledStep.current === form.step) return;
    lastScrolledStep.current = form.step;
    const node = cardRefs.current[form.step];
    node?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [form.step]);

  const toggle = (step: CreatorStep) => {
    setOpenMap((current) => ({ ...current, [step]: !current[step] }));
  };

  const openStep = (step: CreatorStep) => {
    setOpenMap((current) => ({ ...current, [step]: true }));
  };

  const basicGates = gates.slice(0, 1);
  const configGates = gates.slice(1);
  const basicOk = basicGates.every((gate) => gate.ok);
  const configOk = configGates.every((gate) => gate.ok);
  const allOk = gates.every((gate) => gate.ok);

  const handleFixGate = (gate: GateCheck) => {
    openStep(gate.step);
    onFixIssue(gate.step, gate.fieldId);
  };

  return (
    <section className="creator-panel" aria-label="能力创建表单">
      <div className="creator-scroll">
        <div className="creator-inner">
          <p className="creator-eyebrow">「傻瓜式 3 步」创作者发布台</p>
          <h1 className="creator-title">创建你的小小世界能力</h1>
          <p className="creator-lede">
            零代码可玩化配置，打造属于你的数字生命交互卡片。左侧每一次改动，都会实时落到右侧 375 × 812 的手机沙盒里。
          </p>

          <div ref={(node) => { cardRefs.current[1] = node; }}>
            <StepCard
              index={1}
              title="基础信息"
              hint="名称 · 简介 · 分区 · 主题色"
              open={openMap[1]}
              done={basicOk}
              badge={{ ok: basicOk, label: basicOk ? '已完成' : '待补齐' }}
              onToggle={() => toggle(1)}
            >
              <BasicInfoStep
                form={form}
                errors={errors}
                attempted={attempted}
                onChange={creator.setField}
                onNext={() => creator.goStep(2)}
              />
            </StepCard>
          </div>

          <div ref={(node) => { cardRefs.current[2] = node; }}>
            <StepCard
              index={2}
              title="触发与玩法配置"
              hint="唤醒词 · 结构化 JSON"
              open={openMap[2]}
              done={configOk}
              badge={{ ok: configOk, label: parse.ok ? '配置就绪' : 'JSON 有误' }}
              onToggle={() => toggle(2)}
            >
              <PlayConfigStep
                form={form}
                errors={errors}
                attempted={attempted}
                parse={parse}
                wakeWordList={wakeWordList}
                onChange={creator.setField}
                onApplyPreset={onApplyPreset}
                onNext={() => creator.goStep(3)}
              />
            </StepCard>
          </div>

          <div ref={(node) => { cardRefs.current[3] = node; }}>
            <StepCard
              index={3}
              title="发布门禁校验"
              hint={`${gates.filter((gate) => gate.ok).length}/${gates.length} 项通过`}
              open={openMap[3]}
              done={allOk}
              badge={{ ok: allOk, label: allOk ? '可发布' : '有阻塞' }}
              onToggle={() => toggle(3)}
            >
              <GateStep gates={gates} onFix={handleFixGate} />
            </StepCard>
          </div>
        </div>
      </div>

      <footer className="creator-footer">
        <div className="creator-footer__inner">
          <span className="creator-footer__meta">
            <span className={`creator-footer__dot${creator.isDirty ? ' creator-footer__dot--dirty' : ''}`} aria-hidden />
            {creator.isDirty
              ? '有未保存改动'
              : creator.savedAt
                ? `草稿已保存 · ${ZONE_LABEL[form.zone]}`
                : `未发布草稿 · ${ZONE_LABEL[form.zone]}`}
          </span>
          <button type="button" className="btn btn--pearl btn--sm" onClick={onReset}>
            重置草稿
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={onSave}>
            保存并发布
          </button>
        </div>
      </footer>
    </section>
  );
}
