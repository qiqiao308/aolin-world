/**
 * 小小世界创作者发布台 —— 领域类型定义
 *
 * 设计原则：
 * 1. 单一 CreatorForm 对象承载三步向导的全部状态，切换步骤不丢数据；
 * 2. JSON 配置用可辨识联合（discriminated union）描述，解析后才有类型安全；
 * 3. 全部使用 type / union，禁止 any，禁止 enum（erasableSyntaxOnly）。
 */

export type CreatorStep = 1 | 2 | 3;

export type ZoneId = 'ability' | 'game' | 'theater';

export type PreviewMode = 'normal' | 'skeleton' | 'error';

export type PresetKey = 'wheel' | 'voice';

export interface ZoneOption {
  id: ZoneId;
  label: string;
  hint: string;
}

export interface ThemeSwatch {
  id: string;
  label: string;
  value: string;
}

export interface IconOption {
  glyph: string;
  label: string;
}

/** 转盘类能力配置（用户可在 JSON 编辑器中直接改） */
export interface WheelConfig {
  type: 'wheel';
  name: string;
  options: string[];
  voice: string;
}

/** 语音胶囊类能力配置 */
export interface VoiceConfig {
  type: 'voice';
  name: string;
  mood: string;
  reply: string;
  voice: string;
}

export type PlayConfig = WheelConfig | VoiceConfig;

/** 左侧三步向导的全部状态 */
export interface CreatorForm {
  name: string;
  tagline: string;
  zone: ZoneId;
  themeColor: string;
  icon: string;
  wakeWords: string;
  playJson: string;
  step: CreatorStep;
}

/** 宿主 SDK 事件条的一条记录 */
export interface SdkEvent {
  id: string;
  time: string;
  name: string;
  payload: string;
}

/** 宿主 SDK 上报函数签名 */
export type EmitFn = (name: string, payload?: unknown) => void;

export type ParseOutcome =
  | { ok: true; config: PlayConfig }
  | { ok: false; message: string; line?: number; column?: number };

export interface GateCheck {
  id: string;
  label: string;
  ok: boolean;
  detail: string;
  step: CreatorStep;
  fieldId: string;
}

export interface FieldErrors {
  name?: string;
  tagline?: string;
  wakeWords?: string;
  playJson?: string;
}

export interface ValidationIssue {
  step: CreatorStep;
  fieldId: string;
  message: string;
}
