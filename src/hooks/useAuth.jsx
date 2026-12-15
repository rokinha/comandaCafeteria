import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase/config';
import { logout as logoutService } from '../services/auth/authService';
import { fetchUserProfile, isUsableProfile } from '../services/users/userService';
import { getFriendlyError } from '../utils/errors';

const AuthContext = createContext(null);

const EMPTY_STATE = {
  firebaseUser: null,
  profile: null,
  loading: true,
  error: null,
  configMissing: !isFirebaseConfigured,
};

export function AuthProvider({ children }) {
  const [state, setState] = useState(EMPTY_STATE);

  useEffect(() => {
    if (!auth) {
      setState({
        firebaseUser: null,
        profile: null,
        loading: false,
        error: null,
        configMissing: true,
      });
      return undefined;
    }

    let active = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (!active) return;

        if (!firebaseUser) {
          setState({
            firebaseUser: null,
            profile: null,
            loading: false,
            error: null,
            configMissing: false,
          });
          return;
        }

        try {
          const profile = await fetchUserProfile(firebaseUser.uid);

          if (!active) return;

          if (!isUsableProfile(profile)) {
            await logoutService();
            if (!active) return;

            setState({
              firebaseUser: null,
              profile: null,
              loading: false,
              error:
                'Tu cuenta no tiene un perfil activo. Pide a administración que revise tu usuario.',
              configMissing: false,
            });
            return;
          }

          setState({
            firebaseUser,
            profile,
            loading: false,
            error: null,
            configMissing: false,
          });
        } catch (error) {
          if (!active) return;

          try {
            await logoutService();
          } catch {
            // Si el cierre de sesión falla, igualmente se bloquea el acceso.
          }

          if (!active) return;

          setState({
            firebaseUser: null,
            profile: null,
            loading: false,
            error: getFriendlyError(error),
            configMissing: false,
          });
        }
      },
      (error) => {
        if (!active) return;

        setState({
          firebaseUser: null,
          profile: null,
          loading: false,
          error: getFriendlyError(error),
          configMissing: false,
        });
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    await logoutService();
  }, []);

  const clearError = useCallback(() => {
    setState((current) => ({ ...current, error: null }));
  }, []);

  const value = useMemo(
    () => ({
      user: state.firebaseUser,
      profile: state.profile,
      role: state.profile?.role ?? null,
      loading: state.loading,
      error: state.error,
      configMissing: state.configMissing,
      logout,
      clearError,
    }),
    [state, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }

  return context;
}
