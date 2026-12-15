import { Icon } from '../common/Icon';

export function SoundToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      className={`cc-sound-toggle ${enabled ? 'is-on' : ''}`}
      onClick={onToggle}
      aria-pressed={enabled}
      title={enabled ? 'Desactivar alerta sonora' : 'Activar alerta sonora'}
    >
      <Icon name={enabled ? 'soundOn' : 'soundOff'} size={19} />
      <span>{enabled ? 'Sonido activado' : 'Sonido desactivado'}</span>
    </button>
  );
}
