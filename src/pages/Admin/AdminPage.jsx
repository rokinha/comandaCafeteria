import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_CONFIG, TABLE_NUMBERS } from '../../config/appConfig';
import { CATEGORIES } from '../../constants/categories';
import { useMenuSettings } from '../../hooks/useMenuSettings';
import { useProducts } from '../../hooks/useProducts';
import { updateProductFlags } from '../../services/products/productService';
import { setChristmasEnabled } from '../../services/settings/settingsService';
import { formatCurrency } from '../../utils/currency';
import { getFriendlyError } from '../../utils/errors';
import { EmptyState } from '../../components/common/EmptyState';
import { Icon } from '../../components/common/Icon';
import { InlineAlert } from '../../components/common/InlineAlert';
import { Switch } from '../../components/common/Switch';
import { Toast } from '../../components/common/Toast';

export function AdminPage() {
  const location = useLocation();
  const { products, loading: productsLoading, error: productsError } = useProducts({
    includeInactive: true,
  });
  const { settings, loading: settingsLoading, error: settingsError } = useMenuSettings();

  const [savingKey, setSavingKey] = useState(null);
  const [actionError, setActionError] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Permite que el menú lateral abra directamente Productos o Mesas.
  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  const groups = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        ...category,
        products: products.filter((product) => product.category === category.id),
      })).filter((group) => group.products.length > 0),
    [products],
  );

  async function handleProductFlag(product, flag, value) {
    const key = `${product.id}:${flag}`;
    if (savingKey) return;

    setSavingKey(key);
    setActionError('');

    try {
      await updateProductFlags(product.id, { [flag]: value });
      setToast({
        tone: 'success',
        title: product.name,
        message: 'Carta actualizada en todos los dispositivos.',
      });
    } catch (error) {
      setActionError(getFriendlyError(error));
    } finally {
      setSavingKey(null);
    }
  }

  async function handleChristmasToggle(enabled) {
    if (savingKey) return;

    setSavingKey('christmas');
    setActionError('');

    try {
      await setChristmasEnabled(enabled);
      setToast({
        tone: 'success',
        title: 'Especial Navidad',
        message: enabled ? 'La categoría vuelve a mostrarse.' : 'La categoría quedó oculta.',
      });
    } catch (error) {
      setActionError(getFriendlyError(error));
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="cc-page cc-admin-page">
      <header className="cc-admin-hero">
        <div>
          <p className="cc-eyebrow">Administración</p>
          <h1>Ajustes de la carta</h1>
          <p className="cc-admin-hero__summary">
            Los cambios se sincronizan en tiempo real con el iPhone y el panel de comandas.
          </p>
        </div>
        <span className="cc-chip cc-chip--accent">{APP_CONFIG.tables.max} mesas configuradas</span>
      </header>

      {actionError && (
        <InlineAlert tone="error" title="No se pudo guardar el cambio" onRetry={() => setActionError('')}>
          {actionError}
        </InlineAlert>
      )}

      {productsError && (
        <InlineAlert
          tone="error"
          title="No se pudo cargar la carta"
          onRetry={() => window.location.reload()}
        >
          {productsError}
        </InlineAlert>
      )}

      <section className="cc-admin-card cc-admin-card--seasonal">
        <div className="cc-admin-card__text">
          <p className="cc-eyebrow">Temporada</p>
          <h2>Especial Navidad</h2>
          <p>
            La categoría comienza oculta. Actívala solo durante la temporada navideña: al hacerlo
            aparece en Toma de pedidos, y al desactivarla sus productos y precios se conservan.
          </p>
          {settingsError && (
            <span className="cc-admin-card__warning">{settingsError}</span>
          )}
        </div>
        <div className="cc-admin-card__action">
          <Switch
            checked={settings.christmasEnabled}
            onChange={handleChristmasToggle}
            disabled={settingsLoading || Boolean(savingKey)}
            label={settings.christmasEnabled ? 'Visible en la carta' : 'Oculta'}
            ariaLabel="Especial Navidad visible en la carta"
          />
        </div>
      </section>

      <section id="productos" className="cc-admin-card cc-admin-anchor">
        <div className="cc-admin-card__text">
          <p className="cc-eyebrow">Catálogo</p>
          <h2>Productos</h2>
          <p>
            Usa <strong>En carta</strong> para ocultar un producto temporalmente y{' '}
            <strong>Disponible</strong> para marcarlo como agotado. La temperatura se configura por
            producto.
          </p>
        </div>

        {productsLoading ? (
          <div className="cc-admin-skeleton" aria-hidden="true">
            <div />
            <div />
            <div />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Icon name="coffee" size={28} />}
            title="No hay productos cargados"
            description="Ejecuta la carga inicial del catálogo desde la documentación."
          />
        ) : (
          <div className="cc-admin-groups">
            {groups.map((group) => (
              <div key={group.id} className="cc-admin-group">
                <h3>
                  {group.label}
                  <span>{group.products.length}</span>
                </h3>

                <ul className="cc-admin-products">
                  {group.products.map((product) => {
                    const savingProduct = savingKey?.startsWith(`${product.id}:`);

                    return (
                      <li
                        key={product.id}
                        className={`cc-admin-product ${!product.active ? 'is-inactive' : ''}`}
                      >
                        <div className="cc-admin-product__info">
                          <div className="cc-admin-product__title">
                            <strong>{product.name}</strong>
                            <span>{formatCurrency(product.price)}</span>
                          </div>
                          {product.description && <p>{product.description}</p>}
                        </div>

                        <div className="cc-admin-product__switches">
                          <Switch
                            checked={product.active}
                            onChange={(value) => handleProductFlag(product, 'active', value)}
                            disabled={Boolean(savingKey)}
                            label="En carta"
                            ariaLabel={`${product.name}: En carta`}
                          />
                          <Switch
                            checked={product.available}
                            onChange={(value) => handleProductFlag(product, 'available', value)}
                            disabled={Boolean(savingKey)}
                            label="Disponible"
                            ariaLabel={`${product.name}: Disponible`}
                          />
                          <Switch
                            checked={product.allowsTemperatureSelection}
                            onChange={(value) =>
                              handleProductFlag(product, 'allowsTemperatureSelection', value)
                            }
                            disabled={Boolean(savingKey)}
                            label="Caliente / frío"
                            ariaLabel={`${product.name}: permite elegir caliente o frío`}
                          />
                          {savingProduct && (
                            <span className="cc-admin-product__saving">
                              <span className="cc-spinner cc-spinner--tiny" aria-hidden="true" />
                              Guardando…
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="mesas" className="cc-admin-card cc-admin-anchor cc-admin-tables">
        <div className="cc-admin-card__text">
          <p className="cc-eyebrow">Salón</p>
          <h2>Mesas</h2>
          <p>
            El salón trabaja con {APP_CONFIG.tables.max} mesas. La toma de pedidos y las comandas
            usan esta numeración; para cambiarla se ajusta la configuración de la aplicación.
          </p>
        </div>
        <div className="cc-admin-tables__grid" role="list" aria-label="Mesas configuradas">
          {TABLE_NUMBERS.map((table) => (
            <span key={table} className="cc-admin-table-chip" role="listitem">
              <small>Mesa</small>
              <strong>{table}</strong>
            </span>
          ))}
        </div>
      </section>

      <section className="cc-admin-card cc-admin-card--info">
        <div className="cc-admin-card__text">
          <p className="cc-eyebrow">Operación</p>
          <h2>Usuarios y roles</h2>
          <p>
            Los usuarios y roles (EMPLEADO, ADMIN) se administran desde la consola de Firebase; no
            existe registro público. Los nombres y precios del catálogo se editan con el script de
            carga o desde la consola.
          </p>
          <p className="cc-admin-card__small">
            Las comandas guardan una copia del nombre y precio del producto, por lo que los cambios
            de precio no alteran el historial. La carta, las mesas y los roles se configuran en{' '}
            <code>src/config/appConfig.js</code>, <code>src/data/seedProducts.js</code> y{' '}
            <code>firestore.rules</code>.
          </p>
        </div>
      </section>

      {toast && (
        <Toast
          tone={toast.tone}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
