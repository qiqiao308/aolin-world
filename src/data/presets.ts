import type {
  CreatorForm,
  IconOption,
  PlayConfig,
  PresetKey,
  ThemeSwatch,
  VoiceConfig,
  WheelConfig,
  ZoneOption,
} from '../types/creator';

export const ZONES: readonly ZoneOption[] = [
  { id: 'ability', label: '能力馆', hint: '工具型能力，随叫随到' },
  { id: 'game', label: '游戏屋', hint: '可玩小游戏，越玩越熟' },
  { id: 'theater', label: '小剧场', hint: '角色化语音，讲个故事' },
] as const;

export const ZONE_LABEL: Record<ZoneOption['id'], string> = {
  ability: '能力馆',
  game: '游戏屋',
  theater: '小剧场',
};

/** 主题色取自 DESIGN.md 的 Action Blue 家族 + 系统色板，保证单一强调色的克制感 */
export const THEME_SWATCHES: readonly ThemeSwatch[] = [
  { id: 'blue', label: 'Action Blue', value: '#0066cc' },
  { id: 'amber', label: 'Amber', value: '#ff9500' },
  { id: 'rose', label: 'Rose', value: '#ff375f' },
  { id: 'green', label: 'Green', value: '#30b84d' },
  { id: 'violet', label: 'Violet', value: '#6c4ce0' },
] as const;

export const ICONS: readonly IconOption[] = [
  { glyph: '🎲', label: '骰子' },
  { glyph: '🎙️', label: '麦克风' },
  { glyph: '🍜', label: '面条' },
  { glyph: '🧩', label: '拼图' },
  { glyph: '🌙', label: '月亮' },
  { glyph: '✨', label: '星芒' },
] as const;

/** 转盘扇区配色：Apple 系统色板，仅用于「内容/游戏」层，不参与 UI chrome */
export const WHEEL_PALETTE: readonly string[] = [
  '#0a84ff',
  '#ff9f0a',
  '#ff375f',
  '#30d158',
  '#bf5af2',
  '#64d2ff',
  '#ffd60a',
  '#5e5ce6',
] as const;

export const WHEEL_TEMPLATE: WheelConfig = {
  type: 'wheel',
  name: '今晚吃什么转盘',
  options: ['火锅', '日料', '烧烤', '麻辣烫', '汉堡', '炒饭'],
  voice: '今晚吃{result}，听我的准没错！',
};

export const VOICE_TEMPLATE: VoiceConfig = {
  type: 'voice',
  name: 'AI 情绪语音胶囊',
  mood: 'calm',
  reply: '我在呢，慢慢说，我听着。今天想聊点什么？',
  voice: '我在呢，慢慢说，我听着。今天想聊点什么？',
};

export const PRESET_LABEL: Record<PresetKey, string> = {
  wheel: '今晚吃什么转盘',
  voice: 'AI 情绪语音胶囊',
};

/** 把结构化配置序列化回 JSON 编辑器文本（2 空格缩进，便于人工校对） */
export function serializeConfig(config: PlayConfig): string {
  return JSON.stringify(config, null, 2);
}

const PRESET_FORMS: Record<PresetKey, CreatorForm> = {
  wheel: {
    name: '今晚吃什么转盘',
    tagline: '纠结晚饭吃什么？转一下，数字生命帮你决定！',
    zone: 'game',
    themeColor: '#0066cc',
    icon: '🎲',
    wakeWords: '今晚吃什么、晚饭吃啥',
    playJson: serializeConfig(WHEEL_TEMPLATE),
    step: 1,
  },
  voice: {
    name: 'AI 情绪语音胶囊',
    tagline: '把心事说给数字生命听，它回你一段会呼吸的语音。',
    zone: 'ability',
    themeColor: '#6c4ce0',
    icon: '🎙️',
    wakeWords: '我有点难过、陪我聊聊',
    playJson: serializeConfig(VOICE_TEMPLATE),
    step: 1,
  },
};

export function createPresetForm(key: PresetKey): CreatorForm {
  return { ...PRESET_FORMS[key] };
}

export const DEFAULT_FORM: CreatorForm = { ...PRESET_FORMS.wheel };

export function zoneOf(id: ZoneOption['id'], zones: readonly ZoneOption[] = ZONES): ZoneOption {
  return zones.find((zone) => zone.id === id) ?? zones[0];
}
