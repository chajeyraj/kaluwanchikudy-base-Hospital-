import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

/** Renders modals on document.body so fixed positioning works outside transformed parents. */
export function ModalPortal({ children }: { children: ReactNode }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
