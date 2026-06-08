export const ENV = {
  API_URL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  APP_NAME: import.meta.env.VITE_APP_NAME || "Mi Prototipo",
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
} as const;
