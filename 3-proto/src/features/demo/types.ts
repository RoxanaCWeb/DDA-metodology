export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_CLIENT"
  | "RESOLVED";
export type TicketPriority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

export interface User {
  id: string;
  name: string;
  avatar?: string;
  role: "MANAGER" | "AGENT";
}

export interface Comment {
  id: string;
  ticketId: string;
  userId: string;
  content: string;
  createdAt: Date;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string; // User ID
  createdBy: string; // User ID
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}
