# Patrón de Persistencia Local: PWA (localStorage) vs React Native (AsyncStorage)

En esta User Story (**#pwa-s3-us4**) implementamos la persistencia local de la PWA mediante la Web Storage API (`localStorage`), manteniendo consistencia con el modelo de datos y las claves empleadas en la aplicación de React Native (**#rn-s3-us3**).

---

## 1. Claves de Almacenamiento Compartidas

Para asegurar coherencia conceptual entre ambas plataformas, se utilizan exactamente las mismas claves de almacenamiento:

| Clave | Propósito | Formato |
|---|---|---|
| `@expensetracker/expenses` | Colección de gastos registrados | Arreglo JSON de objetos Gasto |
| `@expensetracker/settings` | Preferencias y switches de Ajustes | Objeto JSON con booleanos |

---

## 2. Implementación en la PWA (`localStorage`)

En `src/context/ExpensesContext.jsx`, la persistencia se estructura en dos partes:

### A. Inicialización síncrona en `useState`
Dado que `localStorage.getItem()` es una operación síncrona y bloqueante en el navegador, podemos inicializar el estado directamente mediante una función perezosa (*lazy initial state*):

```javascript
const [expenses, setExpenses] = useState(() => loadStoredExpenses());
const [settings, setSettings] = useState(() => loadStoredSettings());
```

### B. Resiliencia y manejo defensivo con `try/catch`
Cualquier lectura de almacenamiento externo puede fallar (por cuotas de almacenamiento agotadas, modo incógnito estricto o datos corruptos). Por ello, la lectura se envuelve en `try/catch`:

```javascript
function loadStoredExpenses() {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error al parsear gastos de localStorage, se inicializa lista vacía:', err);
    return [];
  }
}
```

Si una persona o extensión daña el contenido guardado en `localStorage` (por ejemplo, escribiendo un JSON trunco como `{"title": "Gasto`), la app **no se rompe**: el error se captura de forma controlada y la aplicación inicia con una lista vacía `[]`.

### C. Persistencia reactiva con `useEffect`
Cada vez que el estado de `expenses` o `settings` cambia, un `useEffect` sincroniza el nuevo valor con `localStorage`:

```javascript
useEffect(() => {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) {
    console.error('Error al guardar gastos en localStorage:', err);
  }
}, [expenses]);
```

---

## 3. Comparativa técnica: `localStorage` vs `AsyncStorage`

### ¿Por qué `localStorage` permite inicialización síncrona y `AsyncStorage` no?

1. **Arquitectura de ejecución**:
   - **`localStorage` (Web / PWA)**: Es una API provista por el navegador que opera de forma síncrona sobre el hilo principal de JavaScript (*main thread*). Cuando se invoca `localStorage.getItem()`, el motor de JS se bloquea momentáneamente hasta obtener el string de memoria/disco, devolviendo el valor de forma inmediata. Esto permite utilizarlo dentro del constructor o del callback inicial de `useState(() => ...)`.
   - **`AsyncStorage` (React Native)**: En un entorno móvil, acceder al almacenamiento del sistema operativo (SQLite en Android, archivos/NSUserDefaults en iOS) requiere comunicación inter-hilo entre el motor de JavaScript y el código nativo (Java/Kotlin/Objective-C/Swift) a través del bridge o interfaces JSI/TurboModules. Por razones de rendimiento y fluidez de la interfaz (mantener 60/120 FPS), todas las operaciones de disco son **asíncronas y retornan una `Promise`**.

2. **Imposibilidad de `async` en `useState`**:
   El inicializador de `useState` de React debe devolver un valor inmediato; no acepta funciones asíncronas ni resuelve promesas automáticamente.
   - En **React Native**, esto obliga a inicializar el estado con un valor por defecto (ej. `[]`), montar el componente, y luego ejecutar la lectura asíncrona dentro de un `useEffect` con `await AsyncStorage.getItem(...)`.
   - En la **PWA**, al ser síncrono, los datos ya están disponibles en el primer render, evitando por completo el "parpadeo" (*flash of empty content*) y la necesidad obligatoria de un spinner de carga en el primer pintado.

---

## 4. El peligro de la condición de carrera (*Race Condition*)

En **React Native**, la asincronía introduce el riesgo de sobreescritura accidental:
1. El componente arranca con `expenses = []`.
2. Se lanza el `useEffect` de lectura (asíncrono).
3. Si existe un segundo `useEffect` para guardar cambios que no tiene cuidado, detecta que `expenses` cambió o se inicializó y guarda `[]` en el almacenamiento.
4. **Resultado**: Se sobreescriben y pierden todos los datos del usuario antes de que la lectura haya terminado. Por eso en React Native es obligatoria la bandera `isLoaded`.

En la **PWA**, la inicialización síncrona previene este problema de raíz: cuando el efecto de guardado se ejecuta tras el montaje inicial, el valor de `expenses` ya contiene los datos leídos de `localStorage`, evitando la carrera.

---

## 5. Persistencia de Ajustes

En `SettingsScreen.jsx`, los tres switches (`<input type="checkbox" role="switch">`):
- **Recordatorios diarios**
- **Alertas de presupuesto**
- **Resumen semanal**

están enlazados bidireccionalmente con el objeto `settings` de `ExpensesContext`. Al alternar cualquiera de ellos, se actualiza el Context y se persiste automáticamente en `@expensetracker/settings`. Al recargar la página o volver a abrir la PWA instalada, los switches conservan su último estado.
