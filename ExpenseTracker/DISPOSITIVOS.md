# Integración de Dispositivos, Cámara y Sensores — ExpenseTracker (React Native)

Este documento detalla la implementación de capacidades nativas del dispositivo en **ExpenseTracker** (React Native + Expo SDK 58) durante el **Sprint 4**: captura y optimización de comprobantes, subida a Cloudinary y bloqueo con autenticación biométrica.

---

## 1. Resumen de Capacidades Implementadas

| Capacidad / Sensor | Librería / Servicio | Uso en la aplicación | Archivo principal |
| :--- | :--- | :--- | :--- |
| **Cámara y Galería** | `expo-image-picker` (`~58.0.10`) | Fotografiar tickets o elegir comprobantes desde la galería al crear o editar un gasto. | `src/hooks/useReceiptPicker.js` |
| **Optimización de Imagen** | `expo-image-manipulator` (`~58.0.16`) | Redimensionar a un máximo de `1200px` de ancho y comprimir en JPEG (calidad `0.6`) antes de subir. | `src/hooks/useReceiptPicker.js` |
| **Almacenamiento de Imágenes** | **Cloudinary** (preset *Unsigned*) | Subir la foto optimizada vía `fetch()` + `FormData`, guardar `receiptUrl` en Firestore y servir miniaturas (`w_200,q_auto`) y detalle (`w_800,q_auto`). | `src/services/cloudinary.js` |
| **Visor con Zoom** | `Animated` + `PanResponder` (RN) | Ampliar el comprobante en pantalla completa mediante pellizco, doble toque, arrastre o botones `+/-`. | `src/screens/ExpenseDetailScreen.js` |
| **Autenticación Biométrica / PIN** | `expo-local-authentication` (`~58.0.3`) | Bloqueo opcional de la app al iniciar y al volver desde segundo plano (`AppState`), persistido en `AsyncStorage`. | `App.js`, `src/components/BiometricLockScreen.js` |

---

## 2. Mediciones Reales de Optimización de Imágenes

### 2.1 Compresión local en el dispositivo (`expo-image-manipulator`)
Medición realizada en dispositivo real (iPhone con Expo Go) al capturar una foto desde `NewExpenseModal.js`:

| Etapa | Ancho | Formato / Calidad | Peso medido | Reducción |
| :--- | :---: | :---: | :---: | :---: |
| **Foto original** | `1290 px` | Original cámara | **502,6 KB** | — |
| **Foto optimizada** | `1200 px` | JPEG (`compress: 0.6`) | **208,4 KB** | **-58,5%** |

### 2.2 Transformaciones en Cloudinary (entrega por URL)
Comparación medida con `curl.exe` sobre la imagen de prueba subida al preset `expense-tracker` (`1024×1024`):

| Versión | Transformación URL | Uso en la app | Peso descargado | Reducción |
| :--- | :--- | :--- | :---: | :---: |
| **Original** | `/image/upload/...` | Respaldo en Media Library | **384,3 KB** (`393.493 B`) | — |
| **Detalle** | `/image/upload/w_800,q_auto/...` | Pantalla `ExpenseDetailScreen` | **96,5 KB** (`98.865 B`) | **-75%** |
| **Miniatura** | `/image/upload/w_200,q_auto/...` | Tarjeta en `ExpensesScreen` | **8,0 KB** (`8.177 B`) | **-98%** |

> **Nota técnica sobre Expo SDK 58:** En SDK 58, `fetch()` global utiliza `expo/fetch` (estándar WinterCG), que no acepta el formato clásico `{ uri, type, name }` en `FormData` (`Unsupported FormDataPart implementation`). Por eso `src/services/cloudinary.js` lee los bytes de la imagen local y envía un objeto compatible con `bytes()`.

---

## 3. Manejo de Permisos

### Cámara y Galería (`expo-image-picker`)
- Se configuran las descripciones en español dentro del plugin de `expo-image-picker` en `app.json` (`cameraPermission`, `photosPermission`, `microphonePermission: false`).
- En `useReceiptPicker.js` se aplica solicitud **just-in-time** con *Pre-Permission Dialog*:
  1. Se consulta `getCameraPermissionsAsync()`. Si ya fue otorgado, abre la cámara directamente sin repetir avisos.
  2. Si `canAskAgain` es `false` o el usuario rechaza el permiso, se muestra una alerta con acceso directo a la **galería** o a los ajustes del sistema mediante `Linking.openSettings()`.

### Biometría / Código del dispositivo (`expo-local-authentication`)
- **Android:** La librería inyecta automáticamente `USE_BIOMETRIC` y `USE_FINGERPRINT` en el manifest.
- **iOS:** Se declara `faceIDPermission` en el plugin de `expo-local-authentication` en `app.json`.
- **Validación previa:** Al activar el switch *"Bloqueo con biometría / PIN"* en `SettingsScreen.js`, se verifica `getEnrolledLevelAsync()` (para evitar activar el bloqueo si el teléfono no tiene huella, rostro ni PIN configurado) y se solicita confirmar la identidad antes de guardar `biometricLock: true` en `AsyncStorage`.

---

## 4. Tabla de Compatibilidad por Plataforma

| Funcionalidad | iPhone (Expo Go — probado) | Android (Expo Go / Emulador) | Simulador iOS | Web |
| :--- | :--- | :--- | :--- | :--- |
| **Cámara (`launchCameraAsync`)** | ✅ Funciona | ✅ Funciona (cámara real o virtual) | ❌ Sin cámara física | ⚠️ Limitado al navegador |
| **Galería y Optimización** | ✅ Funciona | ✅ Funciona | ✅ Funciona | ✅ Selector de archivos |
| **Subida a Cloudinary** | ✅ Funciona | ✅ Funciona | ✅ Funciona | ✅ Funciona (`Blob`) |
| **Biometría / Código** | ⚠️ **Fallback al código del iPhone** *(ver nota)* | ✅ Huella / biometría nativa o PIN | ✅ Simulado (*Features → Face ID / Touch ID*) | ❌ No soportado (deshabilitado en UI) |

> **Limitación de Face ID en Expo Go (iOS):** Apple requiere que `NSFaceIDUsageDescription` esté compilado dentro del binario de la aplicación (`Info.plist`). Como **Expo Go** es una app precompilada genérica, Face ID no está habilitado dentro de Expo Go y `LocalAuthentication.authenticateAsync()` realiza un fallback automático al **código del iPhone** (mientras que Touch ID y el código sí funcionan directamente). En una *development build* o build de producción con el plugin configurado en `app.json`, Face ID funciona de forma nativa.
