import { useTicketData, useTicketFilters } from "../../../hooks";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket as TicketIcon } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import {
  getStatusLabel,
  getPriorityLabel,
  getStatusColor,
  getPriorityColor,
  TICKET_STATUS_VALUES,
  TICKET_PRIORITY_VALUES,
} from "../../../lib/ticketUtils";
import type { TicketStatus, TicketPriority, Ticket } from "../types";
import { useNavigate } from "react-router-dom";

export function TicketList() {
  const { tickets, users, isLoading, openTickets, urgentTickets } = useTicketData();
  const {
    filters,
    setStatus,
    setPriority,
    setSearch,
    setAssignedTo,
    filteredTickets,
    totalCount,
    filteredCount,
    resetFilters,
  } = useTicketFilters(tickets);

  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">
            Support Tickets
          </h1>
          <Button disabled>+ New Ticket</Button>
        </div>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
        <div className="flex gap-2 items-center">
          <Badge variant="destructive">{urgentTickets.length} urgent</Badge>
          <Badge variant="secondary">{openTickets.length} open</Badge>
          <Button onClick={() => navigate("/tickets/new")}>+ New Ticket</Button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 flex-wrap">
        <input
          type="text"
          placeholder="Search tickets..."
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-md"
        />
        <select
          value={filters.status}
          onChange={(e) => setStatus(e.target.value as TicketStatus | "ALL")}
          className="px-3 py-2 border rounded-md"
        >
          <option value="ALL">All Status</option>
          {TICKET_STATUS_VALUES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => setPriority(e.target.value as TicketPriority | "ALL")}
          className="px-3 py-2 border rounded-md"
        >
          <option value="ALL">All Priority</option>
          {TICKET_PRIORITY_VALUES.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        <select
          value={filters.assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          className="px-3 py-2 border rounded-md"
        >
          <option value="ALL">All Assigned</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
        <Button variant="outline" onClick={resetFilters}>
          Reset
        </Button>
      </div>

      <div className="text-sm text-muted-foreground mb-4">
        Showing {filteredCount} of {totalCount} tickets
      </div>

      {filteredTickets.length === 0 ? (
        <EmptyState
          title="No tickets found"
          description="Try adjusting your filters or create a new ticket."
          icon={TicketIcon}
          action={
            <Button onClick={() => navigate("/tickets/new")}>
              Create Ticket
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-1">
          {filteredTickets.map((ticket: Ticket) => (
            <Card
              key={ticket.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate(`/tickets/${ticket.id}`)}
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-base font-semibold text-foreground">
                    {ticket.subject}
                  </CardTitle>
                  <div className="flex gap-2 text-sm text-muted-foreground">
                    <span>{ticket.id}</span>
                    <span>•</span>
                    <span>
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
                    ticket.priority
                  )}`}
                >
                  {getPriorityLabel(ticket.priority)}
                </span>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {ticket.description}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center pt-0">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                    ticket.status
                  )}`}
                >
                  {getStatusLabel(ticket.status)}
                </span>
                <div className="flex gap-2">
                  {ticket.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
