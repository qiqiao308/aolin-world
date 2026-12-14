import { useCallback, useRef, useState } from 'react';
import { formatClock, formatPayload } from '../lib/format';
import type { SdkEvent } from '../types/creator';

const MAX_EVENTS = 40;

export interface SdkEventApi {
  events: SdkEvent[];
  emit: (name: string, payload?: unknown) => void;
  clear: () => void;
}

/** 宿主 SDK 事件模拟：只做一件事 —— 把事件名、参数、时间戳推进数组 */
export function useSdkEvents(): SdkEventApi {
  const [events, setEvents] = useState<SdkEvent[]>([]);
  const counter = useRef(0);

  const emit = useCallback((name: string, payload?: unknown) => {
    counter.current += 1;
    const event: SdkEvent = {
      id: `${Date.now()}-${counter.current}`,
      time: formatClock(),
      name,
      payload: formatPayload(payload),
    };
    setEvents((current) => [...current.slice(-(MAX_EVENTS - 1)), event]);
  }, []);

  const clear = useCallback(() => setEvents([]), []);

  return { events, emit, clear };
}
