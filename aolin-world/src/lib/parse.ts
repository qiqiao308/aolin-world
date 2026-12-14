import type { ParseOutcome, VoiceConfig, WheelConfig } from '../types/creator';

const WHEEL_MIN_OPTIONS = 2;
const WHEEL_MAX_OPTIONS = 8;
const MAX_OPTION_LENGTH = 6;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  key: string,
  label: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const raw = record[key];
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { ok: false, message: `${label} 字段缺失或为空，需要是字符串` };
  }
  return { ok: true, value: raw.trim() };
}

/**
 * 把 JSON.parse 的原生报错翻译成「第 X 行第 Y 列 + 中文说明」。
 * 浏览器通常已经带 (line X column Y)，Node/旧引擎只有 position N，两种都兜住。
 */
function describeSyntaxError(raw: string, error: unknown): ParseOutcome {
  const message = error instanceof Error ? error.message : String(error);
  const lineColumn = /line (\d+) column (\d+)/i.exec(message);
  if (lineColumn) {
    return {
      ok: false,
      line: Number(lineColumn[1]),
      column: Number(lineColumn[2]),
      message: translate(message),
    };
  }

  const position = /position (\d+)/i.exec(message);
  if (position) {
    const offset = Math.max(0, Math.min(Number(position[1]), raw.length));
    const before = raw.slice(0, offset);
    const line = before.split('\n').length;
    const column = offset - before.lastIndexOf('\n');
    return { ok: false, line, column, message: translate(message) };
  }

  return { ok: false, message: translate(message) };
}

function translate(message: string): string {
  if (/Unexpected token/i.test(message)) return '存在非法字符或多余的符号，请检查逗号与引号';
  if (/Unexpected end of JSON input/i.test(message)) return 'JSON 未闭合，可能缺少 } 或 ]';
  if (/Expected property name/i.test(message)) return '缺少属性名，键必须用双引号包裹';
  if (/Expected ',' or '}'/i.test(message)) return '缺少逗号或右花括号';
  if (/Expected ',' or ']'/i.test(message)) return '缺少逗号或右方括号';
  if (/Expected double-quoted property name/i.test(message)) return '属性名必须使用双引号';
  if (/Unterminated string/i.test(message)) return '字符串未闭合，缺少结束的双引号';
  return message;
}

function validateWheel(record: Record<string, unknown>): ParseOutcome {
  const name = readString(record, 'name', 'name');
  if (!name.ok) return name;

  const voice = readString(record, 'voice', 'voice');
  if (!voice.ok) return voice;

  const options = record.options;
  if (!Array.isArray(options)) {
    return { ok: false, message: 'options 必须是字符串数组，例如 ["火锅", "日料"]' };
  }
  if (options.length < WHEEL_MIN_OPTIONS || options.length > WHEEL_MAX_OPTIONS) {
    return { ok: false, message: `options 需要 ${WHEEL_MIN_OPTIONS}–${WHEEL_MAX_OPTIONS} 个选项` };
  }

  const labels: string[] = [];
  for (let index = 0; index < options.length; index += 1) {
    const item: unknown = options[index];
    if (typeof item !== 'string' || item.trim().length === 0) {
      return { ok: false, message: `options[${index}] 必须是非空字符串` };
    }
    if (item.trim().length > MAX_OPTION_LENGTH) {
      return { ok: false, message: `options[${index}] 过长，最多 ${MAX_OPTION_LENGTH} 个字` };
    }
    labels.push(item.trim());
  }

  const config: WheelConfig = {
    type: 'wheel',
    name: name.value,
    options: labels,
    voice: voice.value,
  };
  return { ok: true, config };
}

function validateVoice(record: Record<string, unknown>): ParseOutcome {
  const name = readString(record, 'name', 'name');
  if (!name.ok) return name;

  const reply = readString(record, 'reply', 'reply');
  if (!reply.ok) return reply;

  const voice = readString(record, 'voice', 'voice');
  if (!voice.ok) return voice;

  const mood = record.mood;
  if (mood !== undefined && typeof mood !== 'string') {
    return { ok: false, message: 'mood 需要是字符串，例如 "calm" / "happy"' };
  }

  const config: VoiceConfig = {
    type: 'voice',
    name: name.value,
    mood: typeof mood === 'string' && mood.trim() ? mood.trim() : 'calm',
    reply: reply.value,
    voice: voice.value,
  };
  return { ok: true, config };
}

/** 解析 + 校验 JSON 编辑器内容，任何异常都收敛为 ParseOutcome，绝不抛出 */
export function parsePlayConfig(raw: string): ParseOutcome {
  if (raw.trim().length === 0) {
    return { ok: false, message: '配置为空，请先填入一个可玩能力模板' };
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    return describeSyntaxError(raw, error);
  }

  if (!isRecord(data)) {
    return { ok: false, message: '配置根节点必须是对象 {}，不能是数组或字符串' };
  }

  if (data.type === 'wheel') return validateWheel(data);
  if (data.type === 'voice') return validateVoice(data);

  return {
    ok: false,
    message: 'type 字段必须是 "wheel"（转盘）或 "voice"（语音胶囊）',
  };
}

/** 语音文案里的 {result} 占位符替换，缺失占位符时追加在句尾 */
export function renderVoiceTemplate(template: string, result: string): string {
  if (template.includes('{result}')) return template.replace(/\{result\}/g, result);
  return `${template}${result}`;
}
