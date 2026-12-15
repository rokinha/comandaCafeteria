import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand } from '../common/Brand';
import { Icon } from '../common/Icon';
import { ROLES, ROLE_LABELS } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { AdminLayout } from './AdminLayout';

const NAV_ITEMS = [
  { to: '/pedidos', label: 'Pedidos', icon: 'orders', roles: [ROLES.EMPLEADO] },
  { to: '/historial', label: 'Historial', icon: 'history', roles: [ROLES.EMPLEADO] },
];

function NavigationLinks({ items, mobile = false }) {
  return items.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      className={({ isActive }) =>
        `cc-nav__link ${isActive ? 'is-active' : ''} ${mobile ? 'cc-nav__link--mobile' : ''}`
      }
    >
      <Icon name={item.icon} size={mobile ? 22 : 18} />
      <span>{item.label}</span>
    </NavLink>
  ));
}

function EmployeeLayout() {
  const { profile, role, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const items = NAV_ITEMS.filter((item) => item.roles.includes(role));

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
    <div className="cc-app">
      <header className="cc-header">
        <div className="cc-header__inner">
          <Brand />

          <nav className="cc-nav cc-nav--desktop" aria-label="Navegación principal">
            <NavigationLinks items={items} />
          </nav>

          <div className="cc-user">
            <div className="cc-user__info">
              <span className="cc-user__name">{profile?.name}</span>
              <span className="cc-user__role">{ROLE_LABELS[role] ?? 'Usuario'}</span>
            </div>
            <button
              type="button"
              className="cc-icon-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <Icon name="logout" size={19} />
            </button>
          </div>
        </div>
      </header>

      <main className="cc-main">
        <Outlet />
      </main>

      <nav className="cc-nav cc-nav--mobile" aria-label="Navegación móvil">
        <NavigationLinks items={items} mobile />
      </nav>
    </div>
  );
}

export function AppLayout() {
  const { role } = useAuth();

  if (role === ROLES.ADMIN) {
    return <AdminLayout />;
  }

  return <EmployeeLayout />;
}
