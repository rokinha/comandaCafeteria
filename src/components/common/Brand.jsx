import { APP_CONFIG } from '../../config/appConfig';
import { Icon } from './Icon';

export function Brand({ compact = false, light = false }) {
  return (
    <div className={`cc-brand ${light ? 'cc-brand--light' : ''}`}>
      <span className="cc-brand__mark" aria-hidden="true">
        <Icon name="coffee" size={22} strokeWidth={1.6} />
      </span>
      {!compact && (
        <span className="cc-brand__text">
          <span className="cc-brand__name">{APP_CONFIG.name}</span>
          <span className="cc-brand__tagline">Cafetería</span>
        </span>
      )}
    </div>
  );
}
