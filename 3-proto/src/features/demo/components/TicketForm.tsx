import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTicketData } from "../../../hooks";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";
import {
  TICKET_STATUS_VALUES,
  TICKET_PRIORITY_VALUES,
  getStatusLabel,
  getPriorityLabel,
} from "../../../lib/ticketUtils";
import type { TicketStatus, TicketPriority } from "../types";

export function TicketForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, addTicket, updateTicket, users } = useTicketData();
  
  const isEditing = Boolean(id);
  const ticket = tickets.find((t) => t.id === id);

  const [formData, setFormData] = useState({
    subject: ticket?.subject ?? "",
    description: ticket?.description ?? "",
    status: ticket?.status ?? "OPEN" as TicketStatus,
    priority: ticket?.priority ?? "MEDIUM" as TicketPriority,
    assignedTo: ticket?.assignedTo ?? "unassigned",
    tags: ticket?.tags.join(", ") ?? "",
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const ticketData = {
      subject: formData.subject,
      description: formData.description,
      status: formData.status,
      priority: formData.priority,
      assignedTo: formData.assignedTo || undefined,
      createdBy: ticket?.createdBy ?? "u1",
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (isEditing && id) {
      updateTicket(id, ticketData);
    } else {
      addTicket(ticketData);
    }

    setTimeout(() => {
      navigate("/tickets");
    }, 300);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Button variant="ghost" onClick={() => navigate("/tickets")} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to tickets
      </Button>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>{isEditing ? "Edit Ticket" : "Create New Ticket"}</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Subject</label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Enter ticket subject"
                required
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the issue..."
                rows={4}
                required
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={formData.status}
                  onValueChange={(val) => setFormData({ ...formData, status: val as TicketStatus })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_STATUS_VALUES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {getStatusLabel(status)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Priority</label>
                <Select
                  value={formData.priority}
                  onValueChange={(val) => setFormData({ ...formData, priority: val as TicketPriority })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_PRIORITY_VALUES.map((priority) => (
                      <SelectItem key={priority} value={priority}>
                        {getPriorityLabel(priority)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Assignee</label>
              <Select
                value={formData.assignedTo || "unassigned"}
                onValueChange={(val) => setFormData({ ...formData, assignedTo: val === "unassigned" ? "" : val })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Tags</label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="bug, urgent, frontend (comma separated)"
                className="mt-1"
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => navigate("/tickets")}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Ticket"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
