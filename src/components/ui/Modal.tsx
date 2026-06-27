import { clsx } from 'clsx';
import { AlertTriangle, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { ModalPortal } from './ModalPortal';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-[760px]',
} as const;

export type ModalSize = keyof typeof SIZE_CLASSES;

interface ModalProps {
  open?: boolean;
  onClose?: () => void;
  title?: ReactNode;
  children: ReactNode;
  size?: ModalSize;
  zIndex?: number;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  scrollable?: boolean;
  className?: string;
  panelClassName?: string;
}

export function Modal({
  open = true,
  onClose,
  title,
  children,
  size = 'md',
  zIndex = 50,
  closeOnBackdrop = true,
  showCloseButton = false,
  scrollable = false,
  className,
  panelClassName,
}: ModalProps) {
  if (!open) return null;

  return (
    <ModalPortal>
      <div
        className={clsx('modal-overlay animate-fade-in', className)}
        style={{ zIndex }}
        onClick={closeOnBackdrop && onClose ? onClose : undefined}
        role="presentation"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          className={clsx(
            'modal-panel w-full rounded-[24px] p-6 shadow-2xl animate-fade-in',
            SIZE_CLASSES[size],
            scrollable && 'max-h-[90vh] flex flex-col',
            panelClassName
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {(title || showCloseButton) && (
            <div
              className={clsx(
                'flex items-start justify-between gap-3',
                title ? 'mb-4' : 'mb-0 justify-end'
              )}
            >
              {title ? (
                <h3 id="modal-title" className="modal-title min-w-0">
                  {title}
                </h3>
              ) : null}
              {showCloseButton && onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="modal-close-btn shrink-0"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          )}
          <div className={clsx(scrollable && 'overflow-y-auto flex-1 min-h-0')}>{children}</div>
        </div>
      </div>
    </ModalPortal>
  );
}

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  zIndex?: number;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  zIndex = 70,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <Modal size="sm" zIndex={zIndex} closeOnBackdrop={false} onClose={onClose}>
      <div className="flex items-start gap-3 mb-4">
        <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" aria-hidden />
        <h3 className="modal-title">{title}</h3>
      </div>
      <p className="modal-body mb-6">{message}</p>
      <div className="flex gap-3">
        <Button className="flex-1" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          {cancelLabel}
        </Button>
      </div>
    </Modal>
  );
}
