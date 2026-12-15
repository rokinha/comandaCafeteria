import { useEffect, useRef } from 'react';
import { Icon } from './Icon';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'md',
  className = '',
  closeLabel = 'Cerrar',
  dismissible = true,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      const focusable = panelRef.current?.querySelector(FOCUSABLE_SELECTOR);
      focusable?.focus();
    }, 40);

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (dismissible) onClose?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR) ?? [],
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('cc-modal-open');

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('cc-modal-open');
      previouslyFocused?.focus?.();
    };
  }, [open, onClose, dismissible]);

  if (!open) return null;

  return (
    <div
      className="cc-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={panelRef}
        className={`cc-modal__panel cc-modal__panel--${size} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="cc-modal__header">
          <div>
            <h2 className="cc-modal__title">{title}</h2>
            {subtitle && <p className="cc-modal__subtitle">{subtitle}</p>}
          </div>
          {dismissible && (
            <button type="button" className="cc-icon-btn" onClick={onClose} aria-label={closeLabel}>
              <Icon name="close" size={20} />
            </button>
          )}
        </header>

        <div className="cc-modal__body">{children}</div>

        {footer && <footer className="cc-modal__footer">{footer}</footer>}
      </div>
    </div>
  );
}
