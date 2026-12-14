import type { ReactNode } from 'react';
import { Icon } from '../ui/Icon';

interface StepCardProps {
  index: number;
  title: string;
  hint?: string;
  open: boolean;
  done?: boolean;
  badge?: { ok: boolean; label: string };
  onToggle: () => void;
  children: ReactNode;
}

export function StepCard({ index, title, hint, open, done, badge, onToggle, children }: StepCardProps) {
  return (
    <section className={`step-card${open ? ' is-open' : ''}${done ? ' is-done' : ''}`}>
      <h2>
        <button
          type="button"
          className="step-card__head"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`step-body-${index}`}
        >
          <span className="step-card__index">{done ? <Icon name="check" size={11} strokeWidth={2.2} /> : index}</span>
          <span className="step-card__titles">
            <span className="step-card__title">{title}</span>
            {hint && <span className="step-card__hint">{hint}</span>}
          </span>
          {badge && (
            <span className={`step-card__status${badge.ok ? '' : ' step-card__status--fail'}`}>
              <Icon name={badge.ok ? 'check' : 'alert'} size={11} strokeWidth={2} />
              {badge.label}
            </span>
          )}
          <span className="step-card__chevron">
            <Icon name="chevron-down" size={16} />
          </span>
        </button>
      </h2>
      {open && (
        <div className="step-card__body" id={`step-body-${index}`}>
          {children}
        </div>
      )}
    </section>
  );
}
