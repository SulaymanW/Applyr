"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/shared/status-badge";
import type { ApplicationStatus } from "@/components/shared/status-badge";
import {
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  MoreVertical,
  ExternalLink,
  Edit,
  Trash2,
  Star,
} from "lucide-react";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Application {
  _id: Id<"applications">;
  companyName: string;
  jobTitle: string;
  status: string;
  location?: string;
  workArrangement?: string;
  salary?: {
    offered: number;
    currency: string;
  };
  priority?: number;
  appliedAt?: number;
  _creationTime: number;
  jobUrl?: string;
  positionLevel?: string;
  department?: string;
}

interface ApplicationKanbanProps {
  applications: Application[];
  onDelete: (id: Id<"applications">) => void;
}

const statusColumns = [
  { id: APPLICATION_STATUSES.APPLIED, label: "Applied", color: "bg-blue-500/10" },
  { id: APPLICATION_STATUSES.INTERVIEW, label: "Interview", color: "bg-purple-500/10" },
  { id: APPLICATION_STATUSES.OFFER, label: "Offer", color: "bg-green-500/10" },
  { id: APPLICATION_STATUSES.ACCEPTED, label: "Accepted", color: "bg-emerald-500/10" },
  { id: APPLICATION_STATUSES.REJECTED, label: "Rejected", color: "bg-red-500/10" },
  { id: APPLICATION_STATUSES.WITHDRAWN, label: "Withdrawn", color: "bg-gray-500/10" },
];

export function ApplicationKanban({
  applications,
  onDelete,
}: ApplicationKanbanProps) {
  const router = useRouter();
  const updateStatus = useMutation(api.applications.updateApplicationStatus);
  const [isDragging, setIsDragging] = useState(false);

  // Group applications by status
  const columnData = statusColumns.map((column) => ({
    ...column,
    applications: applications.filter((app) => app.status === column.id),
  }));

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = async (result: DropResult) => {
    setIsDragging(false);

    const { source, destination, draggableId } = result;

    // Dropped outside a valid droppable
    if (!destination) return;

    // Dropped in the same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Get the new status from the destination droppableId
    const newStatus = destination.droppableId as ApplicationStatus;

    try {
      await updateStatus({
        id: draggableId as Id<"applications">,
        status: newStatus,
      });
      toast.success(`Application moved to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update application status");
    }
  };

  return (
    <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columnData.map((column) => (
          <div
            key={column.id}
            className="flex-shrink-0 w-80"
          >
            <div className={`rounded-lg border ${column.color} p-3 mb-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">{column.label}</h3>
                <Badge variant="secondary" className="ml-2">
                  {column.applications.length}
                </Badge>
              </div>
            </div>

            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[200px] space-y-3 rounded-lg p-2 transition-colors ${
                    snapshot.isDraggingOver
                      ? "bg-muted/50 ring-2 ring-primary/20"
                      : ""
                  }`}
                >
                  {column.applications.map((app, index) => (
                    <Draggable
                      key={app._id}
                      draggableId={app._id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`cursor-move transition-shadow hover:shadow-md ${
                            snapshot.isDragging ? "shadow-lg ring-2 ring-primary" : ""
                          }`}
                        >
                          <CardHeader className="p-4 pb-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 space-y-1">
                                <h4 className="font-semibold text-sm leading-tight line-clamp-2">
                                  {app.jobTitle}
                                </h4>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <Building2 className="h-3 w-3" />
                                  <span className="line-clamp-1">{app.companyName}</span>
                                </div>
                              </div>

                              <div className="flex items-start gap-1">
                                {app.priority && app.priority >= 8 && (
                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                )}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7 -mr-1"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <MoreVertical className="h-3.5 w-3.5" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onClick={() =>
                                        router.push(`/applications/${app._id}`)
                                      }
                                    >
                                      <ExternalLink className="mr-2 h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        router.push(`/applications/${app._id}/edit`)
                                      }
                                    >
                                      <Edit className="mr-2 h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                    {app.jobUrl && (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          window.open(app.jobUrl, "_blank")
                                        }
                                      >
                                        <ExternalLink className="mr-2 h-4 w-4" />
                                        Open Job URL
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => onDelete(app._id)}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>
                          </CardHeader>

                          <CardContent className="p-4 pt-0 space-y-2">
                            {app.location && (
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                <span className="line-clamp-1">{app.location}</span>
                              </div>
                            )}

                            {app.salary && (
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <DollarSign className="h-3 w-3" />
                                <span>
                                  {formatCurrency(
                                    app.salary.offered,
                                    app.salary.currency
                                  )}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {formatRelativeTime(
                                  app.appliedAt || app._creationTime
                                )}
                              </span>
                            </div>

                            {(app.positionLevel || app.department) && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {app.positionLevel && (
                                  <Badge variant="outline" className="text-xs px-1.5 py-0">
                                    {app.positionLevel}
                                  </Badge>
                                )}
                                {app.department && (
                                  <Badge variant="outline" className="text-xs px-1.5 py-0">
                                    {app.department}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}

                  {column.applications.length === 0 && (
                    <div className="flex items-center justify-center h-32 text-xs text-muted-foreground border-2 border-dashed rounded-lg">
                      Drop applications here
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
