/** 宿主 SDK 事件参数的轻量格式化：{ result: '火锅' } —— 贴近真机日志的可读写法 */
export function formatPayload(value: unknown): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return `'${value}'`;
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => formatPayload(item)).join(', ')}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return `{ ${entries.map(([key, item]) => `${key}: ${formatPayload(item)}`).join(', ')} }`;
  }
  return String(value);
}

export function formatClock(date: Date = new Date()): string {
  const pad = (input: number): string => input.toString().padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** 把长文本裁成可用于事件条的一行 */
export function truncate(input: string, max: number): string {
  if (input.length <= max) return input;
  return `${input.slice(0, max)}…`;
}
