# Operación diaria y mantenimiento

Guía práctica para el personal y para quien administre Imagina Cafetería.

---

## 1. Dispositivos y roles

| Dispositivo | Rol | Uso |
| --- | --- | --- |
| iPhone de atención | `EMPLEADO` | Tomar y enviar comandas en `/pedidos`. |
| PC de cocina | `ADMIN` | Recibir y avanzar comandas en `/cocina`, administrar productos, mesas y reportes. |

Cada dispositivo mantiene la sesión iniciada. El ADMIN cierra sesión desde el menú lateral; el EMPLEADO, desde la cabecera.

---

## 2. Apertura del día

1. Encender el iPhone y el PC.
2. Verificar conexión a Internet en ambos.
3. Abrir Imagina Cafetería.
4. En el PC de cocina, confirmar que el indicador diga **En vivo**.
5. Tocar una vez la pantalla o el botón de sonido para desbloquear el audio del navegador (política de reproducción).
6. Revisar en `/ajustes` si hay productos agotados que deban marcarse.
7. Verificar que la categoría **Especial Navidad** permanezca oculta fuera de la temporada.
8. Hacer una comanda de prueba y confirmar que aparece en el tablero; luego marcarla como entregada.

---

## 3. Tomar una comanda

1. Entrar a **Pedidos**.
2. Elegir la **mesa**. La selección se conserva al recargar.
3. Elegir una categoría.
4. Tocar un producto.
5. Si el producto permite temperatura, elegir **Caliente** o **Frío** (obligatorio).
6. Ajustar la cantidad.
7. Agregar una observación si es necesaria (máximo 140 caracteres).
8. **Agregar** a la comanda.
9. Repetir con los demás productos.
10. Abrir **Ver comanda** y revisar cantidades, observaciones y total.
11. **Revisar y enviar**.
12. Confirmar en el resumen.
13. Verificar el número de comanda en la confirmación.

Después de enviar:

- El carrito queda vacío.
- La mesa sigue seleccionada.
- Se puede tomar otra comanda para la misma mesa de inmediato.

### Varias comandas en una mesa

No se agrupan automáticamente. Si la mesa pide un café primero y un postre después, se envían dos comandas independientes. Cada una tendrá su propio número y estado.

### Si se corta la red o se cierra el resumen

- Si el envío falla, el resumen muestra el error y permite reintentar.
- No cierres la app ni cambies el carrito antes de reintentar: el identificador de envío evita duplicados.
- Si ya no sabes si se envió, revisa el panel de comandas antes de volver a enviar.

### Doble pulsación

El botón queda bloqueado y el envío es idempotente. Aunque se pulse dos veces, se crea una sola comanda.

---

## 4. Panel de comandas (ADMIN)

El panel se organiza en tres columnas: **Pendientes**, **En preparación** y **Listos**. Cada tarjeta muestra:

- Número de comanda y mesa.
- Hora de recepción y tiempo transcurrido.
- Estado y productos con cantidad, temperatura y observaciones.
- Total de la comanda.

Las comandas más antiguas aparecen primero dentro de su columna. Las tarjetas cambian de color de borde a los 8 minutos (ámbar) y 15 minutos (rojo), para priorizar.

### Cambiar estado

1. `PENDING` → **Comenzar preparación**.
2. `PREPARING` → **Marcar como listo**.
3. `READY` → **Marcar como entregado**.

Al marcar **entregado**, la comanda sale del tablero activo y queda en Reportes. Las tarjetas se actualizan en tiempo real en el computador de cocina.

### Columnas

No hay filtros: las tres columnas muestran todas las comandas activas agrupadas por estado. Los contadores indican cuántas hay en cada una.

### Menú lateral

El ADMIN navega entre **Nueva comanda** (abre `/pedidos`), **Comandas**, **Productos**, **Mesas**, **Historial** y **Reportes**. El perfil y el cierre de sesión están al pie del menú.

### Sonido y notificaciones

- Al llegar una comanda nueva: aviso visual + campana + resaltado de la tarjeta.
- No suena por cambios de estado de comandas existentes.
- El interruptor **Sonido activado/desactivado** se recuerda en ese dispositivo.
- Si no suena: toca la pantalla una vez, revisa el volumen del PC y que la pestaña siga abierta.
- El título de la pestaña muestra cuántas comandas nuevas llegaron mientras no la estás mirando.

### Errores al cambiar estado

Si aparece “No se pudo actualizar el estado”, revisar la conexión. El botón se puede volver a pulsar. La operación no afecta ítems ni totales.

---

## 5. Historial

Ruta `/historial`.

- Fecha por defecto: hoy en zona `America/Santiago`.
- Se puede elegir otra fecha y filtrar por mesa.
- Cada página carga 20 comandas; **Cargar más** trae la siguiente página.
- La tabla muestra comanda, mesa, hora, productos, total y estado.
- En móvil se muestran tarjetas.

El “total cargado” corresponde solo a las comandas descargadas hasta ese momento, no al total completo del día si aún hay páginas pendientes.

### Reportes de ventas (solo ADMIN)

Ruta `/reportes`.

- Consulta ventas por **día**, **mes** o **período personalizado** (fecha inicial y final).
- Solo incluye comandas con estado **Entregado** (`DELIVERED`). Pendientes, en preparación y listas no suman.
- Muestra total vendido, cantidad de comandas entregadas, unidades vendidas y productos ordenados de mayor a menor cantidad.
- **Descargar CSV** genera el archivo en el navegador (sin servicios externos), con una fila por producto y las columnas: número de comanda, fecha, hora, mesa, producto, cantidad, precio unitario, subtotal y total de la comanda. Usa `;` como separador y BOM UTF-8 para Excel en español de Chile.

---

## 6. Ajustes de carta y temporada

Ruta `/ajustes` (solo ADMIN).

### Especial Navidad

- Interruptor **Visible en la carta**.
- La categoría comienza **oculta**; se activa solo durante la temporada navideña.
- Al desactivarlo, la categoría desaparece de `/pedidos` en todos los dispositivos.
- Los productos y precios se conservan; se puede reactivar la próxima temporada.
- No es necesario borrar nada.

### Productos

- **En carta:** si se desactiva, el producto no se muestra en la carta.
- **Disponible:** si se desactiva, aparece como **Agotado** y no se puede agregar.
- **Caliente / frío:** habilita la selección de temperatura para ese producto.

Los cambios se sincronizan en tiempo real. Las comandas ya enviadas no cambian.

### Precios y nombres

- Las comandas guardan una copia del nombre y precio al momento de crearlas.
- Cambiar el precio de un producto **no altera comandas antiguas**.
- Los precios se editan desde Firestore Console o ejecutando el catálogo con `--force` (este último restaura también disponibilidad y temperatura; usar con cuidado).
- Para agregar un producto nuevo de forma permanente: agregarlo a `src/data/seedProducts.js` y ejecutar `npm run seed`. También se puede crear el documento manualmente en Firestore con todos los campos requeridos.

### Mesas

La cantidad está confirmada en 8 mesas y se configura en `src/config/appConfig.js`:

```js
tables: { min: 1, max: 8 }
```

Al cambiarla, la interfaz se adapta. Las reglas de Firestore aceptan mesas de 1 a 8; si se modifica el rango, actualizar `firestore.rules` y desplegar.

---

## 7. Usuarios y bajas de personal

- Crear cuentas en Firebase Authentication y su documento en `users/{uid}`.
- Roles: `EMPLEADO`, `ADMIN`.
- Para retirar acceso: `active: false` en el documento y/o deshabilitar la cuenta en Authentication.
- Para cambiar rol: editar `role`; la persona debe volver a iniciar sesión.
- No compartir la cuenta ADMIN para la operación diaria.
- No permitir que el personal modifique sus propios roles: las reglas lo impiden.

Detalle: [FIREBASE_SETUP.md](FIREBASE_SETUP.md).

---

## 8. Costos y uso de Firestore (plan Spark)

Medidas implementadas:

- Productos: una escucha en tiempo real por dispositivo (≈41 documentos, se leen una vez y luego solo cambios).
- Cocina: escucha solo comandas activas (`PENDING`, `PREPARING`, `READY`), con límite de 60 y sin historial.
- Historial: consultas paginadas de 20, solo al abrir o pedir más.
- Sin imágenes pesadas ni descargas de catálogo por cada acción.
- Las comandas entregadas salen del listener de cocina.

Para cuidar la cuota gratuita:

- Cerrar sesión o cerrar la pestaña de cocina al terminar el día evita reconexiones innecesarias.
- No recargar la app repetidamente sin motivo.
- No abrir el historial de fechas antiguas de forma masiva.
- Evitar duplicar dispositivos de cocina innecesarios.
- Revisar el uso en Firebase Console → Firestore → Usage.

La cuota exacta del plan Spark puede cambiar; revisar siempre la página oficial de precios de Firebase.

---

## 9. Mantenimiento técnico

| Tarea | Frecuencia | Cómo |
| --- | --- | --- |
| Revisar reglas desplegadas | Antes de operar y tras cambios | `firebase deploy --only firestore:rules` |
| Revisar índices | Tras cambios de consultas | `firebase deploy --only firestore:indexes` |
| Ejecutar pruebas | Antes de publicar | `npm test` |
| Compilar | Antes de publicar | `npm run build` |
| Publicar | Cuando haya cambios aprobados | `firebase deploy --only hosting` |
| Revisar cuentas activas | Mensual | Authentication + `users` |
| Revisar productos agotados | Diario | `/ajustes` |
| Revisar temporada navideña | Al inicio/fin de temporada | `/ajustes` |
| Respaldo de catálogo | Antes de cambios masivos | Exportar `products` desde Firestore o mantener `seedProducts.js` |
| Respaldar service account | Al configurar | Guardar fuera del repositorio |

### Actualizar la app publicada

```powershell
npm test
npm run build
npx firebase-tools@latest deploy --only hosting
```

Luego recargar en los dispositivos. En iPhone, cerrar y abrir la PWA si el service worker mantiene una versión anterior.

---

## 10. Limitaciones conocidas de esta versión

- **Sin anulación de comandas:** el alcance define solo cuatro estados. Si se envía una comanda por error, coordinar con cocina; se puede marcar como entregada tras anularla operativamente. Agregar un estado `CANCELLED` requiere una siguiente etapa (reglas, filtros, reportes e historial).
- **Sin impresión térmica:** la comanda se muestra en pantalla. No se integró impresora porque no fue solicitada.
- **Sin modo offline explícito:** se requiere conexión para sincronizar. Firestore reintenta, pero no se configuró persistencia offline avanzada.
- **Sin recuperación de contraseña en la app:** administración la restablece desde Firebase Console.
- **Sin gestión de usuarios desde la app:** se realiza en Firebase Console para reducir superficie de ataque y lecturas.
- **Productos con nombre tapado:** no incluidos hasta confirmación.
- **Mesas y temperaturas:** 8 mesas y lista explícita de productos con caliente/frío ya confirmadas; ambas se ajustan en configuración si el negocio cambia.

---

## 11. Contingencia

### No hay conexión

1. Confirmar Wi-Fi/datos.
2. No cerrar la app si hay un envío en curso; esperar el mensaje de error y reintentar.
3. Si la comanda ya se envió, aparecerá en cocina cuando vuelva la conexión.
4. Mantener el registro manual como respaldo hasta restablecer el servicio.

### La app muestra “permission-denied”

1. Verificar que la sesión siga activa.
2. Revisar que `users/{uid}` exista, esté activo y tenga rol.
3. Confirmar que las reglas estén desplegadas.
4. Contactar al administrador técnico.

### La app muestra “Firebase no está configurado”

El `.env` falta o está incompleto. Es un problema de despliegue, no de operación. Contactar al responsable técnico.

### Se envió una comanda equivocada

1. Avisar de inmediato a cocina.
2. Si aún no se preparó, cocina puede dejarla sin avanzar mientras se resuelve.
3. Marcar el estado que corresponda según la operación real.
4. Registrar la incidencia para una futura función de anulación.
