import { useEffect, useRef } from 'react';
import { Icon } from '../ui/Icon';
import type { SdkEvent } from '../../types/creator';

interface SdkEventBarProps {
  events: SdkEvent[];
  isDark: boolean;
  onClear: () => void;
}

export function SdkEventBar({ events, isDark, onClear }: SdkEventBarProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [events.length]);

  return (
    <section className="sdk-bar" data-theme={isDark ? 'dark' : 'light'} aria-label="宿主 SDK 事件监听条">
      <div className="sdk-bar__head">
        <Icon name="cloud-off" size={10} strokeWidth={1.8} style={{ opacity: 0.5 }} />
        <span className="sdk-bar__title">宿主 SDK 事件监听条（Host SDK Events）</span>
        <span className="sdk-bar__count">{String(events.length).padStart(2, '0')}</span>
        <button type="button" className="sdk-bar__clear" onClick={onClear} disabled={events.length === 0}>
          清空
        </button>
      </div>

      <div className="sdk-bar__list" ref={listRef} role="log" aria-live="polite">
        {events.length === 0 ? (
          <p className="sdk-bar__empty">点击手机里的「开始」或「按住说话」，事件会实时落到这里</p>
        ) : (
          events.map((event) => (
            <div className="sdk-row" key={event.id}>
              <span className="sdk-row__time">[{event.time}]</span>
              <span className="sdk-row__body">
                <span className="sdk-row__name">{`emit('${event.name}'`}</span>
                {event.payload && <span className="sdk-row__payload">{`, ${event.payload}`}</span>}
                <span className="sdk-row__name">)</span>
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
