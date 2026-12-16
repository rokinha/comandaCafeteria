import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Brand } from '../common/Brand';
import { Icon } from '../common/Icon';
import { ROLE_LABELS } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';

const ADMIN_NAV = [
  { to: '/pedidos', label: 'Nueva comanda', icon: 'plus' },
  { to: '/cocina', label: 'Comandas', icon: 'orders' },
  { to: '/ajustes#productos', label: 'Productos', icon: 'coffee' },
  { to: '/ajustes#mesas', label: 'Mesas', icon: 'table' },
  { to: '/historial', label: 'Historial', icon: 'history' },
  { to: '/reportes', label: 'Reportes', icon: 'report' },
];

function isItemActive(item, location) {
  const [path, hash] = item.to.split('#');

  if (location.pathname !== path) return false;
  if (!hash) return true;

  // En /ajustes sin hash se muestra Productos por defecto.
  return (location.hash || '#productos') === `#${hash}`;
}

export function AdminLayout() {
  const { profile, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  const initial = profile?.name?.trim()?.charAt(0)?.toUpperCase() ?? 'A';

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="cc-admin-shell">
      <aside className="cc-admin-sidebar">
        <div className="cc-admin-sidebar__brand">
          <Brand />
        </div>

        <nav className="cc-admin-sidebar__nav" aria-label="Navegación de administración">
          {ADMIN_NAV.map((item) => {
            const active = isItemActive(item, location);

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`cc-admin-nav__link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="cc-admin-sidebar__foot">
          <div className="cc-admin-profile">
            <span className="cc-admin-profile__avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="cc-admin-profile__info">
              <strong>{profile?.name}</strong>
              <small>{ROLE_LABELS[role] ?? 'Administración'}</small>
            </div>
          </div>

          <button
            type="button"
            className="cc-admin-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <Icon name="logout" size={18} />
            <span>{loggingOut ? 'Saliendo…' : 'Cerrar sesión'}</span>
          </button>
        </div>
      </aside>

      <main className="cc-admin-main">
        <Outlet />
      </main>
    </div>
  );
}
