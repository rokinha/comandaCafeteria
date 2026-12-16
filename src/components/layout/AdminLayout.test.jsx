import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLES } from '../../constants/roles';
import { RoleRoute } from '../../routes/guards';
import { AdminLayout } from './AdminLayout';

const authState = vi.hoisted(() => ({ current: null }));

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => authState.current,
}));

const ADMINS = [
  { uid: 'admin-1', name: 'Administración Imagina', email: 'admin1@comanda.test' },
  { uid: 'admin-2', name: 'Segunda Administración', email: 'admin2@comanda.test' },
];

function adminAuth(admin) {
  return {
    user: { uid: admin.uid },
    profile: { uid: admin.uid, name: admin.name, email: admin.email, role: ROLES.ADMIN },
    role: ROLES.ADMIN,
    loading: false,
    logout: vi.fn(),
  };
}

function LocationDisplay() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname}</span>;
}

function renderLayout(initialPath = '/cocina') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/cocina" element={<div>Pantalla de comandas</div>} />
          <Route path="/ajustes" element={<div>Pantalla de ajustes</div>} />
          <Route path="/historial" element={<div>Pantalla de historial</div>} />
          <Route path="/reportes" element={<div>Pantalla de reportes</div>} />
          <Route
            path="/pedidos"
            element={
              <RoleRoute roles={[ROLES.EMPLEADO, ROLES.ADMIN]}>
                <div>Pantalla existente de pedidos</div>
              </RoleRoute>
            }
          />
        </Route>
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe('AdminLayout', () => {
  beforeEach(() => {
    authState.current = adminAuth(ADMINS[0]);
  });

  it.each(ADMINS)(
    'muestra «Nueva comanda» hacia /pedidos y conserva el menú para ADMIN $email',
    (admin) => {
      authState.current = adminAuth(admin);
      renderLayout();

      const nav = screen.getByRole('navigation', { name: 'Navegación de administración' });
      const links = within(nav).getAllByRole('link');

      expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
        ['Nueva comanda', '/pedidos'],
        ['Comandas', '/cocina'],
        ['Productos', '/ajustes#productos'],
        ['Mesas', '/ajustes#mesas'],
        ['Historial', '/historial'],
        ['Reportes', '/reportes'],
      ]);
    },
  );

  it.each(ADMINS)(
    'permite a ADMIN $email abrir la pantalla existente de pedidos desde «Nueva comanda»',
    async (admin) => {
      const user = userEvent.setup();
      authState.current = adminAuth(admin);
      renderLayout('/cocina');

      await user.click(screen.getByRole('link', { name: 'Nueva comanda' }));

      expect(screen.getByTestId('location')).toHaveTextContent('/pedidos');
      expect(screen.getByText('Pantalla existente de pedidos')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Nueva comanda' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    },
  );
});
