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
- Entre 1 y 40 líneas.
- Primera línea validada en tipos y cantidades (1–20).
- `total` debe ser igual a `subtotal`.
- El `orderNumber` debe coincidir con el contador escrito en la misma transacción mediante `getAfter()`.
- No se permiten campos extra (`hasOnly`).

Actualización:

- Solo ADMIN (panel de comandas).
- Solo pueden cambiar `status` y `updatedAt`.
- `status` debe ser uno de los cuatro estados válidos.
- Cualquier intento de cambiar `items`, `unitPrice`, `productName`, `subtotal`, `total`, `createdBy` o `createdAt` es rechazado.
- No se permite eliminar comandas.

Esto cumple el requisito de conservar precios históricos: una vez creada, la comanda no puede ser reescrita.

### `counters/orders`

- Solo EMPLEADO/ADMIN puede leerlo.
- Se crea únicamente con `{ value: 1 }`.
- Solo puede incrementarse exactamente en 1 y sin agregar campos.
- No se puede borrar.
- La transacción de creación lee el contador y crea la comanda; reglas y Firestore serializan la numeración.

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

1. **Validación aritmética del total:** Firestore Rules no puede iterar y sumar una lista de ítems. Se valida estructura, primera línea, igualdad `total == subtotal` y autoría. Un EMPLEADO autenticado y malicioso podría enviar totales inconsistentes. Mitigación actual: cuentas controladas por el negocio. Si se requiere integridad contable estricta, mover la creación a una Cloud Function (plan Blaze) o a un endpoint servidor.
2. **Validación de todas las líneas:** las reglas validan la primera línea y el tamaño máximo. El cliente valida todas antes de enviar. La inmutabilidad posterior reduce el riesgo.
3. **Sin App Check:** no se configuró atestación de app. Es recomendable activarlo en Firebase (reCAPTCHA v3 para web) antes de crecer, para reducir abuso con la clave web.
4. **Sin roles personalizados de Firebase Auth:** se usan documentos de Firestore para mantener el plan Spark (sin Cloud Functions). Las reglas consultan el perfil en cada operación.
5. **Consola de Firebase:** un ADMIN humano con acceso a la consola puede modificar cualquier dato. La protección es organizacional (cuentas limitadas, 2FA en Google).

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
