import { Icon } from './Icon';

export function InlineAlert({ tone = 'error', title, children, onRetry = null }) {
  return (
    <div className={`cc-alert cc-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone === 'success' ? 'check' : 'alert'} size={18} className="cc-alert__icon" />
      <div className="cc-alert__content">
        {title && <strong>{title}</strong>}
        {children && <div>{children}</div>}
      </div>
      {onRetry && (
        <button type="button" className="cc-alert__retry" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}
