import { useState, useMemo, useCallback } from "react";
import type { Ticket, TicketStatus, TicketPriority } from "../features/demo/types";

export interface TicketFilters {
  status: TicketStatus | "ALL";
  priority: TicketPriority | "ALL";
  search: string;
  assignedTo: string | "ALL";
  sortBy: "priority" | "status" | "createdAt";
  sortOrder: "asc" | "desc";
}

export interface UseTicketFiltersReturn {
  filters: TicketFilters;
  setStatus: (status: TicketStatus | "ALL") => void;
  setPriority: (priority: TicketPriority | "ALL") => void;
  setSearch: (search: string) => void;
  setAssignedTo: (assignedTo: string | "ALL") => void;
  setSortBy: (sortBy: TicketFilters["sortBy"]) => void;
  toggleSortOrder: () => void;
  resetFilters: () => void;
  filteredTickets: Ticket[];
  totalCount: number;
  filteredCount: number;
}

const DEFAULT_FILTERS: TicketFilters = {
  status: "ALL",
  priority: "ALL",
  search: "",
  assignedTo: "ALL",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export function useTicketFilters(tickets: Ticket[]): UseTicketFiltersReturn {
  const [filters, setFilters] = useState<TicketFilters>(DEFAULT_FILTERS);

  const setStatus = useCallback((status: TicketStatus | "ALL") => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setPriority = useCallback((priority: TicketPriority | "ALL") => {
    setFilters((prev) => ({ ...prev, priority }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const setAssignedTo = useCallback((assignedTo: string | "ALL") => {
    setFilters((prev) => ({ ...prev, assignedTo }));
  }, []);

  const setSortBy = useCallback((sortBy: TicketFilters["sortBy"]) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  }, []);

  const toggleSortOrder = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      sortOrder: prev.sortOrder === "asc" ? "desc" : "asc",
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const filteredTickets = useMemo(() => {
    let result = [...tickets];

    if (filters.status !== "ALL") {
      result = result.filter((t) => t.status === filters.status);
    }

    if (filters.priority !== "ALL") {
      result = result.filter((t) => t.priority === filters.priority);
    }

    if (filters.assignedTo !== "ALL") {
      result = result.filter((t) => t.assignedTo === filters.assignedTo);
    }

    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.subject.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower) ||
          t.id.toLowerCase().includes(searchLower)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "priority": {
          const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
          comparison =
            priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        }
        case "status": {
          const statusOrder = {
            OPEN: 0,
            IN_PROGRESS: 1,
            WAITING_CLIENT: 2,
            RESOLVED: 3,
          };
          comparison = statusOrder[a.status] - statusOrder[b.status];
          break;
        }
        case "createdAt":
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }

      return filters.sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [tickets, filters]);

  const filteredCount = filteredTickets.length;
  const totalCount = tickets.length;

  return {
    filters,
    setStatus,
    setPriority,
    setSearch,
    setAssignedTo,
    setSortBy,
    toggleSortOrder,
    resetFilters,
    filteredTickets,
    totalCount,
    filteredCount,
  };
}
