# 🚀 Boilerplate React TypeScript - Prototipado Rápido

> **Versión 2.0** - Optimizado para crear prototipos funcionales rápidamente  
> **Tailwind CSS v4** | **React 19** | **TypeScript 5.9** | **shadcn/ui**

Un template profesional y completo para iniciar proyectos React con sistema de roles, permisos, temas y componentes reutilizables.

---

> 📘 **Documentación Técnica:** Lee [ARCHITECTURE.md](./ARCHITECTURE.md) para entender el flujo de Providers y Router.

---

## ✨ Características Principales

- ✅ **Tailwind CSS v4** con temas claro/oscuro
- ✅ **shadcn/ui** con 21 componentes pre-instalados
- ✅ **Sistema de roles y permisos** granulares
- ✅ **React Query** para manejo de datos
- ✅ **React Hook Form + Zod** para formularios
- ✅ **Zustand** con DevTools para estado global
- ✅ **React Hot Toast** para notificaciones
- ✅ **date-fns** para manejo de fechas
- ✅ **Lucide React** con 1,400+ iconos
- ✅ **Demo Funcional "TicketFlow"** (Gestión de tickets, roles y estados)

---

## 🎯 Quick Start

### 1. Clonar e Instalar

```bash
# Clonar el proyecto
git clone [tu-repo] mi-proyecto
cd mi-proyecto

# Instalar dependencias (ya están en package.json)
npm install

# Copiar variables de entorno
cp .env.example .env

# Iniciar desarrollo
npm run dev
```

### 2. Explorar los Ejemplos

Abre http://localhost:5174 y navega por:

- **TicketFlow Demo**: Una mini-app completa de gestión de tickets.
  - Roles: Admin, Manager, Agent.
  - Features: Crear tickets, asignar, cambiar estado, comentarios.
  - Arquitectura: Muestra cómo organizar features, data y stores.

### 3. Empezar tu Proyecto (Lienzo en Blanco)

```bash
# ⚠️ Eliminar demo de TicketFlow y resetear App
npm run clean:demo

# Crear tu primer feature
mkdir src/features/mi-modulo
```

---

## 📁 Estructura del Proyecto

```
src/
├── core/                           # 🔒 Sistema base reutilizable
│   ├── config/
│   │   ├── roles.ts               # Definición de roles
│   │   ├── permissions.ts         # Sistema de permisos
│   │   └── env.ts                 # Variables de entorno
│   ├── hooks/
│   │   ├── useAuth.ts             # Autenticación
│   │   ├── usePermissions.ts      # Verificación de permisos
│   │   ├── useDebounce.ts         # Debounce de valores
│   │   └── useToast.ts            # Notificaciones
│   └── lib/
│       ├── utils.ts               # Utilidades generales
│       └── date.ts                # Formateo de fechas
│
├── components/
│   ├── ui/                        # 🔒 21 componentes shadcn/ui
│   ├── layout/                    # 🔒 Layouts principales
│   │   ├── Sidebar.tsx           # Navegación lateral
│   │   ├── Header.tsx            # Header con dark mode
│   │   └── PageLayout.tsx        # Layout completo
│   └── common/
│       └── LoadingState.tsx      # Estado de carga
│
├── app/                           # 🔒 Configuración de la app
│   ├── providers/
│   │   └── index.tsx             # Query, Router, Toast
│   ├── router/
│   │   └── routes.tsx            # Rutas de la app
│   └── App.tsx
│
├── mock/                          # 📊 Datos de prueba
│   ├── users.mock.ts
│   └── index.ts
│
├── features/
│   ├── demo/              # 🎫 TicketFlow (Demo completo)
│   │   ├── components/
│   │   ├── data/
│   │   └── store/
│
└── features/                      # 📁 TUS MÓDULOS AQUÍ
    └── .gitkeep
```

### Leyenda:

- 🔒 **No modificar** - Base reutilizable del boilerplate
- 🎫 **Demo** - Feature de ejemplo (borrable con `npm run clean:demo`)
- 📁 **Tu código** - Donde construyes tus features
- 📊 **Mock data** - Datos de prueba para desarrollo

---

## 🎨 Sistema de Temas

### Dark Mode Toggle

El boilerplate incluye un toggle de tema claro/oscuro en el header:

```tsx
// Ya implementado en Header.tsx
const toggleTheme = () => {
  document.documentElement.classList.toggle("dark");
};
```

### Personalizar Colores

Edita `src/index.css` para cambiar los colores del tema:

```css
@theme {
  --color-primary: 240 5.9% 10%; /* Tu color primario */
  --color-secondary: 240 4.8% 95.9%; /* Tu color secundario */
  /* ... más colores */
}
```

---

## 🔐 Sistema de Roles y Permisos

### Roles Predefinidos

```typescript
// src/core/config/roles.ts
export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
  MANAGER: "MANAGER",
  GUEST: "GUEST",
};

> **Nota sobre el Demo:** El feature `features/demo` usa sus propios roles locales (MANAGER/AGENT) para no ensuciar este archivo base. En tu proyecto real, SIEMPRE usa estos roles del Core.
```

### Uso de Permisos

```tsx
import { usePermissions } from "@/core/hooks/usePermissions";

function MyComponent() {
  const { hasPermission } = usePermissions();

  if (!hasPermission("USERS_EDIT")) {
    return <div>Sin permisos</div>;
  }

  return <div>Contenido protegido</div>;
}
```

### Agregar Nuevos Permisos

```typescript
// src/core/config/permissions.ts
export const PERMISSIONS = {
  // ... permisos existentes
  MY_NEW_PERMISSION: "MY_NEW_PERMISSION",
};

// Asignar a roles
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.ADMIN]: [
    // ... permisos existentes
    PERMISSIONS.MY_NEW_PERMISSION,
  ],
};
```

---

## 🧩 Componentes Incluidos

### shadcn/ui (21 componentes)

- **Formularios**: Button, Input, Select, Textarea, Checkbox, Switch, Radio Group
- **Feedback**: Alert, Toast (via react-hot-toast), Dialog, Drawer
- **Data Display**: Card, Badge, Table, Tabs, Tooltip, Separator, Skeleton
- **Layout**: Avatar, Label, Form

### Componentes Custom

#### LoadingState

```tsx
import { LoadingState } from "@/components/common/LoadingState";

<LoadingState message="Cargando datos..." />;
```

#### PageLayout

```tsx
import { PageLayout } from "@/components/layout/PageLayout";

<PageLayout
  title="Mi Página"
  breadcrumbs={[{ label: "Home" }, { label: "Mi Página" }]}
>
  {/* Tu contenido */}
</PageLayout>;
```

---

## 🔧 Hooks Personalizados

### useAuth

```tsx
import { useAuth } from "@/core/hooks/useAuth";

const { user, login, logout, switchRole } = useAuth();
```

### useToast

```tsx
import { useToast } from "@/core/hooks/useToast";

const toast = useToast();

toast.success("¡Operación exitosa!");
toast.error("Algo salió mal");
toast.loading("Cargando...");
```

### useDebounce

```tsx
import { useDebounce } from "@/core/hooks/useDebounce";

const [search, setSearch] = useState("");
const debouncedSearch = useDebounce(search, 500);

// debouncedSearch se actualiza 500ms después del último cambio
```

---

## 📅 Utilidades de Fecha

```tsx
import {
  formatDate,
  formatRelativeDate,
  formatDistanceToNow,
} from "@/core/lib/date";

formatDate(new Date()); // "20/01/2026"
formatRelativeDate(new Date()); // "hoy a las 12:00"
formatDistanceToNow(new Date("2024-01-01")); // "hace 2 años"
```

---

## 🎯 Iconos con Lucide React

```tsx
import { Home, Users, Settings, Bell, Search } from 'lucide-react';

<Home size={24} />
<Users className="h-5 w-5 text-blue-500" />
<Bell strokeWidth={1.5} />
```

**Explorar todos los iconos:** https://lucide.dev/icons/

---

## 📦 Tecnologías Incluidas

| Tecnología      | Versión | Propósito         |
| --------------- | ------- | ----------------- |
| React           | 19.2    | Framework UI      |
| TypeScript      | 5.9     | Type safety       |
| Vite            | 7.3     | Build tool        |
| Tailwind CSS    | 4.1     | Utility-first CSS |
| shadcn/ui       | Latest  | Componentes UI    |
| React Router    | 7.12    | Routing           |
| TanStack Query  | 5.90    | Data fetching     |
| React Hook Form | 7.71    | Formularios       |
| Zod             | 4.3     | Validación        |
| Zustand         | 5.0     | State management  |
| react-hot-toast | 2.6     | Notificaciones    |
| date-fns        | 4.1     | Fechas            |
| react-hot-toast | 2.6     | Notificaciones    |
| date-fns        | 4.1     | Fechas            |
| Lucide React    | 0.562   | Iconos            |
| MSW             | 2.0     | Mocking API       |

---

## 🗂️ Path Aliases

```typescript
// Configurados en tsconfig y vite.config
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/hooks/useAuth";
import { cn } from "@/lib/utils";
import { MOCK_USERS } from "@/mock";
```

---

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Iniciar servidor de desarrollo

# Producción
npm run build        # Compilar para producción
npm run preview      # Preview del build

# Utilidades
npm run lint         # Ejecutar ESLint
npm run lint         # Ejecutar ESLint
npm run clean:demo   # 🗑️ Borrar demo y resetear proyecto
```

---

## 🚀 Empezar un Nuevo Proyecto

### 1. Eliminar Ejemplos

```bash
npm run clean:examples
```

### 2. Actualizar Rutas

Edita `src/app/router/routes.tsx`:

```tsx
import { Routes, Route, Navigate } from "react-router-dom";
import { MiModulo } from "@/features/mi-modulo/MiModulo";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/mi-modulo" replace />} />
      <Route path="/mi-modulo" element={<MiModulo />} />
    </Routes>
  );
}
```

### 3. Crear tu Feature

```bash
mkdir -p src/features/mi-modulo
```

Estructura sugerida:

```
src/features/mi-modulo/
├── components/
│   └── MiComponente.tsx
├── hooks/
│   └── useMiHook.ts
├── types/
│   └── mi-modulo.types.ts
└── MiModulo.tsx
```

---

## 🎓 Ejemplos de Uso

### Crear una Página con Layout

```tsx
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MiPagina() {
  return (
    <PageLayout
      title="Mi Página"
      breadcrumbs={[{ label: "Home" }, { label: "Mi Página" }]}
    >
      <Card>
        <CardHeader>
          <CardTitle>Título</CardTitle>
        </CardHeader>
        <CardContent>Contenido aquí</CardContent>
      </Card>
    </PageLayout>
  );
}
```

### Formulario con Validación

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/core/hooks/useToast";

const schema = z.object({
  name: z.string().min(3, "Mínimo 3 caracteres"),
  email: z.string().email("Email inválido"),
});

export function MiFormulario() {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data) => {
    toast.success("Formulario enviado!");
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register("name")} placeholder="Nombre" />
      {errors.name && <span>{errors.name.message}</span>}

      <Input {...register("email")} placeholder="Email" />
      {errors.email && <span>{errors.email.message}</span>}

      <Button type="submit">Enviar</Button>
    </form>
  );
}
```

---

## 🔍 Tips y Mejores Prácticas

### 1. Organización de Features

- Cada feature en su propia carpeta
- Componentes, hooks y types juntos
- Exportar desde index.ts

### 2. Uso de Permisos

- Verificar permisos en componentes
- Usar ProtectedRoute para rutas
- Centralizar lógica de permisos

### 3. Manejo de Estado

- Zustand para estado global
- React Query para datos del servidor
- useState para estado local

### 4. Estilos

- Usar variables CSS de Tailwind
- Mantener consistencia con design tokens
- Aprovechar componentes de shadcn/ui

---

## 📚 Recursos Adicionales

- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)
- [Lucide Icons](https://lucide.dev)
- [React Query Docs](https://tanstack.com/query)
- [Zustand Docs](https://zustand-demo.pmnd.rs)

---

## 🆘 Troubleshooting

### Error: Cannot find module '@/...'

Verifica que los path aliases estén configurados en `tsconfig.app.json` y `vite.config.ts`.

### Componentes de shadcn/ui no se encuentran

Asegúrate de que estén en `src/components/ui/` y no en la raíz del proyecto.

### Dark mode no funciona

Verifica que `document.documentElement.classList.toggle('dark')` se esté ejecutando.

### Error: You cannot render a <Router> inside another <Router>

El componente `Providers` en `src/app/providers` ya incluye `BrowserRouter`. No lo agregues nuevamente en `App.tsx`. Ver `ARCHITECTURE.md`.

---

## 📄 Licencia

Este boilerplate es de código abierto y está disponible para uso personal y comercial.

---

## 🎉 ¡Listo para Prototipar!

Este boilerplate incluye todo lo necesario para empezar a construir prototipos funcionales rápidamente.

**Próximos pasos:**

1. ✅ Explorar el demo de TicketFlow
2. 🗑️ Ejecutar `npm run clean:demo` para limpiar
3. 🚀 Crear tu primer feature en `src/features/`
4. 🎨 Personalizar colores y temas según tu marca

**¡Feliz prototipado!** 🚀
