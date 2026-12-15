# Imagina Cafetería

Sistema de gestión de comandas para Imagina Cafetería: el personal toma pedidos desde un iPhone y el panel de comandas los recibe en el computador de cocina, sincronizados en tiempo real con Firebase.

> **Estado:** base funcional completa y validada de punta a punta con Firebase Emulator Suite, adaptada a la identidad visual de Imagina Cafetería y a los roles definitivos ADMIN/EMPLEADO. Pendiente conectar un proyecto Firebase real. No se inventaron productos, precios, usuarios ni credenciales.

---

## Funcionalidades

### Toma de pedidos (`/pedidos`)

- Selección de mesa (1–8, confirmado para el salón).
- Carta agrupada por categorías, con precios, descripciones y opciones de preparación.
- Opción caliente/frío solo en los productos configurados para ello.
- Carrito con cantidades, subtotales, total, observaciones por producto y eliminación de líneas.
- Resumen de confirmación antes de enviar.
- Confirmación visual con número de comanda; el carrito se limpia y **la mesa se mantiene seleccionada**.
- Protección contra envíos duplicados: botón bloqueado + identificador idempotente + transacción.
- Carrito y mesa se conservan si se recarga la página (12 horas).

### Panel de comandas (`/cocina`, solo ADMIN)

- Tablero de tres columnas: **Pendientes**, **En preparación** y **Listos**.
- Comandas activas en tiempo real mediante `onSnapshot` (sin sondeo).
- Tarjetas con número, mesa, hora, antigüedad, productos, cantidades, temperatura, observaciones, total y estado.
- Orden por antigüedad y alerta visual para pedidos de 8 y 15 minutos.
- Estados: `PENDING`, `PREPARING`, `READY`, `DELIVERED`.
- Menú lateral con Comandas, Productos, Mesas, Reportes, perfil y cierre de sesión.
- Notificación visual + campana sonora al llegar una comanda nueva (no suena por cambios de estado).
- Sonido activable/desactivable y persistente en el dispositivo.
- Las comandas entregadas salen del panel activo y quedan en el historial.

### Historial (`/historial`)

- Filtro por fecha (zona horaria `America/Santiago`) y por mesa.
- Paginación de 20 comandas por consulta con “Cargar más”.
- Vista de tabla en escritorio y tarjetas en móvil.
- No se descarga el historial completo.

### Administración (`/ajustes`, solo ADMIN)

- Menú lateral con acceso a Productos y Mesas.
- Vista de las 8 mesas configuradas.
- Activar/ocultar la categoría **Especial Navidad** (oculta al iniciar).
- Marcar productos como disponibles/agotados.
- Ocultar productos de la carta (`active`).
- Habilitar/deshabilitar caliente-frío por producto.
- Los cambios se propagan en tiempo real a los otros dispositivos.

---

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | JavaScript ES6+, React 19, Vite 8 |
| UI | Bootstrap 5 (base) + CSS personalizado |
| Rutas | React Router DOM 7 |
| Backend | Firebase Authentication, Cloud Firestore, Firebase Hosting |
| Pruebas | Vitest + React Testing Library |
| PWA | Manifest + service worker propio (sin dependencias extra) |

Sin TypeScript, sin Spring Boot, sin Docker, sin PostgreSQL y sin microservicios.

---

## Requisitos

- Node.js **20.19+** o **22.12+** (Vite 8). Probado con Node 24.
- npm 10+.
- Cuenta de Firebase con plan **Spark** (gratuito).

---

## Inicio rápido

```powershell
npm install
Copy-Item .env.example .env
# Completar .env con la configuración web de Firebase
```

Sigue **[docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md)** para:

1. Crear el proyecto Firebase y la app web.
2. Habilitar Authentication con email/contraseña.
3. Publicar reglas e índices de Firestore.
4. Crear el primer usuario ADMIN, luego la cuenta EMPLEADO.
5. Cargar el catálogo inicial (41 productos).
6. Publicar en Firebase Hosting.

Después:

```powershell
npm run dev
```

Abre `http://localhost:5173`.

Para probar desde el iPhone en la misma red Wi-Fi:

```powershell
npm run dev -- --host
```

Usa la IP local del computador (por ejemplo `http://192.168.1.20:5173`). La instalación como PWA en iPhone requiere HTTPS, así que se prueba en Firebase Hosting.

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (accesible en la red local). |
| `npm run build` | Compila a `dist/` para producción. |
| `npm run preview` | Sirve la compilación localmente. |
| `npm test` | Ejecuta las pruebas una vez. |
| `npm run test:watch` | Pruebas en modo interactivo. |
| `npm run seed` | Carga el catálogo inicial (requiere credenciales de administrador). |
| `npm run seed -- --force` | Sobrescribe productos existentes con el catálogo inicial. |
| `npm run dev:emulator` | Desarrollo contra Firebase Emulator Suite (`.env.emulator`). |
| `npm run seed:emulator` | Crea usuarios demo en los emuladores de Auth y Firestore. |

---

## QA local con Firebase Emulator Suite (opcional)

Permite probar la app completa sin un proyecto Firebase real ni credenciales de producción.

Requisitos: Java 11+ para el emulador de Firestore. La CLI se ejecuta con `npx`, sin instalación global.

```powershell
Copy-Item .env.emulator.example .env.emulator
npx firebase-tools emulators:start --only auth,firestore --project demo-comanda-cafe
```

En otra terminal, con el proyecto demo y los emuladores activos:

```powershell
$env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"
$env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
$env:GCLOUD_PROJECT="demo-comanda-cafe"
$env:FIREBASE_PROJECT_ID="demo-comanda-cafe"

npm run seed:emulator
npm run seed
npm run dev:emulator
```

La app queda en `http://localhost:5173` y la consola de los emuladores en `http://127.0.0.1:4000`.

| Cuenta demo | Rol | Contraseña |
| --- | --- | --- |
| `admin@comanda.test` | `ADMIN` | `Comanda123!` |
| `empleado@comanda.test` | `EMPLEADO` | `Comanda123!` |

> Estas cuentas **solo existen en el emulador**. No las crees en producción ni reutilices sus contraseñas. Los datos del emulador se pierden al detenerlo.

---

## Estructura

```text
src/
  components/
    common/       Botones, modal, toasts, stepper, iconos, switch…
    layout/       Header, navegación por rol y layout general.
    orders/       Mesas, categorías, productos, carrito y confirmación.
    kitchen/      Tarjetas de comanda y control de sonido.
    history/      Filtros, tabla y tarjetas del historial.
  config/         Configuración operativa (mesas, límites, sonido).
  constants/      Categorías, roles y estados.
  data/           Catálogo inicial extraído de la carta.
  hooks/          Sesión, carrito, productos, comandas, historial, sonido.
  pages/          Login, Pedidos, Cocina, Historial, Ajustes, 404.
  routes/         Rutas y protección por autenticación/rol.
  services/       Acceso a Firebase separado de la interfaz.
  styles/         Tema y estilos por pantalla.
  utils/          Cálculos, validaciones, fechas, almacenamiento.
  test/           Configuración de Vitest.
public/           Manifest, service worker e íconos PWA.
scripts/          Carga del catálogo con Firebase Admin.
docs/             Configuración, seguridad y operación.
firestore.rules   Reglas de seguridad.
firestore.indexes.json
firebase.json
```

---

## Roles

| Rol | Acceso |
| --- | --- |
| `ADMIN` | Panel de comandas, productos, mesas, reportes y ajustes. También puede tomar pedidos como respaldo. |
| `EMPLEADO` | Toma de pedidos desde el iPhone e historial. |

Los roles viven en `users/{uid}` y **solo un ADMIN puede modificarlos**. Un usuario no puede ascender su propio rol. No existe registro público ni creación de usuarios desde la aplicación.

---

## Datos confirmados y pendientes

Datos confirmados con el negocio:

1. **Cantidad de mesas:** 8. Se configura en `src/config/appConfig.js` (`tables.min` y `tables.max`) y en `firestore.rules`.
2. **Temperatura caliente/frío:** habilitada solo en los productos que la carta original marca con ambos símbolos. La lista explícita está en `src/data/seedProducts.js` y se puede ajustar por producto desde `/ajustes`.
3. **Especial Navidad:** oculto al iniciar; se activa desde `/ajustes`.
4. **Roles:** solo `ADMIN` y `EMPLEADO`.
5. **Nombre visible:** Imagina Cafetería.

Pendientes antes de producción:

1. **Productos con nombre tapado en la fotografía:** no se agregaron. Deben confirmarse antes de incorporarlos.
2. **Credenciales Firebase:** no se incluyen. Se configuran en `.env`.
3. **Usuarios y contraseñas reales:** se crean desde Firebase Console.

El catálogo inicial (41 productos) sí usa los nombres y precios entregados en la carta.

---

## Modelo de datos

### `products/{productId}`

```js
{
  name: 'Latte',
  description: '',
  price: 3200,                 // CLP, entero
  category: 'cafe',            // id de src/constants/categories.js
  available: true,             // se puede pedir hoy
  active: true,                // visible en la carta
  allowsTemperatureSelection: true,
  sortOrder: 3,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### `orders/{orderId}`

El ID del documento es un UUID generado por el cliente para hacer idempotente el envío.

```js
{
  orderNumber: 42,             // correlativo transaccional
  tableNumber: 4,
  items: [{
    productId: 'latte',
    productName: 'Latte',      // copia histórica
    unitPrice: 3200,           // copia histórica
    quantity: 2,
    subtotal: 6400,
    temperature: 'hot',        // o 'cold' o null
    notes: 'sin azúcar'
  }],
  subtotal: 6400,
  total: 6400,
  status: 'PENDING',
  createdAt: Timestamp,        // serverTimestamp
  updatedAt: Timestamp,        // serverTimestamp
  createdBy: 'uid-del-empleado'
}
```

### `users/{uid}`

```js
{
  uid: 'uid-de-authentication',
  name: 'Nombre visible',
  email: 'correo@cafeteria.cl',
  role: 'EMPLEADO',            // EMPLEADO | ADMIN
  active: true
}
```

### `counters/orders`

```js
{ value: 0 }
```

Se incrementa en la misma transacción que crea la comanda. La regla de seguridad exige que `orderNumber` coincida con el contador resultante.

### `settings/menu`

```js
{ christmasEnabled: false, updatedAt: Timestamp }
```

---

## Seguridad y costos

- Reglas de Firestore en `firestore.rules`; no hay acceso anónimo.
- Las comandas son inmutables: el panel ADMIN solo puede cambiar `status` y `updatedAt`.
- Los nombres y precios históricos quedan congelados dentro de cada comanda.
- El historial usa consultas paginadas y el panel de comandas escucha solo comandas activas.
- Se cachean estáticos con service worker y se cargan las pantallas por rutas diferidas.
- Detalle completo: **[docs/SEGURIDAD.md](docs/SEGURIDAD.md)**.
- Operación diaria y mantenimiento: **[docs/OPERACION.md](docs/OPERACION.md)**.

> **Limitación conocida:** las reglas validan estructura, estados, autoría e inmutabilidad, pero Firestore Rules no permite sumar una lista de ítems. El total se calcula en el cliente y se valida contra `subtotal`; la confianza recae en cuentas autenticadas del personal. Para una validación aritmética completa se requeriría Cloud Functions (plan Blaze).

---

## Pruebas

```powershell
npm test
```

Cobertura actual (55 pruebas):

- Cálculo de subtotales y total.
- Creación, fusión y saneamiento de líneas del carrito.
- Validación de cantidades (enteros, 1–20).
- Validación de temperatura obligatoria/opcional.
- Construcción de la comanda con copia de nombre y precio.
- Idempotencia de `persistOrder` (no duplica comandas).
- Asignación del correlativo y creación del contador.
- Rangos de fecha en `America/Santiago` (verano/invierno).
- Componentes de cantidad y tarjeta de producto.
- Roles definitivos `ADMIN`/`EMPLEADO` y rechazo de roles eliminados.
- Configuración de 8 mesas y nombre visible.
- Catálogo de 41 productos, Navidad oculta y lista explícita de temperaturas.

### QA funcional con emuladores

Verificado de punta a punta con Firebase Emulator Suite (Auth + Firestore) y reglas reales:

- Login y redirección por rol para `EMPLEADO` y `ADMIN`.
- Comanda `#0001` (mesa 3): 2 × Espresso caliente con observación + 1 Muffin, total `$6.000`.
- El panel ADMIN recibe la comanda en vivo; `PENDING → PREPARING → READY → DELIVERED`; al entregar sale del tablero y aparece en Reportes.
- Historial del día, filtro por mesa y por fecha; total del día `$6.000`.
- Ajustes: ocultar/mostrar Navidad, marcar Muffin agotado y deshabilitar caliente/frío en Espresso; los cambios se reflejan en pedidos.
- Reglas: acceso anónimo denegado; `EMPLEADO` no puede leer otros usuarios, cambiarse el rol ni cambiar estados; `ADMIN` no puede degradarse a sí mismo; `EMPLEADO` no puede editar ítems; total o correlativo inconsistentes son rechazados sin alterar el contador.
- PWA: manifest con 3 íconos y service worker activo controlando la compilación de producción.

### Verificación responsive manual

Antes de publicar, revisar en:

- iPhone (Safari, 375–430 px): mesa, categorías, tarjetas, carrito, teclado sin zoom (inputs 16 px), botón de carrito sobre la barra inferior, modales tipo hoja.
- PC de cocina (1280–1920 px): tablero de 3 columnas, tarjetas legibles a distancia, menú lateral y sonido.
- Historial: tabla en escritorio (>992 px) y tarjetas en móvil.
- Login: panel lateral en escritorio y formulario apilado en móvil.

Revisión ya realizada en 390×844 (iPhone) y 1024/1120 de escritorio con datos reales del emulador; falta confirmar en hardware físico y en Safari real.

---

## PWA en iPhone

1. Publicar en Firebase Hosting (HTTPS).
2. Abrir la URL en Safari.
3. Compartir → **Añadir a pantalla de inicio**.
4. La app se abre a pantalla completa con el ícono de Imagina Cafetería.

El sonido del panel de comandas requiere una primera interacción con la página (política de reproducción de audio del navegador). El botón **Sonido activado/desactivado** también desbloquea el audio.

---

## Documentación

- [Configuración de Firebase y despliegue](docs/FIREBASE_SETUP.md)
- [Seguridad, roles y reglas](docs/SEGURIDAD.md)
- [Operación diaria y mantenimiento](docs/OPERACION.md)
#   c o m a n d a C a f e t e r i a  
 