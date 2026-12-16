# Configuración de Firebase y despliegue

Guía paso a paso para conectar Imagina Cafetería con un proyecto Firebase real y publicarlo.

---

## 1. Crear el proyecto

1. Entra a <https://console.firebase.google.com>.
2. **Agregar proyecto** → nombre, por ejemplo `comanda-cafe`.
3. Puedes desactivar Google Analytics (no se usa).
4. Mantén el plan **Spark** (gratuito).

### Crear la base de datos Firestore

1. Menú lateral → **Firestore Database** → **Crear base de datos**.
2. Elegir **modo producción** (las reglas del repositorio se encargan del acceso).
3. Elegir una región cercana y **definitiva** (no se puede cambiar después), por ejemplo `southamerica-west1` o `us-central1`.
4. No cargar datos manualmente: se usa el script del paso 6.

### Agregar la app web

1. **Configuración del proyecto** (engranaje) → **Tus apps** → icono **Web** `</>`.
2. Nombre: `Imagina Cafetería Web`. No hace falta Firebase Hosting todavía.
3. Copia los valores de `firebaseConfig`.

---

## 2. Variables de entorno

Copia `.env.example` a `.env`:

```powershell
Copy-Item .env.example .env
```

Completa:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=comanda-cafe.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=comanda-cafe
VITE_FIREBASE_STORAGE_BUCKET=comanda-cafe.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

Notas:

- Los valores `VITE_*` son **públicos por diseño** (se incluyen en el bundle). La seguridad real está en Authentication + reglas de Firestore.
- **Nunca** pongas un service account, contraseña de usuario ni clave privada en variables `VITE_*`.
- `.env` está en `.gitignore`. Reinicia `npm run dev` después de cambiarlo.
- Si falta configuración, la app muestra un aviso y desactiva el formulario de login.

---

## 3. Habilitar Authentication

1. **Authentication** → **Comenzar**.
2. Pestaña **Sign-in method** → habilitar **Correo electrónico/Contraseña**.
3. No habilitar registro público: las cuentas se crean manualmente.

La app usa persistencia local: el iPhone y el PC mantienen la sesión iniciada hasta cerrar sesión o revocar la cuenta.

---

## 4. Publicar reglas e índices

Instala/usa Firebase CLI sin agregarlo como dependencia:

```powershell
npx firebase-tools@latest login
npx firebase-tools@latest use --add
# Selecciona el proyecto comanda-cafe y asígnale el alias "default"
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes
```

- Las reglas están en `firestore.rules`.
- Los índices están en `firestore.indexes.json`.
- La creación de índices puede tardar algunos minutos. Hasta que terminen, el panel de comandas o el filtro por mesa del historial pueden devolver `failed-precondition`.

Si cambias las reglas, vuelve a ejecutar el deploy.

---

## 5. Crear usuarios y roles

### 5.1 Primer administrador (obligatorio)

Como todavía no existe ningún ADMIN, se crea manualmente desde la consola (la consola omite las reglas):

1. **Authentication** → **Users** → **Add user**.
   - Email: por ejemplo `admin@cafeteria.cl`
   - Password: contraseña temporal fuerte.
2. Copia el **UID** del usuario creado.
3. **Firestore Database** → **Iniciar colección** `users`.
4. ID del documento: **exactamente el UID**.
5. Campos:

| Campo | Tipo | Valor |
| --- | --- | --- |
| `uid` | string | el mismo UID |
| `name` | string | Nombre visible |
| `email` | string | correo de la cuenta |
| `role` | string | `ADMIN` |
| `active` | boolean | `true` |
| `createdAt` | timestamp | ahora (opcional) |
| `updatedAt` | timestamp | ahora (opcional) |

6. Abre la app, inicia sesión. Debe entrar al panel de comandas (`/cocina`) con acceso a Ajustes.

### 5.2 Resto del personal

Para cada persona o dispositivo:

1. Authentication → **Add user** (email + contraseña).
2. Copiar el UID.
3. Firestore → `users` → documento con ID = UID y campos `uid`, `name`, `email`, `role`, `active: true`.
4. Rol:
   - `EMPLEADO` para el iPhone de atención.
   - `ADMIN` para el computador de cocina y administración (también puede tomar pedidos como respaldo).

Recomendaciones:

- Una cuenta por rol/dispositivo es aceptable; una cuenta por persona permite auditar `createdBy`.
- No compartas la cuenta ADMIN para la operación diaria.
- Para despedir o retirar acceso: `active: false` (o deshabilitar la cuenta en Authentication). El usuario es expulsado en su siguiente inicio/recarga.
- Para cambiar un rol, edita `users/{uid}.role`; el usuario debe volver a iniciar sesión para que la app cargue el perfil nuevo.
- Nunca modifiques `uid` ni `email` del documento: las reglas lo impiden desde la app.
- Un ADMIN no puede quitarse su propio rol ni desactivarse (protección contra bloqueo accidental).

### 5.3 Probar las reglas

- Sin sesión, abrir `/pedidos` debe redirigir a `/login`.
- Con perfil `EMPLEADO`, `/cocina` y `/ajustes` deben redirigir.
- Con perfil `ADMIN`, `/cocina`, `/ajustes`, `/historial`, `/reportes` y `/pedidos` están disponibles; **Nueva comanda** en el menú lateral abre `/pedidos`.
- Un usuario sin documento en `users` recibe el mensaje “Tu cuenta no tiene un perfil activo”.

---

## 6. Cargar el catálogo inicial

El catálogo vive en `src/data/seedProducts.js` (41 productos de la carta entregada). El script es idempotente: **no sobrescribe productos existentes** salvo que uses `--force`.

### 6.1 Obtener credenciales de administrador

1. Firebase Console → **Configuración del proyecto** → **Cuentas de servicio**.
2. **Generar nueva clave privada** → descarga un JSON.
3. Guárdalo **fuera del repositorio**, por ejemplo `C:\Users\tu-usuario\secrets\comanda-cafe-service-account.json`.
4. Nunca lo subas a Git ni lo compartas por chat.

### 6.2 Ejecutar

PowerShell:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS="C:\Users\tu-usuario\secrets\comanda-cafe-service-account.json"
npm run seed
```

macOS/Linux:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$HOME/secrets/comanda-cafe-service-account.json"
npm run seed
```

El script crea:

- 41 documentos en `products` con IDs estables.
- `counters/orders` con valor `0`.
- `settings/menu` con `christmasEnabled: false` (Especial Navidad oculto inicialmente).

Verifica en Firestore que existan `products`, `counters` y `settings`.

### 6.3 Volver a ejecutar

- `npm run seed` omite productos existentes (no pisa cambios de disponibilidad/precio).
- `npm run seed -- --force` sobrescribe nombre, precio, categoría, disponibilidad y temperatura con el catálogo inicial. Úsalo solo si quieres restaurar la carta base.

La temperatura caliente/frío se carga solo en los productos que la carta original marca con ambos símbolos (lista explícita en `src/data/seedProducts.js`); se puede cambiar por producto en `/ajustes`.

---

## 7. Publicar en Firebase Hosting

```powershell
npx firebase-tools@latest use --add   # si aún no asociaste el proyecto
npm run build
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes,hosting
```

- `firebase.json` publica `dist/`, reescribe todas las rutas a `index.html` (SPA) y fija caché para assets y `sw.js`.
- Firebase entrega HTTPS automáticamente, requisito para la PWA.
- El dominio `https://TU-PROYECTO.web.app` queda autorizado automáticamente en Authentication.
- Si usas un dominio propio, agrégalo en **Authentication → Settings → Authorized domains**.

### Actualizaciones

```powershell
npm test
npm run build
npx firebase-tools@latest deploy --only hosting
```

El service worker usa red primero para navegación; una recarga con conexión obtiene la versión nueva.

---

## 8. Instalar en el iPhone

1. Abrir la URL de Hosting en **Safari** (no Chrome).
2. Compartir → **Añadir a pantalla de inicio**.
3. Abrir desde el ícono. Debe mostrarse a pantalla completa, sin barra de Safari.
4. Iniciar sesión con la cuenta `EMPLEADO`.

El PC de cocina puede usar el navegador directamente o instalar la PWA desde Chrome/Edge.

---

## 9. Problemas frecuentes

| Síntoma | Causa / solución |
| --- | --- |
| Aviso “Firebase no está configurado” | Falta `.env` o alguna variable; reinicia `npm run dev`. |
| `auth/invalid-credential` | Correo/contraseña incorrectos o Email/Password no habilitado. |
| “Tu cuenta no tiene un perfil activo” | No existe `users/{uid}` con el mismo UID, `active` no es `true` o el rol no es válido. |
| `permission-denied` | Reglas no desplegadas, usuario inactivo, perfil sin rol o intento de acción no permitida. |
| `failed-precondition` | Faltan índices: `npx firebase-tools deploy --only firestore:indexes`. |
| El panel de comandas no muestra nada | Revisar que las comandas tengan estados `PENDING/PREPARING/READY`, que el listener esté conectado y las reglas desplegadas. |
| El historial no muestra una comanda | La fecha se interpreta en `America/Santiago`; verifica la fecha y el filtro de mesa. |
| No suena la alerta | El navegador bloquea audio hasta una interacción; toca la pantalla o el botón de sonido. Mantén la pestaña abierta. |
| Error al ejecutar `npm run seed` | Ruta de credenciales incorrecta, proyecto sin Firestore o cuenta de servicio sin permisos. |
| Los cambios de precio no aparecen en comandas antiguas | Es intencional: la comanda guarda copia histórica de nombre y precio. |

---

## 10. Antes de entregar a producción

- [ ] Proyecto Firebase creado y Firestore en modo producción.
- [ ] Reglas e índices desplegados.
- [ ] `.env` completo; `.env` y service account fuera de Git.
- [ ] Primer ADMIN creado y probado.
- [ ] Cuentas ADMIN y EMPLEADO creadas.
- [ ] Catálogo cargado (41 productos) y revisado contra la carta.
- [ ] 8 mesas confirmadas en la app y en las reglas.
- [ ] Temperaturas caliente/frío revisadas contra los símbolos de la carta.
- [ ] Productos con nombre tapado confirmados o descartados (no se inventaron).
- [ ] Prueba real: comanda desde iPhone → aparece en el tablero ADMIN con sonido.
- [ ] Prueba de doble pulsación: solo se crea una comanda.
- [ ] Prueba de estados y columnas del tablero.
- [ ] Prueba de historial por fecha y mesa.
- [ ] Prueba de ocultar Especial Navidad y marcar un producto agotado.
- [ ] PWA instalada en el iPhone desde Hosting.
- [ ] Respaldar credenciales y documentar quién es ADMIN.
