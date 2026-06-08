import { type Ticket } from "../types";

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "T-101",
    subject: "System crash on login",
    description: "Users report 500 error when trying to access dashboard.",
    status: "OPEN",
    priority: "URGENT",
    createdBy: "u2",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 2)),
    updatedAt: new Date(),
    tags: ["bug", "auth"],
  },
  {
    id: "T-102",
    subject: "Update logo on landing page",
    description: "Marketing requested the new SVG logo to be implemented.",
    status: "IN_PROGRESS",
    priority: "LOW",
    assignedTo: "u3",
    createdBy: "u1",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 5)),
    updatedAt: new Date(),
    tags: ["ui", "marketing"],
  },
  {
    id: "T-103",
    subject: "Email notifications delayed",
    description: "SMTP server seems to be responding slowly.",
    status: "WAITING_CLIENT",
    priority: "HIGH",
    assignedTo: "u2",
    createdBy: "u1",
    createdAt: new Date(new Date().setDate(new Date().getDate() - 1)),
    updatedAt: new Date(),
    tags: ["backend", "email"],
  },
];
