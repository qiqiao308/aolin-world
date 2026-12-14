import { useEffect, useRef, useState } from 'react';
import { WHEEL_PALETTE } from '../../data/presets';
import { renderVoiceTemplate } from '../../lib/parse';
import type { EmitFn, WheelConfig } from '../../types/creator';

const SIZE = 252;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 1;
const LABEL_RADIUS = RADIUS * 0.63;
const SPIN_MS = 3400;
const EXTRA_SPINS = 4;

type WheelPhase = 'idle' | 'spinning' | 'result';

function pointAt(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.sin(rad),
    y: CENTER - radius * Math.cos(rad),
  };
}

function slicePath(index: number, count: number): string {
  const span = 360 / count;
  const start = pointAt(RADIUS, index * span);
  const end = pointAt(RADIUS, (index + 1) * span);
  const largeArc = span > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

interface WheelPresetProps {
  config: WheelConfig;
  emit: EmitFn;
}

export function WheelPreset({ config, emit }: WheelPresetProps) {
  // 让首个扇区一开始就正对顶部指针，而不是切在指针上
  const initialRotation = -360 / (2 * Math.max(config.options.length, 2));
  const [phase, setPhase] = useState<WheelPhase>('idle');
  const [rotation, setRotation] = useState(initialRotation);
  const [result, setResult] = useState<string | null>(null);
  const rotationRef = useRef(initialRotation);
  const winnerRef = useRef(0);
  const settledRef = useRef(true);
  const fallbackRef = useRef<number | null>(null);

  const clearFallback = () => {
    if (fallbackRef.current !== null) {
      window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
  };

  useEffect(() => clearFallback, []);

  const settle = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    clearFallback();
    const label = config.options[winnerRef.current] ?? config.options[0] ?? '再转一次';
    setPhase('result');
    setResult(label);
    emit('spinWheel', { result: label, preset: config.name });
    emit('playVoice', { text: renderVoiceTemplate(config.voice, label) });
    emit('setMood', 'happy');
  };

  const spin = () => {
    if (phase === 'spinning') return;
    const count = config.options.length;
    if (count < 2) return;

    const span = 360 / count;
    const winner = Math.floor(Math.random() * count);
    // 扇区 i 的中心角 = i*span + span/2（自 12 点顺时针），旋转 -中心角 即落在顶部指针
    const targetMod = (360 - (winner * span + span / 2)) % 360;
    const forward = rotationRef.current + 360 * EXTRA_SPINS;
    const delta = (targetMod - (forward % 360) + 360) % 360;
    const next = forward + delta;

    winnerRef.current = winner;
    settledRef.current = false;
    setResult(null);
    setPhase('spinning');
    setRotation(next);
    rotationRef.current = next;
    emit('spinStart', { preset: config.name, options: count });

    clearFallback();
    fallbackRef.current = window.setTimeout(() => {
      fallbackRef.current = null;
      settle();
    }, SPIN_MS + 260);
  };

  const onTransitionEnd = () => {
    if (phase !== 'spinning') return;
    settle();
  };

  const resultPrefix = /吃|餐|饭/.test(config.name) ? '今晚吃' : '';
  const labelPoint = pointAt(LABEL_RADIUS, 0);

  return (
    <div className="wheel-preset">
      <div className="wheel">
        <span className="wheel__pointer" aria-hidden />
        <svg
          className="wheel__svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={onTransitionEnd}
          role="img"
          aria-label={`转盘：${config.options.join('、')}`}
        >
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="#f2f2f4" />
          {config.options.map((option, index) => {
            const span = 360 / config.options.length;
            const centerAngle = index * span + span / 2;
            const color = WHEEL_PALETTE[index % WHEEL_PALETTE.length];
            return (
              <g key={`${option}-${index}`}>
                <path
                  d={slicePath(index, config.options.length)}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
                <text
                  className="wheel__label"
                  x={labelPoint.x}
                  y={labelPoint.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${centerAngle} ${CENTER} ${CENTER})`}
                >
                  {option}
                </text>
              </g>
            );
          })}
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
        </svg>

        <button type="button" className="wheel__center" onClick={spin} disabled={phase === 'spinning'}>
          {phase === 'spinning' ? '转动中' : phase === 'result' ? '再转一次' : '开始'}
        </button>
      </div>

      {result && (
        <div className="wheel-result">
          <p className="wheel-result__title">
            <span aria-hidden>🎉</span>
            {resultPrefix}
            {result}！
          </p>
          <p className="wheel-result__voice">
            <span aria-hidden>🎙️</span>
            {renderVoiceTemplate(config.voice, result)}
          </p>
        </div>
      )}
      {!result && (
        <p className="wheel-result__voice" style={{ justifyContent: 'center', marginTop: 10 }}>
          转一下，让数字生命替你决定 · {config.options.length} 个选项
        </p>
      )}
    </div>
  );
}
