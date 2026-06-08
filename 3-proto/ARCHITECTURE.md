# 🏗️ Arquitectura del Proyecto

Este documento explica las decisiones técnicas clave y el flujo de la aplicación para evitar errores comunes durante el desarrollo.

## 🔄 Entry Point Flow

El flujo de inicialización de la aplicación es:

`main.tsx` ➡️ `Providers` ➡️ `App`

### 1. `src/main.tsx`

Punto de entrada de Vite. Monta la aplicación en el DOM y envuelve todo en `Providers`.

### 2. `src/app/providers/index.tsx` (CRÍTICO 🚨)

Este componente es el **Single Source of Truth** para los contextos globales.

- **Router**: Incluye `<BrowserRouter>`, por lo que **NUNCA** debes agregarlo de nuevo en `App.tsx` o componentes hijos.
- **React Query**: Configura el cliente de cache y fetching.
- **Toaster**: Configura el sistema de notificaciones global.

```tsx
// ✅ Correcto: Providers ya tiene el Router
export function Providers({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

### 3. `src/app/App.tsx`

Contenedor principal de la UI. Define el Layout base (Header, Sidebar) y las Rutas (`Routes`).

- **NO** debe tener `<BrowserRouter>`.
- **SÍ** debe tener `<Routes>` y `<Route>`.

---

## 📂 Estructura de Carpetas

### `src/core` 🔒

Código base, utilidades, hooks globales y configuración. **No debería modificarse** a menudo al crear nuevos features.

- Usa esto para herramientas agnósticas al negocio (`useAuth`, `date.ts`).

### `src/features` 🚀

Aquí vive la lógica de negocio. Cada carpeta es un módulo autocontenido.

- Estructura recomendada:
  ```
  src/features/tickets/
  ├── components/    # UI específica del feature
  ├── hooks/         # Lógica de React específica
  ├── store/         # Estado local (Zustand slice)
  ├── types/         # Definiciones TypeScript
  └── TicketList.tsx # Punto de entrada / Page
  ```

### `src/components` 🧩

- `ui`: Componentes base de diseño (shadcn/ui). Reutilizables y "tontos" (sin lógica de negocio).
- `wrapper`: Componentes estructurales como `PageLayout`.

---

## ⚠️ Errores Comunes (Troubleshooting)

### 1. "You cannot render a <Router> inside another <Router>"

**Causa:** Has agregado `<BrowserRouter>` en `App.tsx` o en un test, pero `Providers` (o el wrapper del test) ya lo incluye.
**Solución:** Elimina el `<BrowserRouter>` extra.

### 2. "Module not found" después de borrar ejemplos

**Causa:** `App.tsx` o el archivo de rutas sigue importando componentes de carpetas eliminadas.
**Solución:** Siempre que borres código, busca referencias globales antes de guardar.
