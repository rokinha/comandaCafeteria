import { Brand } from './Brand';

export function LoadingScreen({ message = 'Cargando…' }) {
  return (
    <div className="cc-loading-screen" role="status" aria-live="polite">
      <Brand />
      <span className="cc-spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
