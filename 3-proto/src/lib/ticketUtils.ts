export const TICKET_STATUS = {
  OPEN: "OPEN",
  IN_PROGRESS: "IN_PROGRESS",
  WAITING_CLIENT: "WAITING_CLIENT",
  RESOLVED: "RESOLVED",
} as const;

export type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];
export const TICKET_STATUS_VALUES = Object.values(TICKET_STATUS);

export const TICKET_PRIORITY = {
  URGENT: "URGENT",
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
} as const;

export type TicketPriority = (typeof TICKET_PRIORITY)[keyof typeof TICKET_PRIORITY];
export const TICKET_PRIORITY_VALUES = Object.values(TICKET_PRIORITY);

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Abierto",
  IN_PROGRESS: "En progreso",
  WAITING_CLIENT: "Esperando cliente",
  RESOLVED: "Resuelto",
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  URGENT: "Urgente",
  HIGH: "Alta",
  MEDIUM: "Media",
  LOW: "Baja",
};

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = {
  OPEN: "bg-red-100 text-red-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  WAITING_CLIENT: "bg-yellow-100 text-yellow-800",
  RESOLVED: "bg-green-100 text-green-800",
};

export const TICKET_PRIORITY_COLORS: Record<TicketPriority, string> = {
  URGENT: "bg-red-600 text-white",
  HIGH: "bg-orange-500 text-white",
  MEDIUM: "bg-yellow-500 text-white",
  LOW: "bg-gray-400 text-white",
};

export function isTicketOpen(ticket: { status: TicketStatus }): boolean {
  return ticket.status === TICKET_STATUS.OPEN;
}

export function isTicketResolved(ticket: { status: TicketStatus }): boolean {
  return ticket.status === TICKET_STATUS.RESOLVED;
}

export function isTicketUrgent(ticket: { priority: TicketPriority }): boolean {
  return ticket.priority === TICKET_PRIORITY.URGENT;
}

export function sortByPriority<T extends { priority: TicketPriority }>(tickets: T[]): T[] {
  const priorityOrder: Record<TicketPriority, number> = {
    URGENT: 0,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
  };
  
  return [...tickets].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

export function sortByStatus<T extends { status: TicketStatus }>(tickets: T[]): T[] {
  const statusOrder: Record<TicketStatus, number> = {
    OPEN: 0,
    IN_PROGRESS: 1,
    WAITING_CLIENT: 2,
    RESOLVED: 3,
  };
  
  return [...tickets].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
}

export function getStatusLabel(status: TicketStatus): string {
  return TICKET_STATUS_LABELS[status] ?? status;
}

export function getPriorityLabel(priority: TicketPriority): string {
  return TICKET_PRIORITY_LABELS[priority] ?? priority;
}

export function getStatusColor(status: TicketStatus): string {
  return TICKET_STATUS_COLORS[status] ?? "bg-gray-100 text-gray-800";
}

export function getPriorityColor(priority: TicketPriority): string {
  return TICKET_PRIORITY_COLORS[priority] ?? "bg-gray-100 text-gray-800";
}
