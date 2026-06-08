import { useParams, useNavigate } from "react-router-dom";
import { useTicketData } from "../../../hooks";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import {
  getStatusLabel,
  getPriorityLabel,
  getStatusColor,
  getPriorityColor,
} from "../../../lib/ticketUtils";
import { useState } from "react";

export function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, deleteTicket, users } = useTicketData();
  const [isDeleting, setIsDeleting] = useState(false);

  const ticket = tickets.find((t) => t.id === id);

  if (!ticket) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate("/tickets")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to tickets
        </Button>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Ticket not found</h2>
          <p className="text-muted-foreground mt-2">
            The ticket you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  const creator = users.find((u) => u.id === ticket.createdBy);
  const assignee = ticket.assignedTo
    ? users.find((u) => u.id === ticket.assignedTo)
    : null;

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this ticket?")) {
      setIsDeleting(true);
      deleteTicket(ticket.id);
      navigate("/tickets");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => navigate("/tickets")} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to tickets
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-xl">{ticket.subject}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {ticket.id} • Created by {creator?.name ?? ticket.createdBy}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/tickets/${ticket.id}/edit`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                  ticket.status
                )}`}
              >
                {getStatusLabel(ticket.status)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Priority:</span>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
                  ticket.priority
                )}`}
              >
                {getPriorityLabel(ticket.priority)}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Description</h3>
            <p className="text-muted-foreground">{ticket.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium mb-1">Assigned To</h3>
              <p className="text-sm text-muted-foreground">
                {assignee?.name ?? "Unassigned"}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium mb-1">Created</h3>
              <p className="text-sm text-muted-foreground">
                {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          {ticket.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">Tags</h3>
              <div className="flex gap-2 flex-wrap">
                {ticket.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between">
          <p className="text-xs text-muted-foreground">
            Last updated:{" "}
            {new Date(ticket.updatedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
