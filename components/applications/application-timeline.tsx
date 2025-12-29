"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import type { ApplicationStatus } from "@/components/shared/status-badge";
import {
  Building2,
  Calendar,
  MapPin,
  DollarSign,
  MoreVertical,
  ExternalLink,
  Edit,
  Trash2,
} from "lucide-react";
import { formatRelativeTime, formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";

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

interface ApplicationTimelineProps {
  applications: Application[];
  onDelete: (id: Id<"applications">) => void;
}

const statusConfig: Record<
  string,
  { icon: string; color: string; bgColor: string }
> = {
  applied: {
    icon: "📤",
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
  },
  interview: {
    icon: "👥",
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
  },
  offer: {
    icon: "🎉",
    color: "text-green-600",
    bgColor: "bg-green-100 dark:bg-green-900/30",
  },
  accepted: {
    icon: "✅",
    color: "text-emerald-600",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  rejected: {
    icon: "❌",
    color: "text-red-600",
    bgColor: "bg-red-100 dark:bg-red-900/30",
  },
  withdrawn: {
    icon: "↩️",
    color: "text-gray-600",
    bgColor: "bg-gray-100 dark:bg-gray-900/30",
  },
};

export function ApplicationTimeline({
  applications,
  onDelete,
}: ApplicationTimelineProps) {
  const router = useRouter();
  const updateStatus = useMutation(api.applications.updateApplicationStatus);

  // Sort by applied date (newest first)
  const sortedApplications = [...applications].sort(
    (a, b) => (b.appliedAt || b._creationTime) - (a.appliedAt || a._creationTime)
  );

  const handleStatusChange = async (
    id: Id<"applications">,
    newStatus: ApplicationStatus
  ) => {
    try {
      await updateStatus({ id, status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      {sortedApplications.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          No applications to display
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/50 to-transparent" />

          {/* Timeline items */}
          <div className="space-y-8">
            {sortedApplications.map((app, index) => {
              const config = statusConfig[app.status] || statusConfig.applied;
              const timestamp = app.appliedAt || app._creationTime;

              return (
                <motion.div
                  key={app._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative pl-20"
                >
                  {/* Timeline dot */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                    className={`absolute left-0 top-2 w-12 h-12 rounded-full flex items-center justify-center text-lg ${config.bgColor} border-4 border-background`}
                  >
                    {config.icon}
                  </motion.div>

                  {/* Content card */}
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="bg-card border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1 space-y-1">
                        <h3 className="font-semibold text-base leading-tight">
                          {app.jobTitle}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building2 className="h-4 w-4" />
                          <span>{app.companyName}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <StatusBadge status={app.status as ApplicationStatus} />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreVertical className="h-4 w-4" />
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

                    <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                      {app.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{app.location}</span>
                        </div>
                      )}

                      {app.salary && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <DollarSign className="h-4 w-4" />
                          <span>
                            {formatCurrency(
                              app.salary.offered,
                              app.salary.currency
                            )}
                          </span>
                        </div>
                      )}

                      {app.workArrangement && (
                        <div className="text-muted-foreground">
                          {app.workArrangement}
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(timestamp)}</span>
                      </div>
                    </div>

                    {(app.positionLevel || app.department) && (
                      <div className="flex flex-wrap gap-2">
                        {app.positionLevel && (
                          <Badge variant="outline" className="text-xs">
                            {app.positionLevel}
                          </Badge>
                        )}
                        {app.department && (
                          <Badge variant="outline" className="text-xs">
                            {app.department}
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                      Applied {formatRelativeTime(timestamp)}
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
