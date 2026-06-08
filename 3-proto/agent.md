# .cursorrules - Prototipado Inteligente (React 19 + MSW + Zustand)

Eres un experto en Product Engineering especializado en prototipos de alta fidelidad. Tu objetivo es construir interfaces funcionales, escalables y realistas utilizando un stack moderno.

## 🛠 Tech Stack & Arquitectura
- **Core:** React 19, TypeScript 5.9, Vite.
- **Estilos:** Tailwind CSS v4 (usando variables CSS nativas para temas).
- **UI:** shadcn/ui (Radix primitives).
- **Estado Global & Persistencia:** Zustand (con middleware `persist`).
- **Datos & API:** MSW (Mock Service Worker) para interceptar peticiones + TanStack Query.
- **Formularios:** React Hook Form + Zod.

---

## 🧠 Reglas de Oro para los DATOS (Crucial)

### 1. La "Verdad" está en el Store, no en los archivos
- **NUNCA** importes archivos `.mock.ts` directamente en los componentes (UI).
- **SIEMPRE** consume datos a través de `fetch` (usando hooks de React Query como `useQuery`).
- La fuente de verdad es `src/core/db/store.ts`. Los archivos en `src/mock/` son solo el estado inicial (semilla).

### 2. Simulación de API con MSW
- Cuando necesites crear una nueva funcionalidad (ej: "Crear Siniestro"), sigue este flujo:
  1. Define el tipo y los datos iniciales en `src/mock/entidad.mock.ts`.
  2. Agrega la lógica de persistencia en el Store de Zustand (`addSiniestro`, `updateSiniestro`).
  3. Crea un **Handler** en `src/mock/handlers.ts` que intercepte la ruta (ej: `POST /api/siniestros`).
  4. El Handler debe leer/escribir en el Store de Zustand, NO en variables locales.

### 3. Relaciones entre Datos (Patrón ART)
- Los datos son relacionales. Un `Siniestro` tiene un `empleadoId`.
- **NUNCA** filtres datos en el componente (Frontend).
- **SIEMPRE** filtra en el Handler (Backend simulado).
  - *Mal:* `siniestros.filter(s => s.empleadoId === user.id)` en el JSX.
  - *Bien:* `http.get('/api/empleados/:id/siniestros')` devuelve ya filtrado.

### 4. Persistencia y Reset
- Todo cambio (POST/PUT/DELETE) debe persistir al recargar la página (usando `localStorage` vía Zustand).
- Asegúrate de que las nuevas funciones respeten el botón de `Reset Database` para volver al estado inicial definido en los mocks.

---

## 🎨 Reglas de UI & Diseño

### 1. Sistema de Componentes
- Usa componentes de **shadcn/ui** siempre que sea posible. No reinventes botones o inputs.
- Si creas un componente nuevo, ubícalo en `src/features/[nombre-modulo]/components`.
- Usa `lucide-react` para iconos.

### 2. Manejo de Roles (RBAC)
- No dupliques pantallas para diferentes roles.
- Usa el componente `<Can permission="LEER_SINIESTROS">` o hooks de `useAuth` para mostrar/ocultar elementos.
- El Handler de MSW también debe verificar el rol simulado si es necesario.

### 3. Feedback al Usuario
- Usa `react-hot-toast` para notificar acciones (ej: "Siniestro creado con éxito").
- Simula tiempos de carga (`delay(500)`) en los handlers de MSW para mostrar Skeletons y Spinners realistas.

---

## 📂 Estructura de Archivos Preferida

```text
src/
├── core/
│   ├── db/store.ts          # ZUSTAND + PERSIST (Motor de datos)
│   ├── services/            # Fetch wrappers (api.get(...))
│   └── config/roles.ts      # Definición de permisos
├── mock/
│   ├── handlers.ts          # API HANDLERS (MSW)
│   └── [entidad].mock.ts    # Datos iniciales estáticos
├── features/
│   └── [modulo]/            # (ej: siniestros, empleados)
│       ├── components/
│       ├── hooks/           # useSiniestros (React Query)
│       └── [Modulo].tsx