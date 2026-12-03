# Dispositivos, Cámara y Sensores — ExpenseTracker

Resumen de las funciones del dispositivo implementadas en el **Sprint 4** (React Native + Expo SDK 58).

---

## 1. Qué implementamos

* **Cámara y Galería (`expo-image-picker`):** Permite sacar una foto o elegir una imagen de la galería al cargar o editar un gasto (`src/hooks/useReceiptPicker.js`).
* **Optimización de imágenes (`expo-image-manipulator`):** Reduce el tamaño de la foto a un máximo de `1200 px` de ancho y la comprime en JPEG (calidad `0.6`) antes de subirla.
* **Subida a Cloudinary (`src/services/cloudinary.js`):** Sube la imagen optimizada usando `fetch()` y `FormData` (al preset *Unsigned* `expense-tracker`) y guarda la URL pública en Firestore (`receiptUrl`).
* **Visor con zoom (`src/screens/ExpenseDetailScreen.js`):** Al tocar el comprobante en el detalle, se abre en pantalla completa con zoom por pellizco, doble toque o botones `+/-`.
* **Bloqueo biométrico / PIN (`expo-local-authentication`):** Se activa desde **Ajustes** (guardado en `AsyncStorage`) y bloquea la app al abrirla o al volver de segundo plano (`App.js` y `src/components/BiometricLockScreen.js`).

---

## 2. Mediciones de optimización de imágenes

### Compresión en el teléfono (prueba real en iPhone con Expo Go)
* **Original de cámara:** `1290 px` — **502,6 KB**
* **Optimizada (`1200 px`, JPEG 0.6):** `1200 px` — **208,4 KB** (**58,5% menos peso** antes de subir)

### Transformaciones en Cloudinary (imagen de prueba `1024×1024`)
* **Original:** **384,3 KB**
* **Detalle (`w_800,q_auto`):** **96,5 KB** (**75% menos**)
* **Miniatura en listado (`w_200,q_auto`):** **8,0 KB** (**98% menos**)

> **Nota técnica:** En Expo SDK 58, `fetch()` usa `expo/fetch`, que no acepta el formato antiguo `{ uri, type, name }` en `FormData`. Por eso `cloudinary.js` lee los bytes de la imagen local y los envía directamente.

---

## 3. Permisos

* **Cámara y Galería:** Los mensajes en español están declarados en `app.json`. La app pide el permiso recién cuando el usuario toca el botón de cámara, explica para qué lo necesita y, si está bloqueado (`canAskAgain: false`), ofrece usar la galería o abrir los ajustes del teléfono (`Linking.openSettings()`).
* **Biometría / PIN:** En Android los permisos se agregan automáticamente y en iOS se declara `faceIDPermission` en `app.json`. Antes de activar el bloqueo en Ajustes, la app verifica que el teléfono tenga huella, rostro o PIN configurado (`getEnrolledLevelAsync()`).

---

## 4. Compatibilidad por plataforma

* **iPhone (Expo Go — probado):** Cámara, galería, optimización, subida a Cloudinary, visor con zoom y bloqueo funcionan bien. En Expo Go, Face ID no está habilitado por Apple, así que hace *fallback* automático al **código del iPhone** (en una *development build* sí usa Face ID directo).
* **Android (Expo Go / Emulador):** Cámara, galería, Cloudinary y huella digital / biometría funcionan directamente.
* **Simulador iOS:** No tiene cámara física (falla `launchCameraAsync`), pero permite probar galería y biometría simulada.
* **Web:** No soporta `expo-local-authentication` (el bloqueo queda deshabilitado en web); la subida de archivos funciona con `Blob`.
