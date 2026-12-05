# Dispositivos, Cámara y Sensores — ExpenseTracker

Documentación del **Sprint 4** sobre el proyecto **React Native + Expo SDK 58**.

---

## 1. Cámara y comprobantes

### Librería elegida y por qué
Usamos **`expo-image-picker`** (`launchCameraAsync()` y `launchImageLibraryAsync()`) encapsulada en el hook `src/hooks/useReceiptPicker.js`.

* **¿Necesito simplemente una foto o necesito controlar el proceso de captura?**  
  Solo necesitamos obtener la foto del ticket para adjuntarla al gasto (no requerimos overlays personalizados ni lectura continua en vivo). Por eso delegar la captura en la cámara nativa del sistema con `expo-image-picker` es más simple, estable y familiar para la persona usuaria que construir una cámara desde cero con `expo-camera`.

### Gestión de permisos
* Los textos de permiso en español están configurados en `app.json`.
* **Cuándo se piden:** Recién cuando la persona toca **Cámara** en el formulario de carga (nunca al abrir la app).
* **Qué ve la persona usuaria:** Antes de disparar el diálogo nativo del sistema (`requestCameraPermissionsAsync()`), mostramos un **Pre-Permission Dialog** propio explicando que necesitamos la cámara para fotografiar el comprobante.
* **Si rechaza el permiso o cancela:** La app no se rompe. Si el permiso está bloqueado, se muestra un aviso con dos salidas claras: **Usar galería** o **Abrir ajustes** (`Linking.openSettings()`). Si cancela la foto, puede seguir cargando el gasto sin comprobante.

> **Evidencia visual (Permisos):**  
> *(Agregar acá las capturas de `assets/` cuando estén listas)*  
> - Diálogo previo y permiso de cámara: `./assets/s4-permiso-camara.png`  
> - Aviso si el permiso fue rechazado: `./assets/s4-permiso-rechazado.png`

### Optimización local de la imagen
Antes de previsualizar o subir, `useReceiptPicker.js` procesa la foto con **`expo-image-manipulator`**:
* Redimensiona **solo si el ancho supera `1200 px`** (si la imagen es más chica, no se agranda).
* Convierte a **JPEG** con compresión **`0.6`**.

**Medición real en iPhone (Expo Go):**
* **Original de cámara:** `1290 px` — **502,6 KB**
* **Optimizada (`1200 px`, JPEG 0.6):** `1200 px` — **208,4 KB** (**58,5% menos peso** antes de subir)

### Subida a Cloudinary y relación con Firestore
1. Al tocar **Guardar gasto**, si hay comprobante adjunto, `NewExpenseModal.js` muestra `"Subiendo comprobante..."`, deshabilita los botones y llama a `uploadReceipt()` en `src/services/cloudinary.js`.
2. `cloudinary.js` arma un `FormData` con el archivo y el preset *unsigned* (`expense-tracker`), hace un `POST` a Cloudinary y devuelve `secure_url` (sin usar API Key ni API Secret en el cliente).
3. Recién con la `secure_url`, se llama a `addExpense()` / `updateExpense()`, guardando **solo la URL** en el campo `receiptUrl` de Firestore (nunca la imagen ni su base64). Los gastos sin comprobante (o creados en el Sprint 3) tienen `receiptUrl: null`.
4. Para mostrar las imágenes sin desperdiciar datos, `cloudinary.js` aplica transformaciones en la URL:
   * **Listado (`w_200,q_auto`):** en una imagen de `384,3 KB` baja a **8,0 KB** (**98% menos**).
   * **Detalle (`w_800,q_auto`):** baja a **96,5 KB** (**75% menos**) y al tocarla se abre un visor con zoom.

### Qué pasa si se guarda sin conexión
A diferencia de Firestore (`addDoc` con Optimistic UI), **Cloudinary necesita conexión a internet** para recibir el archivo y devolver la URL.  
Por eso esperamos a `uploadReceipt()` antes de guardar en Firestore. Si falla por falta de red, la app no se queda colgada: avisa al usuario y ofrece **Reintentar luego** o **Guardar sin comprobante** para no perder el registro del gasto.

> **Evidencia visual (Flujo completo):**  
> *(Agregar acá el video corto o GIF: foto → guardado → visible en detalle)*  
> - Flujo completo de comprobante: `./assets/s4-flujo-comprobante.gif`

---

## 2. Sensor: Bloqueo biométrico / PIN

### Qué sensor se eligió y para qué se usa
Elegimos el **sensor biométrico / autenticación del dispositivo** (Face ID, huella digital o PIN/código del sistema) para ofrecer un **bloqueo de privacidad opcional**.  
Se activa desde **Ajustes** (persistido en `AsyncStorage`) y protege la información financiera pidiendo validar la identidad al abrir la app o al volver desde segundo plano.

### Librería utilizada y encapsulamiento
* Usamos **`expo-local-authentication`**, encapsulada en el servicio **`src/services/biometrics.js`** (`isBiometricConfigured()` y `authenticateWithBiometrics()`), de modo que `App.js` y `SettingsScreen.js` no llaman a la API nativa directamente.
* Se eligió porque ofrece una interfaz unificada para iOS y Android con *fallback* automático al PIN del teléfono si falla o no hay biometría.

### Permisos y verificación previa
* **iOS:** Declara `NSFaceIDUsageDescription` (`faceIDPermission`) en `app.json`. El sistema pide permiso la primera vez que se intenta usar Face ID.
* **Android:** Los permisos biométricos se agregan automáticamente con el módulo.
* **Validación antes de activar:** En Ajustes, la app llama a `isBiometricConfigured()` (`getEnrolledLevelAsync()`) antes de activar el switch para confirmar que el dispositivo tenga algún método de seguridad configurado.

### Tabla de compatibilidad

| Plataforma / Entorno | Estado | Observaciones |
| --- | --- | --- |
| **iPhone (Expo Go)** | Funciona parcialmente | Face ID está restringido por Apple dentro de Expo Go, por lo que hace *fallback* automático al **código del iPhone**. En una *development build* usa Face ID directo. |
| **Android (Expo Go / Físico)** | Funciona | Huella digital / biometría y PIN del sistema funcionan directamente. |
| **Simulador iOS** | Funciona | Permite probar Face ID / Touch ID simulado desde el menú *Features*. |
| **Web (Navegador)** | No funciona | `expo-local-authentication` no tiene soporte web; el switch avisa que solo está disponible en móvil. |

### Qué pasa si el sensor no está disponible o se rechaza
* **No disponible / sin PIN configurado:** En Ajustes se muestra un aviso claro (*"Seguridad no configurada"*) y el bloqueo no se activa; en Web se informa que no está disponible, sin romper la app.
* **Autenticación cancelada o fallida:** La app permanece protegida detrás de `BiometricLockScreen.js` con un mensaje claro y el botón **Desbloquear** para reintentar.

### ¿Se podría implementar en la PWA?
Sí, usando la **Web Authentication API (WebAuthn / Passkeys)** o la *Credential Management API* del navegador, aunque con diferencias importantes frente a React Native:
* En la PWA depende de que el navegador y el sistema operativo soporten autenticadores de plataforma (Windows Hello, Touch ID en Safari/Chrome), requiere contexto seguro (**HTTPS**) y un flujo de registro/verificación de credenciales criptográficas, mientras que en React Native `expo-local-authentication` delega la verificación local directamente al sistema operativo en pocas líneas.

> **Evidencia visual (Sensor funcionando):**  
> *(Agregar acá las capturas o video corto del bloqueo en el teléfono)*  
> - Bloqueo en dispositivo real: `./assets/s4-sensor-bloqueo.png`
