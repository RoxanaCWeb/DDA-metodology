# Plan Completo - Boilerplate React TypeScript para Prototipado Rápido

> **Versión:** 2.0 - Actualizado para Tailwind CSS v4  
> **Objetivo:** Template optimizado para crear prototipos funcionales rápidamente

---

## 📦 PASO 1: Instalación de Dependencias ✅ COMPLETADO

```bash
# 1. Tailwind CSS v4
npm install -D tailwindcss postcss autoprefixer @tailwindcss/postcss @tailwindcss/typography

# 2. Dependencias principales
npm install react-router-dom lucide-react clsx tailwind-merge class-variance-authority

# 3. Librerías de gestión de estado y formularios
npm install @tanstack/react-query react-hook-form @hookform/resolvers zod zustand

# 4. Librerías para prototipado rápido (NUEVO)
npm install react-hot-toast date-fns

# 5. Componentes shadcn/ui base
npx shadcn@latest add button input select dialog drawer table form dropdown-menu badge card avatar tooltip tabs

# 6. Componentes shadcn/ui adicionales (NUEVO)
npx shadcn@latest add alert checkbox textarea switch radio-group separator skeleton
```

---

## 🏗️ PASO 2: Estructura de Carpetas

```
src/
├── core/                           # Sistema base reutilizable
│   ├── config/
│   │   ├── roles.ts               # Definición de roles
│   │   ├── permissions.ts         # Sistema de permisos
│   │   └── env.ts                 # Variables de entorno (NUEVO)
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── usePermissions.ts
│   │   ├── useDebounce.ts
│   │   └── useToast.ts            # (NUEVO)
│   ├── lib/
│   │   ├── utils.ts               # Utilidades globales
│   │   └── date.ts                # Utilidades de fecha (NUEVO)
│   └── types/
│       ├── auth.ts
│       └── common.ts
├── components/
│   ├── ui/                        # Componentes shadcn (auto-generados)
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── PageLayout.tsx
│   └── common/
│       ├── DataTable/
│       ├── FilterBar/
│       ├── PageHeader/
│       └── LoadingState.tsx       # (NUEVO)
├── app/
│   ├── providers/
│   │   ├── ThemeProvider.tsx
│   │   ├── AuthProvider.tsx
│   │   ├── QueryProvider.tsx
│   │   ├── ToastProvider.tsx      # (NUEVO)
│   │   └── index.tsx
│   ├── router/
│   │   ├── routes.tsx
│   │   └── ProtectedRoute.tsx
│   └── App.tsx
├── mock/                           # Datos de prueba (NUEVO)
│   ├── users.mock.ts
│   ├── products.mock.ts
│   └── index.ts
├── examples/                       # Ejemplos demostrativos (borrar al empezar)
│   ├── dashboard/
│   ├── users/
│   └── README.md
└── features/                       # TUS NUEVOS MÓDULOS
    └── .gitkeep
```

---

## 📝 PASO 3: Archivos de Configuración Core

### 3.1 `src/core/config/roles.ts`

```typescript
export const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  MANAGER: 'MANAGER',
  GUEST: 'GUEST'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
  avatar?: string;
}

// Mock user - reemplazar con API real
export const MOCK_USER: User = {
  id: '1',
  name: 'Usuario Admin',
  email: 'admin@example.com',
  role: ROLES.ADMIN,
  initials: 'UA'
};
```

### 3.2 `src/core/config/permissions.ts`

```typescript
import { ROLES, type Role } from './roles';

export const PERMISSIONS = {
  // Users
  USERS_VIEW: 'USERS_VIEW',
  USERS_CREATE: 'USERS_CREATE',
  USERS_EDIT: 'USERS_EDIT',
  USERS_DELETE: 'USERS_DELETE',
  
  // Dashboard
  DASHBOARD_VIEW: 'DASHBOARD_VIEW',
  DASHBOARD_VIEW_ANALYTICS: 'DASHBOARD_VIEW_ANALYTICS',
  
  // Settings
  SETTINGS_VIEW: 'SETTINGS_VIEW',
  SETTINGS_EDIT: 'SETTINGS_EDIT',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.ADMIN]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_EDIT,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.DASHBOARD_VIEW_ANALYTICS,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_EDIT,
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_EDIT,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.DASHBOARD_VIEW_ANALYTICS,
    PERMISSIONS.SETTINGS_VIEW,
  ],
  [ROLES.USER]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  [ROLES.GUEST]: [
    PERMISSIONS.DASHBOARD_VIEW,
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
```

### 3.3 `src/core/config/env.ts` (NUEVO)

```typescript
export const ENV = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Mi Prototipo',
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
} as const;
```

### 3.4 `src/core/lib/utils.ts`

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function formatCurrency(amount: number, currency: string = 'ARS'): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency
  }).format(amount);
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str;
}
```

### 3.5 `src/core/lib/date.ts` (NUEVO)

```typescript
import { format, formatDistance, formatRelative, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatDate(date: Date | string, formatStr: string = 'dd/MM/yyyy'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (!isValid(d)) return 'Fecha inválida';
  return format(d, formatStr, { locale: es });
}

export function formatDateTime(date: Date | string): string {
  return formatDate(date, 'dd/MM/yyyy HH:mm');
}

export function formatRelativeDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (!isValid(d)) return 'Fecha inválida';
  return formatRelative(d, new Date(), { locale: es });
}

export function formatDistanceToNow(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (!isValid(d)) return 'Fecha inválida';
  return formatDistance(d, new Date(), { locale: es, addSuffix: true });
}
```

### 3.6 `src/core/hooks/useAuth.ts`

```typescript
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { MOCK_USER, type User, type Role } from '../config/roles';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
}

export const useAuth = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: MOCK_USER,
        isAuthenticated: true,
        login: (user) => set({ user, isAuthenticated: true }),
        logout: () => set({ user: null, isAuthenticated: false }),
        switchRole: (role) => set((state) => ({
          user: state.user ? { ...state.user, role } : null
        })),
      }),
      {
        name: 'auth-storage',
      }
    ),
    { name: 'AuthStore' }
  )
);
```

### 3.7 `src/core/hooks/usePermissions.ts`

```typescript
import { useAuth } from './useAuth';
import { hasPermission as checkPermission, type Permission } from '../config/permissions';

export function usePermissions() {
  const { user } = useAuth();

  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false;
    return checkPermission(user.role, permission);
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(hasPermission);
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(hasPermission);
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
}
```

### 3.8 `src/core/hooks/useDebounce.ts`

```typescript
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

### 3.9 `src/core/hooks/useToast.ts` (NUEVO)

```typescript
import toast from 'react-hot-toast';

export function useToast() {
  return {
    success: (message: string) => toast.success(message),
    error: (message: string) => toast.error(message),
    loading: (message: string) => toast.loading(message),
    promise: <T,>(
      promise: Promise<T>,
      messages: {
        loading: string;
        success: string;
        error: string;
      }
    ) => toast.promise(promise, messages),
  };
}
```

---

## 🎨 PASO 4: Estilos (Tailwind v4)

### 4.1 `src/index.css`

```css
@import "tailwindcss";

@theme {
  /* Light mode colors */
  --color-background: 0 0% 100%;
  --color-foreground: 240 10% 3.9%;
  --color-card: 0 0% 100%;
  --color-card-foreground: 240 10% 3.9%;
  --color-popover: 0 0% 100%;
  --color-popover-foreground: 240 10% 3.9%;
  --color-primary: 240 5.9% 10%;
  --color-primary-foreground: 0 0% 98%;
  --color-secondary: 240 4.8% 95.9%;
  --color-secondary-foreground: 240 5.9% 10%;
  --color-muted: 240 4.8% 95.9%;
  --color-muted-foreground: 240 3.8% 46.1%;
  --color-accent: 240 4.8% 95.9%;
  --color-accent-foreground: 240 5.9% 10%;
  --color-destructive: 0 84.2% 60.2%;
  --color-destructive-foreground: 0 0% 98%;
  --color-border: 240 5.9% 90%;
  --color-input: 240 5.9% 90%;
  --color-ring: 240 5.9% 10%;
  --radius: 0.5rem;
}

.dark {
  --color-background: 240 10% 3.9%;
  --color-foreground: 0 0% 98%;
  --color-card: 240 10% 3.9%;
  --color-card-foreground: 0 0% 98%;
  --color-popover: 240 10% 3.9%;
  --color-popover-foreground: 0 0% 98%;
  --color-primary: 0 0% 98%;
  --color-primary-foreground: 240 5.9% 10%;
  --color-secondary: 240 3.7% 15.9%;
  --color-secondary-foreground: 0 0% 98%;
  --color-muted: 240 3.7% 15.9%;
  --color-muted-foreground: 240 5% 64.9%;
  --color-accent: 240 3.7% 15.9%;
  --color-accent-foreground: 0 0% 98%;
  --color-destructive: 0 62.8% 30.6%;
  --color-destructive-foreground: 0 0% 98%;
  --color-border: 240 3.7% 15.9%;
  --color-input: 240 3.7% 15.9%;
  --color-ring: 240 4.9% 83.9%;
}

body {
  background-color: hsl(var(--color-background));
  color: hsl(var(--color-foreground));
  font-feature-settings: "rlig" 1, "calt" 1;
}
```

### 4.2 `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
}
```

### 4.3 `postcss.config.js`

```javascript
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
```

---

## 📦 PASO 5: Componentes de Layout

### 5.1 `src/components/layout/Sidebar.tsx`

```typescript
import { Home, Users, Settings, LogOut } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/core/hooks/useAuth';
import { cn } from '@/core/lib/utils';
import { useState } from 'react';

const menuItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: Users, label: 'Usuarios', path: '/users' },
  { icon: Settings, label: 'Configuración', path: '/settings' },
];

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div
      className={cn(
        "h-screen fixed left-0 top-0 flex flex-col py-4 z-50 shadow-xl justify-between transition-all duration-300",
        "bg-[hsl(var(--color-primary))] text-[hsl(var(--color-primary-foreground))]",
        isExpanded ? "w-[240px]" : "w-[60px]"
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex flex-col gap-2 w-full">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full h-[50px] flex items-center px-4 transition-colors relative",
                isActive
                  ? "bg-white/20 border-l-4 border-white"
                  : "hover:bg-white/10"
              )}
              title={!isExpanded ? item.label : ''}
            >
              <item.icon size={24} strokeWidth={1.5} />
              <span className={cn(
                "ml-3 text-sm font-medium whitespace-nowrap transition-opacity duration-300",
                isExpanded ? "opacity-100" : "opacity-0"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 w-full border-t border-white/10 pt-2">
        <button
          onClick={logout}
          className="w-full h-[50px] flex items-center px-4 hover:bg-white/10 transition-colors"
        >
          <LogOut size={20} strokeWidth={1.5} />
          <span className={cn(
            "ml-3 text-sm font-medium whitespace-nowrap transition-opacity duration-300",
            isExpanded ? "opacity-100" : "opacity-0"
          )}>
            Cerrar Sesión
          </span>
        </button>
      </div>
    </div>
  );
}
```

### 5.2 `src/components/layout/Header.tsx`

```typescript
import { Bell, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useState } from 'react';

interface HeaderProps {
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function Header({ title, breadcrumbs }: HeaderProps) {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="h-16 bg-[hsl(var(--color-background))] border-b border-[hsl(var(--color-border))] flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex flex-col">
        {breadcrumbs && (
          <div className="text-xs text-[hsl(var(--color-muted-foreground))] flex gap-1">
            {breadcrumbs.map((crumb, i) => (
              <span key={i}>
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-[hsl(var(--color-primary))]">{crumb.label}</a>
                ) : (
                  crumb.label
                )}
                {i < breadcrumbs.length - 1 && ' / '}
              </span>
            ))}
          </div>
        )}
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </Button>

        <Button variant="ghost" size="icon" className="relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[hsl(var(--color-destructive))] rounded-full" />
        </Button>

        <div className="flex items-center gap-2 pl-3 border-l border-[hsl(var(--color-border))]">
          <Avatar>
            <AvatarFallback>{user?.initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.name}</span>
            <span className="text-xs text-[hsl(var(--color-muted-foreground))] uppercase">{user?.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
```

### 5.3 `src/components/layout/PageLayout.tsx`

```typescript
import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface PageLayoutProps {
  children: ReactNode;
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageLayout({ children, title, breadcrumbs }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-[hsl(var(--color-background))]">
      <Sidebar />
      <main className="ml-[60px] min-h-screen flex flex-col">
        <Header title={title} breadcrumbs={breadcrumbs} />
        <div className="p-6 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
```

### 5.4 `src/components/common/LoadingState.tsx` (NUEVO)

```typescript
import { Loader2 } from 'lucide-react';
import { cn } from '@/core/lib/utils';

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({ message = 'Cargando...', className }: LoadingStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12", className)}>
      <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--color-primary))]" />
      <p className="mt-4 text-sm text-[hsl(var(--color-muted-foreground))]">{message}</p>
    </div>
  );
}
```

---

## 🚀 PASO 6: App Configuration

### 6.1 `src/app/providers/index.tsx`

```typescript
import { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutos
    },
  },
});

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'hsl(var(--color-card))',
              color: 'hsl(var(--color-card-foreground))',
              border: '1px solid hsl(var(--color-border))',
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

### 6.2 `src/app/router/routes.tsx`

```typescript
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardExample } from '@/examples/dashboard/DashboardExample';
import { UsersExample } from '@/examples/users/UsersExample';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardExample />} />
      <Route path="/users" element={<UsersExample />} />
      <Route path="/settings" element={<div>Settings (placeholder)</div>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
```

### 6.3 `src/app/App.tsx`

```typescript
import { AppRoutes } from './router/routes';

function App() {
  return <AppRoutes />;
}

export default App;
```

### 6.4 `src/main.tsx`

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Providers } from './app/providers';
import App from './app/App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <App />
    </Providers>
  </StrictMode>,
);
```

---

## 📚 PASO 7: Mock Data (NUEVO)

### 7.1 `src/mock/users.mock.ts`

```typescript
import { ROLES } from '@/core/config/roles';

export const MOCK_USERS = [
  {
    id: '1',
    name: 'Juan Pérez',
    email: 'juan@example.com',
    role: ROLES.ADMIN,
    initials: 'JP',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'María González',
    email: 'maria@example.com',
    role: ROLES.USER,
    initials: 'MG',
    createdAt: new Date('2024-02-20'),
  },
  {
    id: '3',
    name: 'Carlos Ruiz',
    email: 'carlos@example.com',
    role: ROLES.MANAGER,
    initials: 'CR',
    createdAt: new Date('2024-03-10'),
  },
];
```

### 7.2 `src/mock/index.ts`

```typescript
export * from './users.mock';
```

---

## 📝 PASO 8: Ejemplos Demostrativos

### 8.1 `src/examples/dashboard/DashboardExample.tsx`

```typescript
import { PageLayout } from '@/components/layout/PageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Activity, DollarSign, TrendingUp } from 'lucide-react';

const stats = [
  { icon: Users, label: 'Total Usuarios', value: '1,234', change: '+12%' },
  { icon: Activity, label: 'Activos Hoy', value: '567', change: '+5%' },
  { icon: DollarSign, label: 'Ingresos', value: '$12,345', change: '+23%' },
  { icon: TrendingUp, label: 'Crecimiento', value: '34%', change: '+8%' },
];

export function DashboardExample() {
  return (
    <PageLayout 
      title="Dashboard" 
      breadcrumbs={[{ label: 'Home' }, { label: 'Dashboard' }]}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[hsl(var(--color-muted-foreground))]">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-[hsl(var(--color-muted-foreground))]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-green-600 mt-1">{stat.change} vs mes anterior</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>🚀 Bienvenido al Boilerplate React TypeScript</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            <p>Este es un template optimizado para prototipado rápido. Incluye:</p>
            <ul>
              <li>✅ Tailwind CSS v4 con temas claro/oscuro</li>
              <li>✅ shadcn/ui con 20+ componentes</li>
              <li>✅ Sistema de roles y permisos</li>
              <li>✅ React Query para manejo de datos</li>
              <li>✅ React Hook Form + Zod para formularios</li>
              <li>✅ Zustand para estado global</li>
              <li>✅ React Hot Toast para notificaciones</li>
              <li>✅ date-fns para manejo de fechas</li>
            </ul>
            <h3>Próximos pasos:</h3>
            <ol>
              <li>Elimina la carpeta <code>src/examples/</code></li>
              <li>Crea tus módulos en <code>src/features/</code></li>
              <li>Usa los componentes de <code>src/components/</code></li>
              <li>Aprovecha el sistema de roles en <code>src/core/</code></li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}
```

### 8.2 `src/examples/users/UsersExample.tsx`

```typescript
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { MOCK_USERS } from '@/mock';
import { formatRelativeDate } from '@/core/lib/date';
import { useToast } from '@/core/hooks/useToast';

export function UsersExample() {
  const toast = useToast();

  const handleAddUser = () => {
    toast.success('Usuario agregado correctamente');
  };

  return (
    <PageLayout 
      title="Usuarios" 
      breadcrumbs={[{ label: 'Home' }, { label: 'Usuarios' }]}
    >
      <div className="flex justify-between items-center mb-6">
        <p className="text-[hsl(var(--color-muted-foreground))]">
          Gestiona los usuarios del sistema
        </p>
        <Button onClick={handleAddUser}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Usuario
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {MOCK_USERS.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 border border-[hsl(var(--color-border))] rounded-lg hover:bg-[hsl(var(--color-muted))] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--color-primary))] text-[hsl(var(--color-primary-foreground))] flex items-center justify-center font-semibold">
                    {user.initials}
                  </div>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-[hsl(var(--color-muted-foreground))]">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">{user.role}</Badge>
                  <span className="text-sm text-[hsl(var(--color-muted-foreground))]">
                    {formatRelativeDate(user.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageLayout>
  );
}
```

### 8.3 `src/examples/README.md`

```markdown
# Ejemplos Demostrativos

Esta carpeta contiene ejemplos de uso del boilerplate. 

## Cómo eliminar los ejemplos

Cuando estés listo para empezar tu proyecto:

1. Elimina toda la carpeta `src/examples/`
2. Actualiza `src/app/router/routes.tsx` para usar tus propias rutas
3. Empieza a crear tus módulos en `src/features/`

## Comando rápido

```bash
# Windows
rmdir /s /q src\examples

# Linux/Mac
rm -rf src/examples
```
```

---

## 📄 PASO 9: Archivos de Configuración Adicionales

### 9.1 `.env.example`

```env
# API Configuration
VITE_API_URL=http://localhost:3000

# App Configuration
VITE_APP_NAME=Mi Prototipo

# Feature Flags (opcional)
VITE_ENABLE_ANALYTICS=false
```

### 9.2 Actualizar `package.json` scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "clean:examples": "rmdir /s /q src\\examples"
  }
}
```

---

## ✅ Checklist Final

- [x] Tailwind CSS v4 configurado
- [x] shadcn/ui con 20+ componentes
- [x] Sistema de roles y permisos
- [x] React Query configurado
- [x] React Hook Form + Zod
- [x] Zustand con DevTools
- [x] React Hot Toast
- [x] date-fns para fechas
- [x] Carpeta mock/ con datos de prueba
- [x] Componentes de layout (Sidebar, Header, PageLayout)
- [x] Ejemplos demostrativos
- [x] Dark mode funcional
- [x] TypeScript configurado
- [x] Path aliases (@/*)

---

## 🚀 Cómo Usar Este Boilerplate

1. **Copia el proyecto** a una nueva carpeta
2. **Renombra** en `package.json` y `.env`
3. **Elimina** `src/examples/` cuando estés listo
4. **Crea** tus módulos en `src/features/`
5. **Actualiza** las rutas en `src/app/router/routes.tsx`
6. **¡Empieza a prototipar!** 🎉

---

**Versión:** 2.0  
**Última actualización:** 2026-01-20  
**Tailwind CSS:** v4.1.18
