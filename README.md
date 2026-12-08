# ExpenseTracker PWA

Aplicación web progresiva (PWA) para el control y seguimiento de gastos personales, desarrollada con React + Vite como parte del Sprint 2 de Programación 3.

🌐 **App publicada:** https://expense-tracker-pwa-lyart.vercel.app/

## 🚀 Inicio rápido

```bash
cd expense-tracker-pwa
npm install
npm run dev      # desarrollo (sin Service Worker)
npm run build    # producción (genera sw.js + workbox)
npm run preview  # preview local de la build (Service Worker activo)
```

## 📦 Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| React | 19.x | UI framework |
| Vite | 8.x | Bundler y dev server |
| React Router DOM | 7.x | Navegación SPA |
| vite-plugin-pwa | 2.x | Service Worker + Workbox |
| @tanstack/react-virtual | latest | Virtualización de listas |

---

## 🛠️ Configuración PWA

### Service Worker (`vite.config.js`)
```js
VitePWA({
  registerType: 'autoUpdate',   // se actualiza sin intervención del usuario
  manifest: false,              // usamos public/manifest.json
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
    runtimeCaching: [/* Google Fonts → CacheFirst 1 año */]
  }
})
```

### SPA Routing en producción

Para que rutas como `/expenses/2` funcionen al recargar, cada plataforma de hosting necesita redirigir `/*` a `index.html`:

**Netlify** — [`expense-tracker-pwa/public/_redirects`](./expense-tracker-pwa/public/_redirects):
```
/* /index.html 200
```

**Vercel** — [`expense-tracker-pwa/vercel.json`](./expense-tracker-pwa/vercel.json):
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

---

## 📊 Informe de Lighthouse

![Informe de Lighthouse en modo Mobile](./expense-tracker-pwa/docs/lighthouse.png)

Auditoría ejecutada con Chrome DevTools en modo **Mobile** sobre la versión publicada (https://expense-tracker-pwa-lyart.vercel.app/):

| Categoría | Puntuación |
|---|:---:|
| ⚡ Performance | **83 / 100** |
| ♿ Accessibility | **100 / 100** |
| ✅ Best Practices | **100 / 100** |
| 🔍 SEO | **100 / 100** |

> **Notas:**
> - Desde Lighthouse 12 ya no existe la categoría "PWA". La instalabilidad se verifica en DevTools → **Application → Manifest** y **Service Workers**.
> - Performance queda por debajo de 100 principalmente por el tamaño del bundle JS principal (~886 kB sin comprimir, ~269 kB gzip). Una mejora posible es dividir el código por ruta con `React.lazy()` + `import()` dinámico.

---

## 📱 Capacidades de la plataforma — whatwebcando.today

Relevamiento realizado en [whatwebcando.today](https://whatwebcando.today/) comparando Android Chrome vs iOS Safari.

### Capacidades disponibles para ExpenseTracker

| API / Capacidad | Android Chrome | iOS Safari | Uso en la app |
|---|:---:|:---:|---|
| Service Workers | ✅ | ✅ | Modo offline y precaching |
| Web App Manifest | ✅ | ✅ | Instalación en pantalla de inicio |
| IndexedDB | ✅ | ✅ | Persistencia de gastos local |
| Local Storage | ✅ | ✅ | Preferencias de usuario y switches |
| Notifications (Push) | ✅ | ✅ (iOS 16.4+) | Recordatorios de gasto |
| Camera / MediaDevices | ✅ | ✅ | Escaneo de recibos |
| Vibration API | ✅ | ❌ | Feedback táctil en acciones |
| Share API (Web Share) | ✅ | ✅ | Compartir resumen de gastos |
| Badging API | ✅ | ✅ (iOS 16.4+) | Badge con cantidad de gastos |
| Background Sync | ✅ | ❌ | Sincronización offline de nuevos gastos |
| Persistent Storage | ✅ | ✅ | Garantizar que el caché no se borre |
| Payment Request API | ✅ | ✅ | Integración de pasarelas de pago |

### Observaciones clave

- **Android Chrome** tiene soporte más amplio: Background Sync y Vibration API permiten mejores experiencias offline y feedback táctil nativo.
- **iOS Safari** ha mejorado significativamente desde iOS 16.4 con soporte para Push Notifications y Badging. Sin embargo, sigue sin soportar Background Sync ni Vibration.
- Para ExpenseTracker, ambas plataformas cubren el **100% de las funcionalidades actuales** (modo offline, instalación PWA standalone, navegación persistente).
- La funcionalidad más relevante para una futura versión sería **Background Sync** para sincronizar gastos creados offline — disponible en Android.

---

## ✨ Bonus implementados (US9)

### 1. TanStack Virtual vs `.map()`
En la pantalla de gastos (`ExpensesScreen` / `ExpenseListScreen`) hay un selector interactivo para alternar entre el renderizado con `.map()` y virtualización con `@tanstack/react-virtual`:
- **`.map()`**: Simple, renderiza todos los elementos en el DOM simultáneamente.
- **`useVirtualizer`**: Renderiza únicamente los elementos visibles en el viewport más un buffer, ideal para listas extensas de cientos o miles de movimientos.

### 2. Transiciones fluidas entre pantallas
Transición suave (`pageFadeSlideIn`) configurada en `MainLayout` y sincronizada con el cambio de ruta de React Router mediante la clave de pathname. Incluye media query para respetar `prefers-reduced-motion`.

### 3. touch-action: manipulation
Propiedad CSS agregada a todos los elementos interactivos (`button`, enlaces, tarjetas interactivas y switches) para eliminar el retraso de 300ms al pulsar en pantallas táctiles y deshabilitar el doble toque de zoom no deseado.

### 4. Iconos vectoriales y diferenciación cromática de categorías
Implementación de iconos SVG vectoriales sin dependencias pesadas e insignias visuales con paleta de color diferenciada para cada rubro (Comida, Transporte, Servicios, Salud, Entretenimiento) y total acumulado al pie de la lista.

---

## 📋 Checklist de validación PWA

- [x] Service Worker registrado y activo (Application → Service Workers en DevTools)
- [x] URL pública con HTTPS: https://expense-tracker-pwa-lyart.vercel.app/
- [x] Banner de instalación en Android/Chrome con prompt diferido
- [x] Instrucciones de instalación manual para iOS Safari
- [x] App abierta en modo standalone (sin barra del navegador)
- [x] App funciona completamente offline con navegación reactiva
- [x] Rutas profundas (`/expenses/:id`) funcionan al recargar online y offline
- [x] Auditoría Lighthouse (Mobile) documentada con captura real
