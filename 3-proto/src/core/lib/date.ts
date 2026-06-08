import { format, formatDistance, formatRelative, isValid } from "date-fns";
import { es } from "date-fns/locale";

export function formatDate(
  date: Date | string,
  formatStr: string = "dd/MM/yyyy"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (!isValid(d)) return "Fecha inválida";
  return format(d, formatStr, { locale: es });
}

export function formatDateTime(date: Date | string): string {
  return formatDate(date, "dd/MM/yyyy HH:mm");
}

export function formatRelativeDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (!isValid(d)) return "Fecha inválida";
  return formatRelative(d, new Date(), { locale: es });
}

export function formatDistanceToNow(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (!isValid(d)) return "Fecha inválida";
  return formatDistance(d, new Date(), { locale: es, addSuffix: true });
}
