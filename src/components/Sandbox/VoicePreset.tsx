import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon';
import type { EmitFn, VoiceConfig } from '../../types/creator';

type VoicePhase = 'idle' | 'recording' | 'processing' | 'streaming' | 'done';

const PROCESSING_DELAY = 800;
const TYPE_INTERVAL = 34;

interface VoicePresetProps {
  config: VoiceConfig;
  emit: EmitFn;
}

/**
 * 状态机：idle → recording → processing → streaming → done
 * 任何一次新的按下都会 abort 上一轮模拟请求，保证「后一次点击」不会被旧结果覆盖。
 */
export function VoicePreset({ config, emit }: VoicePresetProps) {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [typed, setTyped] = useState('');
  const [elapsed, setElapsed] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const timersRef = useRef<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  /** 同步标记「正在录音」：快速单击时 state 还没提交，不能靠 phase 判断 */
  const recordingRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const abortRun = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearTimers();
  };

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, []);

  const streamReply = (controller: AbortController) => {
    const text = config.voice;
    let index = 0;
    const push = () => {
      if (controller.signal.aborted) return;
      index += 1;
      setTyped(text.slice(0, index));
      if (index < text.length) {
        timersRef.current.push(window.setTimeout(push, TYPE_INTERVAL));
      } else {
        setPhase('done');
      }
    };
    push();
  };

  const begin = () => {
    if (recordingRef.current || phase === 'recording') return;
    abortRun();
    recordingRef.current = true;
    setTyped('');
    setElapsed(0);
    setPhase('recording');
    startedAtRef.current = performance.now();
    emit('startRecording', { preset: config.name });
    intervalRef.current = window.setInterval(() => {
      setElapsed(performance.now() - startedAtRef.current);
    }, 100);
  };

  const finish = () => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    const durationMs = Math.max(120, Math.round(performance.now() - startedAtRef.current));
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    emit('stopRecording', { durationMs, preset: config.name });
    setPhase('processing');

    const controller = new AbortController();
    abortRef.current = controller;
    timersRef.current.push(
      window.setTimeout(() => {
        if (controller.signal.aborted) return;
        emit('playVoice', { text: config.voice, preset: config.name });
        emit('setMood', config.mood);
        setPhase('streaming');
        streamReply(controller);
      }, PROCESSING_DELAY),
    );
  };

  const isBusy = phase === 'processing' || phase === 'streaming';

  const statusText = (() => {
    if (phase === 'recording') return `正在聆听 · ${(elapsed / 1000).toFixed(1)}s`;
    if (phase === 'processing') return 'AI 正在组织语言（再按下可打断）';
    if (phase === 'streaming') return '语音流式返回中';
    if (phase === 'done') return '已生成 · 再按住可重新录制';
    return '按住麦克风说话，松开生成 · 单击也可';
  })();

  return (
    <div className="voice">
      <p className="voice__status">
        {isBusy ? <strong>{statusText}</strong> : statusText}
      </p>

      <div className="voice__stage">
        {phase === 'recording' && (
          <>
            <span className="voice__ring" style={{ animation: 'ping 1.6s cubic-bezier(0,0,0.2,1) infinite' }} />
            <span
              className="voice__ring"
              style={{ animation: 'ping 1.6s cubic-bezier(0,0,0.2,1) infinite', animationDelay: '0.4s' }}
            />
          </>
        )}
        <button
          type="button"
          className={`voice__button${
            phase === 'recording' ? ' is-recording' : phase === 'processing' ? ' is-processing' : phase === 'streaming' ? ' is-streaming' : ''
          }`}
          onPointerDown={(event) => {
            event.preventDefault();
            begin();
          }}
          onPointerUp={finish}
          onPointerLeave={finish}
          onPointerCancel={finish}
          onKeyDown={(event) => {
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
              event.preventDefault();
              begin();
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault();
              finish();
            }
          }}
          aria-label="按住说话"
          aria-pressed={phase === 'recording'}
          title="按住说话，松开生成；单击也可模拟一次"
        >
          {phase === 'recording' ? (
            <span className="voice__wave" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Icon name="mic" size={26} strokeWidth={1.5} />
          )}
        </button>
      </div>

      <p className="voice__note">
        <span>0.8s 模拟延迟</span>
        <span className="voice__note-sep" aria-hidden />
        <span>流式逐字返回</span>
        <span className="voice__note-sep" aria-hidden />
        <span>连点即 Abort 旧请求</span>
      </p>

      <div className="voice__transcript" role="status" aria-live="polite">
        {typed ? (
          <>
            {typed}
            {phase === 'streaming' && <span className="voice__caret" aria-hidden />}
          </>
        ) : (
          <span className="voice__placeholder">
            {phase === 'processing' ? '憋一口气，马上就好…' : '试试说：「我今天有点累，想被安慰一下。」'}
          </span>
        )}
      </div>
    </div>
  );
}
