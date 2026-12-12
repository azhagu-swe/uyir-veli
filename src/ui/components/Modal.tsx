'use client';

import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  maxWidthClass?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Accessible dialog primitive supporting Escape dismissal, backdrop click,
 * body scroll locking, and focus restoration to the triggering element.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  closeLabel,
  maxWidthClass = 'max-w-lg',
  headerActions,
  children,
}) => {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-2xl border border-subtle bg-elevated text-ink shadow-xl flex flex-col max-h-[85vh] overflow-hidden transition-colors duration-200`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-subtle px-5 py-4">
          <h3 id={titleId} className="text-base font-bold text-ink">
            {title}
          </h3>
          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              ref={closeButtonRef}
              type="button"
              aria-label={closeLabel}
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg p-2 text-ink-muted hover:bg-secondary hover:text-ink transition-colors min-h-[36px] min-w-[36px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );

  // Portal to <body> so modals escape any ancestor stacking context
  // (e.g. the sticky header's backdrop-blur) and always cover the viewport.
  if (typeof document === 'undefined') return null;
  return createPortal(dialog, document.body);
};
