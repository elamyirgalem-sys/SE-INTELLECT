import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';
import { useBodyLock, useOnEscape } from '../lib/hooks.js';
import { Spinner } from './Ui.jsx';

export default function Modal({ open, onClose, title, subtitle, children, footer, size = '', className = '', closeOnBackdrop = true }) {
  useBodyLock(open);
  useOnEscape(() => onClose?.(), open);
  if (!open) return null;
  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`modal ${size ? `modal-${size}` : ''} ${className}`.trim()} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'Dialog'}>
        {(title || onClose) && (
          <div className="modal-head">
            <div className="grow">
              {title && <h3>{title}</h3>}
              {subtitle && <p>{subtitle}</p>}
            </div>
            {onClose && (
              <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">
                <X size={18} />
              </button>
            )}
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({
  open, onCancel, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'danger', loading = false, children,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner /> : tone === 'danger' ? <AlertTriangle size={16} /> : null}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="stack" style={{ '--gap': '14px' }}>
        {tone === 'danger' && (
          <div className="alert alert-error">
            <AlertTriangle size={17} />
            <span>This action takes effect immediately.</span>
          </div>
        )}
        {message && <p style={{ color: 'var(--ink-soft)' }}>{message}</p>}
        {children}
      </div>
    </Modal>
  );
}
