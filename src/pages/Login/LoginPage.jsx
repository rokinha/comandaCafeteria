import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Brand } from '../../components/common/Brand';
import { Icon } from '../../components/common/Icon';
import { InlineAlert } from '../../components/common/InlineAlert';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { getRoleHome } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { loginWithEmail } from '../../services/auth/authService';
import { getFriendlyError } from '../../utils/errors';

export function LoginPage() {
  const { user, profile, loading, error, configMissing, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!profile) return;

    const requestedPath =
      typeof location.state?.from === 'string' && location.state.from !== '/login'
        ? location.state.from
        : getRoleHome(profile.role);

    navigate(requestedPath, { replace: true });
  }, [profile, location.state, navigate]);

  if (loading) {
    return <LoadingScreen message="Verificando sesión…" />;
  }

  if (user && profile) {
    return <LoadingScreen message="Entrando…" />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setFormError('');
    clearError();
    setSubmitting(true);

    try {
      await loginWithEmail(email, password);
    } catch (loginError) {
      setFormError(getFriendlyError(loginError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cc-login">
      <aside className="cc-login__aside">
        <Brand />
        <div className="cc-login__quote">
          <p className="cc-login__eyebrow">Gestión de comandas</p>
          <h1>Cada pedido encuentra su lugar.</h1>
          <p className="cc-login__copy">
            Toma el pedido desde el iPhone y deja que la cocina lo reciba al instante.
          </p>
        </div>
        <span className="cc-login__footnote">Uso interno · Personal autorizado</span>
      </aside>

      <main className="cc-login__main">
        <div className="cc-login__card">
          <div className="cc-login__mobile-brand">
            <Brand />
          </div>

          <h2>Iniciar sesión</h2>
          <p className="cc-login__hint">Ingresa con la cuenta asignada a tu rol.</p>

          {configMissing && (
            <InlineAlert tone="error" title="Firebase no está configurado">
              Completa el archivo <code>.env</code> con los datos de tu proyecto y reinicia la app.
              Revisa <code>docs/FIREBASE_SETUP.md</code>.
            </InlineAlert>
          )}

          {(error || formError) && (
            <InlineAlert tone="error" title="No se pudo iniciar sesión">
              {formError || error}
            </InlineAlert>
          )}

          <form className="cc-form" onSubmit={handleSubmit} noValidate>
            <div className="cc-field">
              <label htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={submitting || configMissing}
                placeholder="nombre@cafeteria.cl"
              />
            </div>

            <div className="cc-field">
              <label htmlFor="login-password">Contraseña</label>
              <div className="cc-field__password">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={submitting || configMissing}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="cc-field__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  tabIndex={-1}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="cc-button cc-button--primary cc-button--block"
              disabled={submitting || configMissing || !email || !password}
            >
              {submitting ? (
                <>
                  <span className="cc-spinner cc-spinner--small" aria-hidden="true" />
                  Ingresando…
                </>
              ) : (
                <>
                  Ingresar
                  <Icon name="chevronLeft" size={18} className="cc-button__icon-flip" />
                </>
              )}
            </button>
          </form>

          <p className="cc-login__support">
            ¿Problemas para ingresar? Pide a administración que revise tu cuenta.
          </p>
        </div>
      </main>
    </div>
  );
}
