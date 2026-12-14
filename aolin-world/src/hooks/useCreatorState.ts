import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_FORM, WHEEL_TEMPLATE, createPresetForm, serializeConfig } from '../data/presets';
import { parsePlayConfig } from '../lib/parse';
import type {
  CreatorForm,
  PlayConfig,
  CreatorStep,
  FieldErrors,
  GateCheck,
  ParseOutcome,
  PresetKey,
  ValidationIssue,
  ZoneId,
} from '../types/creator';

const STORAGE_KEY = 'aolin.small-world.creator.v1';
const NAME_MAX = 24;
const TAGLINE_MAX = 60;

interface PersistedDraft {
  form: CreatorForm;
  savedAt: number | null;
}

interface Registration {
  form: CreatorForm;
  savedAt: number | null;
  /** 已保存（或初始载入）时的表单快照，用于判断「未保存改动」 */
  savedSnapshot: string;
  /** 最近一次解析成功的玩法配置：JSON 出错时手机框继续用它，绝不白屏 */
  lastValidConfig: PlayConfig;
}

function toSnapshot(form: CreatorForm): string {
  return JSON.stringify({
    name: form.name,
    tagline: form.tagline,
    zone: form.zone,
    themeColor: form.themeColor,
    icon: form.icon,
    wakeWords: form.wakeWords,
    playJson: form.playJson,
  });
}

function normalizeZone(value: unknown): ZoneId {
  return value === 'ability' || value === 'theater' || value === 'game' ? value : 'game';
}

function normalizeStep(value: unknown): CreatorStep {
  return value === 2 || value === 3 ? value : 1;
}

function readPersisted(): PersistedDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Partial<PersistedDraft>;
    if (typeof candidate.form !== 'object' || candidate.form === null) return null;
    const form = candidate.form as Partial<CreatorForm>;
    if (typeof form.name !== 'string' || typeof form.playJson !== 'string') return null;

    return {
      form: {
        ...DEFAULT_FORM,
        ...form,
        zone: normalizeZone(form.zone),
        step: normalizeStep(form.step),
      },
      savedAt: typeof candidate.savedAt === 'number' ? candidate.savedAt : null,
    };
  } catch {
    // 本地草稿损坏时静默回落默认模板，绝不让创作者看到白屏
    return null;
  }
}

function validate(form: CreatorForm): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  if (name.length === 0) {
    errors.name = '能力名称必填，让用户一眼知道它叫什么';
  } else if (name.length > NAME_MAX) {
    errors.name = `能力名称最多 ${NAME_MAX} 个字（当前 ${name.length}）`;
  }

  const tagline = form.tagline.trim();
  if (tagline.length === 0) {
    errors.tagline = '一句话简介必填，这是卡片上唯一的说明';
  } else if (tagline.length > TAGLINE_MAX) {
    errors.tagline = `简介最多 ${TAGLINE_MAX} 个字（当前 ${tagline.length}）`;
  }

  const words = form.wakeWords
    .split(/[、,，]/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0);
  if (words.length === 0) {
    errors.wakeWords = '至少配置 1 个唤醒词，否则用户叫不醒它';
  }

  return errors;
}

export interface CreatorApi {
  form: CreatorForm;
  parse: ParseOutcome;
  /** 给沙盒用的配置：解析成功用最新的，失败则沿用上一版有效配置 */
  previewConfig: PlayConfig;
  errors: FieldErrors;
  gates: GateCheck[];
  isDirty: boolean;
  savedAt: number | null;
  firstIssue: ValidationIssue | null;
  wakeWordList: string[];
  setField: <K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) => void;
  goStep: (step: CreatorStep) => void;
  applyPreset: (key: PresetKey) => void;
  reset: () => void;
  save: () => void;
}

export function useCreatorState(): CreatorApi {
  const [registration, setRegistration] = useState<Registration>(() => {
    const persisted = readPersisted();
    const form = persisted?.form ?? { ...DEFAULT_FORM };
    const initialParse = parsePlayConfig(form.playJson);
    return {
      form,
      savedAt: persisted?.savedAt ?? null,
      savedSnapshot: toSnapshot(form),
      lastValidConfig: initialParse.ok ? initialParse.config : WHEEL_TEMPLATE,
    };
  });

  const { form } = registration;

  const setField = useCallback(<K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) => {
    setRegistration((current) => {
      const nextForm = { ...current.form, [key]: value };
      if (key === 'playJson' && typeof value === 'string') {
        const parsed = parsePlayConfig(value);
        if (parsed.ok) {
          // 在「引发变化的事件」里记住有效配置，而不是靠 effect 再渲染一次
          return { ...current, form: nextForm, lastValidConfig: parsed.config };
        }
      }
      return { ...current, form: nextForm };
    });
  }, []);

  const goStep = useCallback((step: CreatorStep) => {
    setRegistration((current) => ({ ...current, form: { ...current.form, step } }));
  }, []);

  const applyPreset = useCallback((key: PresetKey) => {
    const form = createPresetForm(key);
    const parsed = parsePlayConfig(form.playJson);
    setRegistration((current) => ({
      ...current,
      form,
      lastValidConfig: parsed.ok ? parsed.config : current.lastValidConfig,
    }));
  }, []);

  const reset = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    const next = { ...DEFAULT_FORM };
    const parsed = parsePlayConfig(next.playJson);
    setRegistration({
      form: next,
      savedAt: null,
      savedSnapshot: toSnapshot(next),
      lastValidConfig: parsed.ok ? parsed.config : WHEEL_TEMPLATE,
    });
  }, []);

  const save = useCallback(() => {
    setRegistration((current) => ({
      ...current,
      savedAt: Date.now(),
      savedSnapshot: toSnapshot(current.form),
    }));
  }, []);

  const parse = useMemo<ParseOutcome>(() => parsePlayConfig(form.playJson), [form.playJson]);
  const previewConfig = parse.ok ? parse.config : registration.lastValidConfig;

  const errors = useMemo<FieldErrors>(() => {
    const base = validate(form);
    if (!parse.ok) {
      base.playJson = parse.line
        ? `第 ${parse.line} 行第 ${parse.column ?? 1} 列：${parse.message}`
        : parse.message;
    }
    return base;
  }, [form, parse]);

  const wakeWordList = useMemo(
    () =>
      form.wakeWords
        .split(/[、,，]/)
        .map((word) => word.trim())
        .filter((word) => word.length > 0),
    [form.wakeWords],
  );

  const gates = useMemo<GateCheck[]>(() => {
    const missing: string[] = [];
    if (form.name.trim().length === 0) missing.push('能力名称');
    if (form.tagline.trim().length === 0) missing.push('一句话简介');
    if (form.zone.length === 0) missing.push('所属分区');
    const basicOk = missing.length === 0;
    const basicPercent = Math.round(((3 - missing.length) / 3) * 100);

    return [
      {
        id: 'basic',
        label: '基础信息完整度',
        ok: basicOk,
        detail: basicOk ? '名称 / 简介 / 分区 100% 就绪' : `已完成 ${basicPercent}%，还缺：${missing.join('、')}`,
        step: 1,
        fieldId: form.name.trim().length === 0 ? 'field-name' : 'field-tagline',
      },
      {
        id: 'wake',
        label: '触发唤醒词已配置',
        ok: wakeWordList.length > 0,
        detail:
          wakeWordList.length > 0
            ? `已接入 ${wakeWordList.length} 个唤醒词：${wakeWordList.join(' / ')}`
            : '尚未配置唤醒词，能力无法被唤起',
        step: 2,
        fieldId: 'field-wake',
      },
      {
        id: 'json',
        label: 'JSON 配置语法校验通过',
        ok: parse.ok,
        detail: parse.ok
          ? `type = ${parse.config.type}，字段校验通过`
          : parse.line
            ? `第 ${parse.line} 行第 ${parse.column ?? 1} 列：${parse.message}`
            : parse.message,
        step: 2,
        fieldId: 'field-json',
      },
    ];
  }, [form.name, form.tagline, form.zone, wakeWordList, parse]);

  const firstIssue = useMemo<ValidationIssue | null>(() => {
    if (errors.name) return { step: 1, fieldId: 'field-name', message: errors.name };
    if (errors.tagline) return { step: 1, fieldId: 'field-tagline', message: errors.tagline };
    if (errors.wakeWords) return { step: 2, fieldId: 'field-wake', message: errors.wakeWords };
    if (!parse.ok) return { step: 2, fieldId: 'field-json', message: parse.message };
    return null;
  }, [errors, parse]);

  const isDirty = toSnapshot(form) !== registration.savedSnapshot;

  useEffect(() => {
    const payload: PersistedDraft = { form, savedAt: registration.savedAt };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // 隐私模式禁用 localStorage 时不影响创作与预览
    }
  }, [form, registration.savedAt]);

  return {
    form,
    parse,
    previewConfig,
    errors,
    gates,
    isDirty,
    savedAt: registration.savedAt,
    firstIssue,
    wakeWordList,
    setField,
    goStep,
    applyPreset,
    reset,
    save,
  };
}

/** 供工作台展示：把已发布配置序列化，便于后续接入真实开放平台 */
export function formToConfigJson(form: CreatorForm): string {
  const parsed = parsePlayConfig(form.playJson);
  return parsed.ok ? serializeConfig(parsed.config) : form.playJson;
}
