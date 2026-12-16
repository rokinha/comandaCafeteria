# Seguridad, roles y reglas de Firestore

Documento de referencia para el líder técnico. Las reglas ejecutables están en `firestore.rules` y deben desplegarse con:

```powershell
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes
```

---

## 1. Modelo de confianza

- **Firebase Authentication** valida identidad con email/contraseña.
- **Firestore** es la fuente de verdad de los roles; la app nunca decide permisos por sí sola.
- Cada operación pasa por reglas del servidor. Ocultar un botón en React es solo UX; la regla es la que protege.
- El perfil `users/{uid}` debe existir, tener `active: true` y un rol válido (`EMPLEADO`, `ADMIN`) para leer o escribir datos.
- Un usuario autenticado **sin perfil activo no puede leer productos, comandas ni configuración**.
- No existe registro público ni pantalla de creación de usuarios: los perfiles se crean desde la consola de Firebase (el primer ADMIN y el resto del personal).

---

## 2. Matriz de permisos

| Recurso | EMPLEADO | ADMIN | Sin sesión / inactivo |
| --- | --- | --- | --- |
| `products` leer | ✅ | ✅ | ❌ |
| `products` escribir | ❌ | ✅ | ❌ |
| `orders` leer | ✅ | ✅ | ❌ |
| `orders` crear | ✅ | ✅ | ❌ |
| `orders` actualizar estado | ❌ | ✅ | ❌ |
| `orders` eliminar | ❌ | ❌ | ❌ |
| `orders` editar ítems/totales | ❌ | ❌ | ❌ |
| `users` leer propio | ✅ | ✅ | ❌ |
| `users` listar / escribir | ❌ | ✅ | ❌ |
| `counters/orders` leer/incrementar | ✅ | ✅ | ❌ |
| `settings/menu` leer | ✅ | ✅ | ❌ |
| `settings/menu` escribir | ❌ | ✅ | ❌ |

> ADMIN actualiza comandas y administra productos, ajustes y perfiles; también puede tomar pedidos como respaldo. EMPLEADO crea comandas y consulta datos, pero no modifica estados ni ajustes.

---

## 3. Reglas por colección

### `products`

- Lectura para cualquier usuario activo.
- Creación/edición solo ADMIN, validando tipos: nombre, descripción, precio entero ≥ 0, categoría, booleanos y `updatedAt == request.time`.
- Eliminación solo ADMIN.
- Los productos no se borran al ocultarlos: se usa `active` (visible en carta) y `available` (agotado).

### `orders`

Creación (EMPLEADO/ADMIN):

- `createdBy` debe ser el UID autenticado.
- Estado inicial obligatorio `PENDING`.
- `createdAt` y `updatedAt` deben ser exactamente `request.time` (server timestamp).
- Mesa entera entre 1 y 8 (confirmado para el salón).
- Entre 1 y **12 líneas**. Firestore Rules admite como máximo 1000 expresiones por evaluación; el límite se aplica igual en la app (`maxItemsPerOrder`), las reglas y la interfaz. Cantidades (unidades) y líneas son conceptos distintos: 5 cafés iguales son 1 línea con cantidad 5.
- **Todas las líneas** (posiciones 0 a 11) se validan con el mismo helper: `productId` de texto no vacío (1–128 caracteres), `productName` de texto no vacío (1–100), `unitPrice` entero ≥ 0, `quantity` entera 1–20, y `subtotal == unitPrice × quantity`. Por el tope de 1000 expresiones, en Rules la validación por línea se concentra en estos campos esenciales; `temperature`, `notes` (texto ≤ 140) y el tipo entero exacto de `subtotal` se validan en JavaScript antes de enviar.
- `total` debe ser igual a `subtotal`, ambos enteros ≥ 0.
- El `orderNumber` debe coincidir con el contador después de la transacción (`getAfter()`), y el contador debe haberse incrementado exactamente en +1 en la misma transacción (o creado en 1 si no existía).
- La comanda debe tener exactamente los 9 campos esperados (se controla el tamaño de claves y se leen todos los campos).
- Limitaciones técnicas: Rules no puede recorrer listas para sumar. Se valida la aritmética básica de cada línea y la igualdad `total == subtotal`, pero no que `subtotal`/`total` sean la suma de todas las líneas ni que `unitPrice`/`productName` coincidan con el catálogo. Por el límite de 1000 expresiones tampoco se rechazan campos extra dentro de cada línea ni se validan temperatura/observaciones en Rules para cada posición. Ver “Limitaciones conocidas”.

Actualización:

- Solo ADMIN (panel de comandas).
- Solo pueden cambiar `status` y `updatedAt`.
- Secuencia estricta: `PENDING → PREPARING → READY → DELIVERED`.
- Se rechazan saltos, retrocesos, auto-transiciones y cualquier cambio cuando el estado actual es `DELIVERED`.
- Cualquier intento de cambiar `items`, `unitPrice`, `productName`, `subtotal`, `total`, `createdBy`, `createdAt`, `orderNumber` o `tableNumber` es rechazado.
- No se permite eliminar comandas.

Esto cumple el requisito de conservar precios históricos: una vez creada, la comanda no puede ser reescrita.

### `counters/orders`

- Solo EMPLEADO/ADMIN puede leerlo.
- Se crea únicamente con `{ value: 1 }` (entero).
- Solo puede incrementarse exactamente en 1, sin cambiar tipos ni agregar campos.
- No se puede borrar.
- La creación de una comanda exige que el contador se haya incrementado en +1 y que `orderNumber` coincida con el nuevo valor; así se impiden correlativos duplicados.
- Limitación: Rules no puede comprobar que un incremento del contador corresponda a una comanda nueva (el ID del documento de comanda no está en la ruta del contador). Un usuario autorizado podría avanzar el contador sin crear comanda, generando saltos en la numeración, pero no duplicados.

### `users`

- Cada usuario puede leer su propio documento; ADMIN puede leer/listar todos.
- Crear/editar solo ADMIN.
- `uid` y `email` son inmutables desde la app.
- Roles válidos: `EMPLEADO`, `ADMIN`.
- Un ADMIN **no puede quitarse su propio rol ni desactivarse**, para evitar dejar el sistema sin administración.
- Un usuario común no puede escribir su documento, por lo que **no puede autoascenderse**.
- Un ADMIN sí puede desactivar a otros usuarios.

### `settings`

- Lectura para usuarios activos.
- Escritura solo ADMIN.

### Denegación por defecto

Toda colección o ruta no declarada queda denegada.

---

## 4. Autenticación y sesión

- Proveedor: email/contraseña.
- Persistencia local en el dispositivo.
- El AuthProvider carga el perfil una vez por inicio de sesión.
- Si el perfil no existe, está inactivo o tiene un rol inválido, se cierra la sesión y se muestra un mensaje.
- Si un ADMIN cambia un rol, el usuario debe volver a iniciar sesión para obtener el nuevo perfil.
- No se almacenan contraseñas en Firestore (las gestiona Firebase Authentication).
- No hay formulario de recuperación de contraseña: administración la restablece desde Firebase Console.

---

## 5. Decisiones de seguridad relevantes

### Clave web de Firebase

La `apiKey` del cliente es pública por diseño. No otorga acceso a datos: las reglas y Authentication son las que protegen. No debe confundirse con una cuenta de servicio.

### Service account

El script de catálogo usa Firebase Admin con una cuenta de servicio. Esa clave **sí es privilegiada**:

- Guardarla fuera del repositorio.
- No incluirla en `.env` del cliente ni en variables `VITE_*`.
- Rotarla si se expone.
- `.gitignore` bloquea `*firebase-adminsdk*.json`, `*serviceAccount*.json`, `*.pem` y `*.key`.

### Doble pulsación y reintentos

- El botón se bloquea con estado y referencia síncrona.
- El ID del documento es un UUID generado antes del envío.
- Si la transacción se reintenta o el usuario pulsa dos veces, el segundo intento encuentra el documento existente y devuelve la comanda original (`duplicate: true`), sin crear otra.
- El contador solo avanza cuando se crea una comanda nueva.

### Fechas

- `createdAt` y `updatedAt` usan `serverTimestamp()` de Firestore.
- El historial consulta por rangos de fecha calculados en `America/Santiago`, incluyendo horario de verano/invierno.
- La fecha del navegador no se usa como fuente de verdad de la comanda.

### Sonido

- El navegador exige interacción del usuario para reproducir audio.
- La campana usa Web Audio API, sin archivos externos.
- Solo suena cuando el listener de Firestore detecta comandas nuevas, no por cambios de estado.

---

## 6. Limitaciones conocidas

1. **Suma de totales no verificable en Rules:** Firestore Rules no permite iterar ni sumar una lista. Se validan todas las líneas (precio entero ≥ 0, cantidad entera 1–20 y `subtotal == unitPrice × quantity`), la igualdad `total == subtotal` y la autoría. Un EMPLEADO autenticado con un cliente manipulado todavía podría: enviar precios distintos al catálogo, elegir un `subtotal`/`total` que no sea la suma de las líneas, o alterar temperatura/observación. Mitigación actual: cuentas controladas por el negocio, validación de cliente y revisión operativa. No se implementaron Cloud Functions ni servidores por la restricción de costo $0 / plan Spark; si se requiere integridad contable estricta, evaluar un backend confiable en una etapa futura.
2. **Límite de 12 líneas y validación simplificada en Rules:** por el tope de 1000 expresiones de Firestore Rules, se admiten hasta 12 líneas distintas por comanda y la validación por línea en Rules se limita a `productId`, `productName`, `unitPrice`, `quantity` y `subtotal == unitPrice × quantity`. La temperatura, las observaciones, el tipo entero exacto de `subtotal`, los largos de observaciones y la ausencia de campos extra en cada línea siguen validándose en JavaScript en el cliente. El límite está coordinado en `appConfig`, validación de cliente, carrito, reglas, UI y pruebas.
3. **Contador sin vínculo inverso:** se impide duplicar correlativos al crear comandas y se limita cada incremento a +1, pero las reglas no pueden verificar que un incremento aislado del contador haya creado una comanda. Pueden producirse saltos de numeración, no duplicados.
4. **Sin App Check:** no se configuró atestación de app. Es recomendable activarlo en Firebase (reCAPTCHA v3 para web) antes de crecer, para reducir abuso con la clave web.
5. **Sin roles personalizados de Firebase Auth:** se usan documentos de Firestore para mantener el plan Spark (sin Cloud Functions). Las reglas consultan el perfil en cada operación.
6. **Consola de Firebase:** un ADMIN humano con acceso a la consola puede modificar cualquier dato. La protección es organizacional (cuentas limitadas, 2FA en Google).

---

## 7. Recomendaciones operativas de seguridad

- Usar contraseñas únicas y fuertes por cuenta; no compartir la cuenta ADMIN.
- Mantener máximo 1–2 administradores.
- Desactivar (`active: false`) o eliminar cuentas de personal que ya no trabaja.
- Revisar periódicamente los documentos de `users` y las cuentas de Authentication.
- No publicar capturas con credenciales ni el archivo de service account.
- Activar 2FA en las cuentas de Google que administran Firebase.
- Desplegar reglas antes de cargar datos reales.
- Probar ambos roles después de cualquier cambio de reglas.
- Si se sospecha exposición de una service account: revocar la clave en Google Cloud y generar otra.

---

## 8. Pruebas de reglas recomendadas (siguiente etapa)

Antes de operar con datos reales, se recomienda agregar pruebas automatizadas de reglas con el emulador de Firestore:

```powershell
npx firebase-tools@latest emulators:start --only firestore
```

Casos mínimos:

- Anónimo no puede leer `orders` ni `products`.
- EMPLEADO crea una comanda válida y no puede cambiar estados.
- ADMIN cambia `status` pero no `items` ni `total`.
- EMPLEADO no puede escribir `users/{otroUid}` ni su propio `role`.
- ADMIN no puede quitarse su propio rol.
- El contador no acepta incrementos mayores a 1.
- El historial y el panel de comandas funcionan con los índices desplegados.

Estas pruebas no están incluidas en esta entrega; se documentan como control pendiente.
