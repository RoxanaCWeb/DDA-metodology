import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from "react";
import { MOCK_TICKETS } from "../features/demo/data/tickets.data";
import { MOCK_USERS } from "../features/demo/data/users.data";
import type { Ticket } from "../features/demo/types";
import { isTicketOpen, isTicketUrgent } from "../lib/ticketUtils";

export interface TicketContextValue {
  tickets: Ticket[];
  users: typeof MOCK_USERS;
  isLoading: boolean;
  getTicketById: (id: string) => Ticket | undefined;
  addTicket: (ticket: Omit<Ticket, "id" | "createdAt" | "updatedAt">) => void;
  updateTicket: (id: string, updates: Partial<Ticket>) => void;
  deleteTicket: (id: string) => void;
  openTickets: Ticket[];
  urgentTickets: Ticket[];
}

const TicketContext = createContext<TicketContextValue | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(MOCK_TICKETS);
  const [isLoading] = useState(false);

  const getTicketById = useCallback(
    (id: string) => tickets.find((t) => t.id === id),
    [tickets]
  );

  const addTicket = useCallback(
    (ticketData: Omit<Ticket, "id" | "createdAt" | "updatedAt">) => {
      const newTicket: Ticket = {
        ...ticketData,
        id: `T-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setTickets((prev) => [...prev, newTicket]);
    },
    []
  );

  const updateTicket = useCallback((id: string, updates: Partial<Ticket>) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t))
    );
  }, []);

  const deleteTicket = useCallback((id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openTickets = useMemo(
    () => tickets.filter(isTicketOpen),
    [tickets]
  );

  const urgentTickets = useMemo(
    () => tickets.filter(isTicketUrgent),
    [tickets]
  );

  const value = useMemo(
    () => ({
      tickets,
      users: MOCK_USERS,
      isLoading,
      getTicketById,
      addTicket,
      updateTicket,
      deleteTicket,
      openTickets,
      urgentTickets,
    }),
    [tickets, isLoading, getTicketById, addTicket, updateTicket, deleteTicket, openTickets, urgentTickets]
  );

  return (
    <TicketContext.Provider value={value}>{children}</TicketContext.Provider>
  );
}

export function useTicketContext() {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error("useTicketContext must be used within TicketProvider");
  }
  return context;
}
