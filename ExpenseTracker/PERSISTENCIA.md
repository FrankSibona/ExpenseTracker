# Persistencia y Sincronización en Tiempo Real — ExpenseTracker (React Native)

Este documento describe cómo se implementó la arquitectura de persistencia por capas, el patrón de hidratación local con `AsyncStorage` y la sincronización en tiempo real y offline-first con **Cloud Firestore** en la versión móvil (React Native + Expo) durante el **Sprint 3**.

---

## 1. Arquitectura de Persistencia por Capas: ¿Qué se guarda dónde y por qué?

Siguiendo la arquitectura de persistencia por capas vista en clase, dividimos el almacenamiento según la naturaleza, el alcance y las necesidades de sincronización de cada dato:

| Capa | Tecnología en React Native | Datos almacenados | Clave / Colección | Justificación |
| :--- | :--- | :--- | :--- | :--- |
| **Capa 1: Almacenamiento Clave-Valor Local** | `AsyncStorage` (`@react-native-async-storage/async-storage`) | **Ajustes de la aplicación** (`notifications`, `darkMode`) | `@expensetracker/settings` | Son preferencias livianas y propias del dispositivo actual (por ejemplo, activar notificaciones o el modo oscuro en el teléfono sin forzar ese mismo ajuste en la computadora). Se leen y escriben localmente sin necesidad de red. |
| **Capa 2: Base de Datos en la Nube (BaaS)** | **Cloud Firestore** (`firebase/firestore`) | **Gastos registrados** (`title`, `amount`, `category`, `notes`, `createdAt`) | Colección `expenses` | Son los datos principales del dominio. Deben sobrevivir a la desinstalación o cambio de teléfono y **compartirse en tiempo real** entre la app móvil (React Native) y la aplicación web (PWA). |

> **Nota sobre el modelo de datos:** En Firestore solo se persisten los datos propios del gasto (`title`, `amount` como número, `category`, `notes` y `createdAt`). Los detalles visuales de cada categoría (colores e íconos) no se duplican en la base de datos, sino que se resuelven en la interfaz a partir del catálogo local en `src/data/categories.js`.

---

## 2. Hidratación Local y el Rol de la Bandera `isLoaded`

### Implementación del patrón de dos `useEffect`
En `src/context/ExpensesContext.js` implementamos la hidratación y persistencia en dos pasos separados:

1. **Efecto de Hidratación (al montar el Provider):**
   Lee de manera asíncrona (`await AsyncStorage.getItem(SETTINGS_STORAGE_KEY)`), deserializa el JSON con `JSON.parse()` dentro de un bloque `try/catch`, actualiza el estado en memoria y, en el bloque `finally`, marca `setIsSettingsLoaded(true)`.
2. **Efecto de Persistencia (ante cambios de estado):**
   Observa los cambios en el estado y escribe en `AsyncStorage` con `JSON.stringify()`, **pero solo si la hidratación ya finalizó**:

```javascript
useEffect(() => {
    if (!isSettingsLoaded) return; // Bloquea el guardado prematuro durante la hidratación

    async function persistSettings() {
        try {
            await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            console.error('[ExpensesContext] Error al guardar ajustes en AsyncStorage:', error);
        }
    }

    persistSettings();
}, [settings, isSettingsLoaded]);
```

### ¿Para qué sirve `isLoaded` y qué ocurre si no lo controlamos?
En el código combinamos el estado de carga local y remoto en una única bandera expuesta por el Context:

```javascript
const isLoaded = isExpensesLoaded && isSettingsLoaded;
```

Esta bandera cumple dos funciones críticas:
1. **Evitar la pérdida de datos por condición de carrera (el error más común):**
   Cuando el `ExpensesProvider` se monta por primera vez, el estado en memoria arranca con su valor inicial por defecto (por ejemplo, `expenses = []`). Como `AsyncStorage.getItem()` es **asíncrono**, la lectura tarda unos milisegundos en resolverse. Si el `useEffect` de guardado no verificara `if (!isLoaded) return;`, se ejecutaría inmediatamente en el primer render y guardaría `[]` en `AsyncStorage` **antes** de que termine la lectura inicial, **sobreescribiendo y borrando todos los datos guardados del usuario**.
2. **Feedback visual durante la carga inicial:**
   En `App.js`, mientras `isLoaded` es `false`, se muestra un `<ActivityIndicator size="large" />` para evitar que la persona usuaria vea un parpadeo de lista vacía antes de que los datos se hidraten.

### ¿Por qué en React Native (`AsyncStorage`) no se puede usar `useState(() => leerGastos())` como en la PWA (`localStorage`)?
- En la **PWA**, `localStorage.getItem()` es **síncrono**: devuelve el string inmediatamente en el mismo ciclo de ejecución, por lo que se puede pasar una función inicializadora a `useState(() => ...)` y arrancar el primer render con los datos ya cargados.
- En **React Native**, `AsyncStorage.getItem()` es **asíncrono** (no bloquea el hilo principal de UI) y devuelve una **`Promise`**. Si pasáramos una función `async` a `useState`, el estado inicial sería un objeto `Promise` en lugar del arreglo de gastos. Por eso en React Native es obligatorio iniciar el estado con un valor por defecto, hidratarlo dentro de un `useEffect` y proteger la escritura con `isLoaded`.

---

## 3. Conexión a Cloud Firestore y Sincronización en Tiempo Real

### Inicialización del SDK (`src/services/firebase.js`)
La configuración de Firebase se lee exclusivamente desde variables de entorno con el prefijo `EXPO_PUBLIC_` definidas en `.env` (archivo ignorado en `.gitignore`, dejando `.env.example` versionado como plantilla):

```javascript
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
```

### Lectura en tiempo real con `onSnapshot()`
Dentro de `ExpensesContext.js`, nos suscribimos a la colección `expenses` ordenada por fecha de creación descendente (`orderBy('createdAt', 'desc')`):

```javascript
const q = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));

unsubscribe = onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((docSnap) => {
        const data = docSnap.data({ serverTimestamps: 'estimate' });
        // ...
    });
    setExpenses(items);
    setIsExpensesLoaded(true);
});
```

- **Suscripción reactiva y limpieza:** Cada vez que se crea o elimina un gasto desde el teléfono o desde la PWA, Firestore dispara el callback de `onSnapshot()` y actualiza `expenses` automáticamente sin recargar la pantalla. Al desmontar el Provider, se invoca `unsubscribe()`.
- **Estimación de `serverTimestamp` (`{ serverTimestamps: 'estimate' }`):** Cuando se crea un documento con `serverTimestamp()`, el valor real lo asigna el servidor de Firebase. Mientras la escritura está pendiente (especialmente sin conexión), ese campo valdría `null`. Al leer con `{ serverTimestamps: 'estimate' }`, Firestore provee una marca de tiempo estimada local para que el gasto tenga fecha válida y mantenga su orden en la lista inmediatamente.

### Alta con Optimistic UI (`addDoc` sin `await`) y Baja (`deleteDoc`)
- **Alta (`addExpense`):** Se invoca `addDoc(collection(db, 'expenses'), { title, amount, category, notes, createdAt: serverTimestamp() })` **sin esperar con `await`** a que la promesa se resuelva para cerrar el modal.
  - *¿Por qué?* En modo offline, la promesa de `addDoc()` no se resuelve hasta que vuelve la conexión y el servidor confirma la escritura. Al no bloquear con `await`, el formulario se cierra al instante y `onSnapshot()` emite inmediatamente el nuevo documento desde la caché local (**Optimistic UI**).
- **Baja (`removeExpense`):** Se invoca `deleteDoc(doc(db, 'expenses', String(id)))` tras confirmar mediante `Alert.alert()` en `ExpenseDetailScreen.js`.

---

## 4. Resultados de las Pruebas Sin Conexión (US #6 — `#per-s3-us6`)

Se ejecutaron las **cuatro pruebas de comportamiento offline** tanto en la aplicación móvil (**React Native con Expo Go**) como en la aplicación web (**PWA**):

| # | Prueba | React Native (Modo avión) | PWA (DevTools → Offline) |
| :-: | :--- | :--- | :--- |
| **1** | **Sin conexión, crear un gasto. ¿Aparece en el listado?** | **Sí.** Al guardar en Modo Avión, el modal se cierra al instante (porque no esperamos el `await` de `addDoc`) y `onSnapshot()` muestra el gasto inmediatamente desde la caché en memoria con el indicador `"Pendiente sync"` (`hasPendingWrites: true`). | **Sí.** Con DevTools en modo *Offline*, el gasto se agrega a la caché local (`IndexedDB`), aparece al instante en el listado y actualiza el total acumulado del inicio. |
| **2** | **Volver a conectar. ¿Aparece en Firestore Console y en la otra app?** | **Sí (✓).** Al desactivar el Modo Avión, Firestore vacía su *Sync Queue* automáticamente: el badge `"Pendiente sync"` desaparece (`hasPendingWrites: false`) y el documento aparece en Firestore Console y en la PWA sin recargar. | **Sí (✓).** Al desactivar el modo *Offline* en DevTools, Firestore sincroniza el documento pendiente con la nube y aparece en tiempo real en la app móvil y en Firestore Console. |
| **3** | **Sin conexión, crear un gasto, cerrar la app y volver a abrirla con conexión. ¿Se conservó?** | **No se conservó (✗).** Al cerrar la app desde el selector de aplicaciones antes de que vuelva internet, el gasto pendiente de sincronizar **se pierde**. | **Sí se conservó (✓).** Al cerrar la pestaña o la PWA instalada estando sin conexión y volver a abrirla con conexión, el gasto sigue ahí y se sincroniza con Firestore. |
| **4** | **Sin conexión, abrir la app desde cero. ¿Se ven los gastos?** | **No se ven (✗).** Al abrir la app desde cero en Modo Avión, la caché en memoria arranca vacía y, al no poder conectarse a Firestore, la lista de gastos aparece vacía (los ajustes sí se ven porque viven en `AsyncStorage`). | **Sí se ven (✓).** Al recargar o abrir la PWA desde cero en modo *Offline*, `onSnapshot()` lee los documentos previamente cacheados en `IndexedDB` y muestra todo el listado de gastos. |

### ¿Por qué la Prueba #3 (y la Prueba #4) dan resultados distintos en React Native y en la PWA?

La diferencia se debe a **dónde almacena el SDK de Firebase su caché offline y su cola de sincronización (*Sync Queue*) en cada plataforma**:

1. **En la PWA (`persistentLocalCache({})` sobre `IndexedDB`):**
   El navegador web cuenta con `IndexedDB`, una base de datos persistente en disco. Al inicializar Firestore con `initializeFirestore(app, { localCache: persistentLocalCache({}) })`, tanto los documentos leídos como la cola de escrituras pendientes (*Sync Queue*) se guardan en el disco del dispositivo. Si el usuario crea un gasto sin conexión y cierra la pestaña o la PWA, ese gasto queda persistido en `IndexedDB`; al volver a abrir la app con internet, Firestore retoma la cola pendiente desde el disco y la sube al servidor.
2. **En React Native con el SDK JS de Firebase (`getFirestore(app)` en memoria RAM):**
   El entorno de ejecución de React Native no posee la API `IndexedDB` del navegador, por lo que el SDK web de Firebase utiliza por defecto `memoryLocalCache()` (**caché en memoria RAM**). Mientras la aplicación permanece abierta (o en segundo plano sin ser destruida), la caché y la *Sync Queue* funcionan sin conexión y sincronizan apenas vuelve internet (Pruebas #1 y #2). Sin embargo, si la persona usuaria **cierra completamente la app desde el selector de aplicaciones** estando sin conexión, el sistema operativo libera la memoria RAM del proceso: la *Sync Queue* en memoria se destruye antes de llegar al servidor (Prueba #3), y al abrir la app desde cero en Modo Avión no hay una base local en disco desde la cual hidratar los gastos (Prueba #4).

### Visualización de la Sync Queue con `doc.metadata.hasPendingWrites`
Siguiendo la recomendación de la US #6, en `src/context/ExpensesContext.js` activamos `{ includeMetadataChanges: true }` en `onSnapshot()` y leemos `docSnap.metadata.hasPendingWrites` en cada documento:
- Cuando un gasto se crea sin conexión, `hasPendingWrites` vale `true` y la tarjeta (`ExpenseItem.js`) muestra la etiqueta **`"Pendiente sync"`** (y en el detalle se indica *"Pendiente de sincronizar (Offline)"*).
- Apenas regresa la conexión y el servidor confirma la escritura, Firestore dispara nuevamente el snapshot con `hasPendingWrites: false` y la etiqueta desaparece automáticamente.

### Evidencia visual: Capturas de las 4 pruebas y Video / GIF en tiempo real

> *(Coloca tus archivos de imagen/GIF en la carpeta `assets/` con estos nombres o actualiza las rutas aquí debajo)*

- **Prueba #1 — Gasto creado sin conexión (Modo Avión / Offline):**
  `![Prueba 1 - Alta sin conexión](./assets/us6-prueba1-offline.png)`
- **Prueba #2 — Reconexión y aparición en Firestore Console y en la otra app:**
  `![Prueba 2 - Sincronización al reconectar](./assets/us6-prueba2-reconexion.png)`
- **Prueba #3 — Crear sin conexión, cerrar la app y reabrir con conexión (RN vs PWA):**
  `![Prueba 3 - Cierre sin conexión](./assets/us6-prueba3-cierre-offline.png)`
- **Prueba #4 — Abrir la app desde cero sin conexión (RN vs PWA):**
  `![Prueba 4 - Apertura desde cero offline](./assets/us6-prueba4-arranque-offline.png)`
- **Video corto / GIF — Ambas apps abiertas a la vez sincronizando en tiempo real:**
  `![Sincronización en tiempo real entre React Native y PWA](./assets/us6-tiempo-real.gif)`

---

## 5. Tabla Comparativa: React Native (Expo) vs. PWA (React + Vite)

| Concepto / Característica | React Native (Expo) | PWA (React + Vite) |
| :--- | :--- | :--- |
| **Almacenamiento local (Capa 1: Ajustes)** | `AsyncStorage` (**asíncrono**, basado en promesas) | `localStorage` (**síncrono**, bloqueante) |
| **Hidratación inicial de ajustes** | `useEffect` al montar + bandera `isLoaded` y `<ActivityIndicator />` | Lectura directa en el inicializador `useState(() => leerAjustes())` o `useEffect` |
| **Dónde se monta `ExpensesProvider`** | En `App.js`, envolviendo a `NavigationContainer` (`StackNavigator`) | En `main.jsx`, envolviendo a `BrowserRouter` |
| **Confirmación al eliminar un gasto** | Diálogo nativo con `Alert.alert()` y botones *Cancelar* / *Eliminar* | `window.confirm()` o elemento nativo `<dialog>` |
| **Navegación y lectura en Detalle** | `navigation.navigate('ExpenseDetail', { id })` + `route.params.id` y búsqueda en Context | Ruta `/expenses/:id` + hook `useParams()` y búsqueda en Context |
| **Variables de entorno** | Archivo `.env` con prefijo `EXPO_PUBLIC_` (`process.env.EXPO_PUBLIC_*`) | Archivo `.env` con prefijo `VITE_` (`import.meta.env.VITE_*`) |
| **Inicialización y caché offline de Firestore** | `getFirestore(app)` — **Caché en memoria** (persiste offline solo mientras la app sigue abierta) | `initializeFirestore(app, { localCache: persistentLocalCache({}) })` — **IndexedDB** (persiste offline aún si se cierra o recarga el navegador) |
