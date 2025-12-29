"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge, type ApplicationStatus } from "@/components/shared/status-badge";
import { formatRelativeTime, formatCurrency, cn } from "@/lib/utils";
import {
  MoreHorizontal,
  ExternalLink,
  Pencil,
  Trash2,
  MapPin,
  Building2,
  Calendar,
  Star,
  StarOff,
} from "lucide-react";
import { Doc } from "@/convex/_generated/dataModel";

interface ApplicationCardProps {
  application: Doc<"applications">;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: string) => void;
  className?: string;
}

export function ApplicationCard({
  application,
  onDelete,
  onStatusChange,
  className,
}: ApplicationCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/applications/${application._id}`);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/applications/${application._id}/edit`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(application._id);
  };

  const handleOpenUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (application.jobUrl) {
      window.open(application.jobUrl, "_blank");
    }
  };

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-md hover:border-primary/50 card-hover",
        className
      )}
      onClick={handleClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            {/* Company Logo Placeholder */}
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-lg font-semibold">
              {application.companyName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold leading-none truncate">
                {application.jobTitle}
              </h3>
              <p className="text-sm text-muted-foreground truncate mt-1">
                {application.companyName}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {application.jobUrl && (
                <DropdownMenuItem onClick={handleOpenUrl}>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Job Posting
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <div className="flex flex-col gap-3">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <StatusBadge status={application.status as ApplicationStatus} />
            {application.priority && application.priority >= 8 && (
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>

          {/* Details */}
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            {application.location && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{application.location}</span>
              </div>
            )}
            {application.workArrangement && (
              <div className="flex items-center gap-1">
                <Building2 className="h-3 w-3" />
                <span className="capitalize">{application.workArrangement}</span>
              </div>
            )}
            {application.appliedAt && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{formatRelativeTime(application.appliedAt)}</span>
              </div>
            )}
          </div>

          {/* Salary if available */}
          {application.salary?.offered && (
            <div className="text-sm font-medium text-primary">
              {formatCurrency(
                application.salary.offered,
                application.salary.currency
              )}
            </div>
          )}

          {/* Tags */}
          {application.tags && application.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {application.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs"
                >
                  {tag}
                </span>
              ))}
              {application.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{application.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
