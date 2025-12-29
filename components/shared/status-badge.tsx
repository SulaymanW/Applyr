"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Clock,
  MessageSquare,
  Gift,
  CheckCircle2,
  XCircle,
  MinusCircle,
} from "lucide-react";

export type ApplicationStatus =
  | "applied"
  | "interview"
  | "offer"
  | "accepted"
  | "rejected"
  | "withdrawn";

interface StatusBadgeProps {
  status: ApplicationStatus;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const statusConfig: Record<
  ApplicationStatus,
  {
    label: string;
    icon: React.ElementType;
    className: string;
  }
> = {
  applied: {
    label: "Applied",
    icon: Clock,
    className: "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 dark:text-blue-400",
  },
  interview: {
    label: "Interview",
    icon: MessageSquare,
    className: "bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 dark:text-purple-400",
  },
  offer: {
    label: "Offer",
    icon: Gift,
    className: "bg-green-500/10 text-green-600 hover:bg-green-500/20 dark:text-green-400",
  },
  accepted: {
    label: "Accepted",
    icon: CheckCircle2,
    className: "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400",
  },
  withdrawn: {
    label: "Withdrawn",
    icon: MinusCircle,
    className: "bg-gray-500/10 text-gray-600 hover:bg-gray-500/20 dark:text-gray-400",
  },
};

const sizeClasses = {
  sm: "text-xs px-2 py-0.5",
  md: "text-sm px-2.5 py-0.5",
  lg: "text-sm px-3 py-1",
};

const iconSizes = {
  sm: "h-3 w-3",
  md: "h-3.5 w-3.5",
  lg: "h-4 w-4",
};

export function StatusBadge({
  status,
  showIcon = true,
  size = "md",
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium border-0 gap-1.5",
        config.className,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {config.label}
    </Badge>
  );
}

// Export the config for use in other components
export { statusConfig };
