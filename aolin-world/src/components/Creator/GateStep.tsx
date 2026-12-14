import { Icon } from '../ui/Icon';
import type { GateCheck } from '../../types/creator';

interface GateStepProps {
  gates: GateCheck[];
  onFix: (gate: GateCheck) => void;
}

export function GateStep({ gates, onFix }: GateStepProps) {
  const passed = gates.filter((gate) => gate.ok).length;
  const allOk = passed === gates.length;

  return (
    <div>
      <ul className="gate-list">
        {gates.map((gate) => (
          <li key={gate.id} className={`gate-item${gate.ok ? '' : ' is-fail'}`}>
            <span className="gate-item__icon">
              <Icon name={gate.ok ? 'check' : 'alert'} size={9} strokeWidth={2.6} />
            </span>
            <div>
              <div className="gate-item__label">
                {gate.label}
                {!gate.ok && (
                  <button type="button" className="gate-item__fix" onClick={() => onFix(gate)}>
                    去修复
                  </button>
                )}
              </div>
              <div className="gate-item__detail">{gate.detail}</div>
            </div>
          </li>
        ))}
      </ul>

      <div className={`gate-summary${allOk ? '' : ' is-fail'}`}>
        <Icon name={allOk ? 'check' : 'alert'} size={13} strokeWidth={2} />
        {allOk
          ? '门禁全部通过，可以保存并发布到小小世界'
          : `还有 ${gates.length - passed} 项未通过，点击「去修复」可精准定位`}
      </div>
    </div>
  );
}
