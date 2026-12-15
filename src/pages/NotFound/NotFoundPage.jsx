import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';

export function NotFoundPage() {
  return (
    <div className="cc-page">
      <EmptyState
        title="Página no encontrada"
        description="La dirección que abriste no existe o fue movida."
        action={
          <Link to="/" className="cc-button cc-button--primary">
            Volver al inicio
          </Link>
        }
      />
    </div>
  );
}
