import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  eyebrow?: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 温和二次确认：不用原生 confirm()，也绝不弹 alert() */
export function ConfirmDialog({
  open,
  eyebrow = '未保存改动',
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <p className="dialog__eyebrow">{eyebrow}</p>
        <h2 className="dialog__title" id="confirm-title">
          {title}
        </h2>
        <p className="dialog__desc">{description}</p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--pearl btn--sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="btn btn--primary btn--sm" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
