import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { ROLES } from '../constants/roles';
import { LoginPage } from '../pages/Login/LoginPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';
import { HomeRedirect, ProtectedRoute, RoleRoute } from './guards';

const OrdersPage = lazy(() =>
  import('../pages/Orders/OrdersPage').then((module) => ({ default: module.OrdersPage })),
);
const KitchenPage = lazy(() =>
  import('../pages/Kitchen/KitchenPage').then((module) => ({ default: module.KitchenPage })),
);
const HistoryPage = lazy(() =>
  import('../pages/History/HistoryPage').then((module) => ({ default: module.HistoryPage })),
);
const AdminPage = lazy(() =>
  import('../pages/Admin/AdminPage').then((module) => ({ default: module.AdminPage })),
);
const ReportsPage = lazy(() =>
  import('../pages/Reports/ReportsPage').then((module) => ({ default: module.ReportsPage })),
);

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen message="Cargando pantalla…" />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<HomeRedirect />} />

            <Route
              path="/pedidos"
              element={
                <RoleRoute roles={[ROLES.EMPLEADO, ROLES.ADMIN]}>
                  <OrdersPage />
                </RoleRoute>
              }
            />

            <Route
              path="/cocina"
              element={
                <RoleRoute roles={[ROLES.ADMIN]}>
                  <KitchenPage />
                </RoleRoute>
              }
            />

            <Route
              path="/historial"
              element={
                <RoleRoute roles={[ROLES.EMPLEADO, ROLES.ADMIN]}>
                  <HistoryPage />
                </RoleRoute>
              }
            />

            <Route
              path="/ajustes"
              element={
                <RoleRoute roles={[ROLES.ADMIN]}>
                  <AdminPage />
                </RoleRoute>
              }
            />

            <Route
              path="/reportes"
              element={
                <RoleRoute roles={[ROLES.ADMIN]}>
                  <ReportsPage />
                </RoleRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
