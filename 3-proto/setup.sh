# Boilerplate React TypeScript - Setup Script
# Ejecutar este script en f:\AYI\boilerplate-react-ts\

# Instalar Tailwind CSS y dependencias
npm install -D tailwindcss postcss autoprefixer @tailwindcss/typography

# Inicializar Tailwind
npx tailwindcss init -p

# Instalar React Router
npm install react-router-dom

# Instalar Lucide Icons
npm install lucide-react

# Instalar utilidades adicionales
npm install clsx tailwind-merge class-variance-authority

# Instalar React Query
npm install @tanstack/react-query

# Instalar React Hook Form y Zod
npm install react-hook-form @hookform/resolvers zod

# Instalar Zustand para state management
npm install zustand

# Instalar shadcn/ui CLI
npm install -D @shadcn/ui

echo "✅ Dependencias instaladas. Ahora ejecuta: npx shadcn@latest init"
