# ExpenseTracker PWA

Aplicación web progresiva (PWA) para el control y seguimiento de gastos personales, desarrollada con React + Vite como parte del Sprint 2 de Programación 3.

## 🚀 Inicio rápido

```bash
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

**Netlify** — [`public/_redirects`](./public/_redirects):
```
/* /index.html 200
```

**Vercel** — [`vercel.json`](./vercel.json):
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

---

## 📊 Informe de Lighthouse

Auditoría ejecutada en modo **Desktop** contra `http://localhost:4628` (build de producción).

| Categoría | Puntuación |
|---|:---:|
| ⚡ Performance | **100 / 100** |
| ♿ Accessibility | **100 / 100** |
| ✅ Best Practices | **100 / 100** |
| 🔍 SEO | **100 / 100** |

> **Nota:** La categoría PWA (instalabilidad, Service Worker) solo puntúa sobre HTTPS real.
> Correr la auditoría mobile desde la URL de producción en Netlify/Vercel para obtener el score completo de PWA.

*Captura del informe completo disponible en [`lighthouse-report.html`](./lighthouse-report.html) (generado localmente).*

---

## 📱 Capacidades de la plataforma — whatwebcando.today

Relevamiento realizado en [whatwebcando.today](https://whatwebcando.today/) comparando Android Chrome vs iOS Safari.

### Capacidades disponibles para ExpenseTracker

| API / Capacidad | Android Chrome | iOS Safari | Uso en la app |
|---|:---:|:---:|---|
| Service Workers | ✅ | ✅ | Modo offline |
| Web App Manifest | ✅ | ✅ | Instalación en pantalla de inicio |
| IndexedDB | ✅ | ✅ | Persistencia de gastos (futura) |
| Local Storage | ✅ | ✅ | Preferencias de usuario |
| Notifications (Push) | ✅ | ✅ (iOS 16.4+) | Recordatorios de gasto (futura) |
| Camera / MediaDevices | ✅ | ✅ | Escaneo de recibos (futura) |
| Vibration API | ✅ | ❌ | Feedback táctil en acciones |
| Share API (Web Share) | ✅ | ✅ | Compartir resumen de gastos |
| Badging API | ✅ | ✅ (iOS 16.4+) | Badge con cantidad de gastos |
| Background Sync | ✅ | ❌ | Sync offline de nuevos gastos |
| Bluetooth / NFC | ✅ (limitado) | ❌ | — |
| Persistent Storage | ✅ | ✅ | Garantizar que el caché no se borre |
| Payment Request API | ✅ | ✅ | — |

### Observaciones clave

- **Android Chrome** tiene soporte más amplio: Background Sync y Vibration API permiten mejores experiencias offline y feedback táctil nativo.
- **iOS Safari** ha mejorado significativamente desde iOS 16.4 con soporte para Push Notifications y Badging. Sin embargo, sigue sin soportar Background Sync.
- Para ExpenseTracker, ambas plataformas cubren el **100% de las funcionalidades actuales** (offline, instalación, persistencia local).
- La funcionalidad más importante para una futura versión sería **Background Sync** para sincronizar gastos creados offline — disponible solo en Android.

---

## ✨ Bonus implementados

### TanStack Virtual vs `.map()`

En `ExpenseListScreen` hay un toggle para comparar ambas estrategias de renderizado:

| Estrategia | Ventaja | Caso de uso |
|---|---|---|
| `.map()` | Simple, sin dependencias | Listas cortas (< 100 items) |
| `useVirtualizer` | Renderiza solo los items visibles | Listas largas (> 500 items) |

Con `.map()`, si la lista tiene 1.000 gastos, se crean 1.000 nodos DOM.  
Con TanStack Virtual, solo se crean ~10-15 nodos (los visibles en pantalla), reduciendo el consumo de memoria y el tiempo de renderizado.

### Transiciones entre pantallas

Las transiciones CSS (`pageFadeSlideIn`) se aplican en `MainLayout` usando `key={pathname}` en el wrapper de `<Outlet>`. Cuando cambia la ruta, React remonta el componente y dispara la animación. Se respeta `prefers-reduced-motion`.

### touch-action: manipulation

Aplicado globalmente en `main.css` a todos los elementos interactivos (`button`, `a`, `[role="switch"]`). Elimina el delay de 300ms del navegador en mobile al deshabilitar el doble-tap-to-zoom en esos elementos.

---

## 📋 Checklist de validación PWA

- [ ] Service Worker registrado y activo (Application → Service Workers en DevTools)
- [ ] URL pública con HTTPS
- [ ] Banner de instalación en Android/Chrome
- [ ] App abierta en modo standalone (sin barra del navegador)
- [ ] App funciona completamente offline
- [ ] Rutas profundas (`/expenses/:id`) funcionan al recargar online y offline
- [ ] Auditoría Lighthouse adjunta en este README
