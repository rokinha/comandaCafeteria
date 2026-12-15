import { useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG, isValidTableNumber } from '../../config/appConfig';
import { CATEGORIES, getCategoryLabel } from '../../constants/categories';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { useMenuSettings } from '../../hooks/useMenuSettings';
import { useProducts } from '../../hooks/useProducts';
import { createOrder } from '../../services/orders/orderService';
import { createId } from '../../utils/id';
import { formatCurrency } from '../../utils/currency';
import { getFriendlyError } from '../../utils/errors';
import { formatDayLong, todayInputValue } from '../../utils/date';
import { CategoryTabs } from '../../components/orders/CategoryTabs';
import { ProductCard } from '../../components/orders/ProductCard';
import { ProductOptionsModal } from '../../components/orders/ProductOptionsModal';
import { TableSelector } from '../../components/orders/TableSelector';
import { CartSheet } from '../../components/orders/CartSheet';
import { OrderSummaryModal } from '../../components/orders/OrderSummaryModal';
import { OrderSuccessModal } from '../../components/orders/OrderSuccessModal';
import { EmptyState } from '../../components/common/EmptyState';
import { Icon } from '../../components/common/Icon';
import { InlineAlert } from '../../components/common/InlineAlert';
import { Toast } from '../../components/common/Toast';

export function OrdersPage() {
  const { user, profile } = useAuth();
  const { products, loading: productsLoading, error: productsError } = useProducts();
  const { settings, error: settingsError } = useMenuSettings();
  const {
    items,
    totals,
    addProduct,
    setQuantity,
    setNotes,
    removeItem,
    clear,
  } = useCart();

  const [storedTable, setStoredTable] = useLocalStorageState(APP_CONFIG.storage.tableKey, null);
  const tableNumber = isValidTableNumber(storedTable) ? storedTable : null;

  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tableHint, setTableHint] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [toast, setToast] = useState(null);

  const submittingRef = useRef(false);
  const requestIdRef = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Cualquier cambio en el carrito invalida el identificador de envío anterior.
  useEffect(() => {
    requestIdRef.current = null;
  }, [items]);

  const visibleCategories = useMemo(() => {
    const categoriesWithProducts = new Set(products.map((product) => product.category));

    return CATEGORIES.filter(
      (category) =>
        categoriesWithProducts.has(category.id) &&
        (!category.seasonal || settings.christmasEnabled),
    );
  }, [products, settings.christmasEnabled]);

  useEffect(() => {
    if (
      visibleCategories.length > 0 &&
      !visibleCategories.some((category) => category.id === activeCategory)
    ) {
      setActiveCategory(visibleCategories[0].id);
    }
  }, [visibleCategories, activeCategory]);

  const categoryProducts = useMemo(
    () => products.filter((product) => product.category === activeCategory),
    [products, activeCategory],
  );

  function handleSelectTable(table) {
    setStoredTable(table);
    setTableHint(false);
  }

  function handleProductSelect(product) {
    if (!tableNumber) {
      setTableHint(true);
      setToast({
        tone: 'info',
        title: 'Selecciona una mesa',
        message: 'Elige el número de mesa antes de agregar productos.',
      });
      return;
    }

    setSelectedProduct(product);
  }

  function handleAddToCart(options) {
    const product = selectedProduct;
    if (!product) return;

    addProduct(product, options);
    setSelectedProduct(null);
    setToast({
      tone: 'success',
      title: product.name,
      message: 'Agregado a la comanda.',
    });
  }

  function handleReview() {
    if (items.length === 0) return;

    if (!tableNumber) {
      setCartOpen(false);
      setTableHint(true);
      setToast({
        tone: 'info',
        title: 'Falta la mesa',
        message: 'Selecciona una mesa para enviar la comanda.',
      });
      return;
    }

    setSubmitError('');
    if (!requestIdRef.current) requestIdRef.current = createId();
    setCartOpen(false);
    setSummaryOpen(true);
  }

  async function handleConfirmOrder() {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      const result = await createOrder({
        tableNumber,
        items,
        user,
        clientRequestId: requestIdRef.current ?? createId(),
      });

      const sentTotal = totals.total;

      clear();
      setSummaryOpen(false);
      setSuccessOrder({
        orderNumber: result.orderNumber,
        tableNumber,
        total: sentTotal,
        duplicate: result.duplicate,
      });
      requestIdRef.current = null;
    } catch (error) {
      setSubmitError(getFriendlyError(error));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className={`cc-page cc-orders-page ${items.length > 0 ? 'has-cartbar' : ''}`}>
      <header className="cc-orders-hero">
        <div>
          <p className="cc-eyebrow">Toma de pedidos</p>
          <h1>Nueva comanda</h1>
          <p className="cc-orders-hero__date">{formatDayLong(todayInputValue())}</p>
        </div>
        <div className="cc-orders-hero__meta">
          <span className="cc-orders-hero__user">{profile?.name}</span>
          {tableNumber && <span className="cc-chip cc-chip--accent">Mesa {tableNumber}</span>}
        </div>
      </header>

      <TableSelector
        selectedTable={tableNumber}
        onSelect={handleSelectTable}
        hint={tableHint}
      />

      {settingsError && (
        <InlineAlert tone="warning" title="Configuración de la carta">
          No se pudo cargar la configuración estacional. Se muestra la carta completa.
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

      {!productsLoading && !productsError && products.length === 0 && (
        <EmptyState
          icon={<Icon name="coffee" size={28} />}
          title="La carta aún no está cargada"
          description="Un administrador debe ejecutar la carga inicial del catálogo. Revisa la documentación."
        />
      )}

      {visibleCategories.length > 0 && (
        <section className="cc-menu" aria-labelledby="menu-title">
          <div className="cc-menu__head">
            <h2 id="menu-title">{getCategoryLabel(activeCategory)}</h2>
            <span className="cc-menu__count">
              {categoryProducts.length}{' '}
              {categoryProducts.length === 1 ? 'producto' : 'productos'}
            </span>
          </div>

          <CategoryTabs
            categories={visibleCategories}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />

          {productsLoading ? (
            <div className="cc-product-grid" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="cc-product-skeleton" />
              ))}
            </div>
          ) : (
            <div className="cc-product-grid">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} onSelect={handleProductSelect} />
              ))}
            </div>
          )}
        </section>
      )}

      {items.length > 0 && (
        <div className="cc-cartbar-wrap">
          <button type="button" className="cc-cartbar" onClick={() => setCartOpen(true)}>
            <span className="cc-cartbar__count">{totals.itemCount}</span>
            <span className="cc-cartbar__label">
              <strong>Ver comanda</strong>
              <small>
                {totals.lineCount} {totals.lineCount === 1 ? 'producto' : 'productos'} · Mesa{' '}
                {tableNumber ?? '—'}
              </small>
            </span>
            <span className="cc-cartbar__total">{formatCurrency(totals.total)}</span>
            <Icon name="chevronLeft" size={18} className="cc-button__icon-flip" />
          </button>
        </div>
      )}

      <ProductOptionsModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAdd={handleAddToCart}
      />

      <CartSheet
        open={cartOpen}
        tableNumber={tableNumber}
        items={items}
        totals={totals}
        onClose={() => setCartOpen(false)}
        onQuantityChange={setQuantity}
        onNotesChange={setNotes}
        onRemove={removeItem}
        onReview={handleReview}
      />

      <OrderSummaryModal
        open={summaryOpen}
        tableNumber={tableNumber}
        items={items}
        totals={totals}
        submitting={submitting}
        error={submitError}
        onClose={() => {
          if (submittingRef.current) return;
          setSummaryOpen(false);
        }}
        onConfirm={handleConfirmOrder}
      />

      <OrderSuccessModal order={successOrder} onClose={() => setSuccessOrder(null)} />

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
