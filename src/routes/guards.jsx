import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { getRoleHome } from '../constants/roles';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen message="Verificando sesión…" />;
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RoleRoute({ roles, children }) {
  const { profile, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Verificando permisos…" />;
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(profile.role)) {
    return <Navigate to={getRoleHome(profile.role)} replace />;
  }

  return children;
}

export function HomeRedirect() {
  const { profile, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Cargando…" />;
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getRoleHome(profile.role)} replace />;
}
