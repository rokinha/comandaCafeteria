import { Icon } from './Icon';

export function Toast({ tone = 'info', title, message, onClose, action = null }) {
  return (
    <div className={`cc-toast cc-toast--${tone}`} role="status" aria-live="polite">
      <div className="cc-toast__icon" aria-hidden="true">
        <Icon name={tone === 'success' ? 'check' : tone === 'error' ? 'alert' : 'kitchen'} size={20} />
      </div>
      <div className="cc-toast__body">
        <strong className="cc-toast__title">{title}</strong>
        {message && <span className="cc-toast__message">{message}</span>}
        {action}
      </div>
      {onClose && (
        <button type="button" className="cc-toast__close" onClick={onClose} aria-label="Cerrar aviso">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}
