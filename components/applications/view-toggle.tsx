"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LayoutGrid, List, Kanban, Clock } from "lucide-react";

export type ViewMode = "cards" | "table" | "kanban" | "timeline";

interface ViewToggleProps {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  className?: string;
}

const views: { id: ViewMode; icon: React.ElementType; label: string }[] = [
  { id: "cards", icon: LayoutGrid, label: "Cards" },
  { id: "table", icon: List, label: "Table" },
  { id: "kanban", icon: Kanban, label: "Kanban" },
  { id: "timeline", icon: Clock, label: "Timeline" },
];

export function ViewToggle({ view, onViewChange, className }: ViewToggleProps) {
  return (
    <div className={cn("flex items-center gap-1 rounded-lg border p-1", className)}>
      {views.map((v) => {
        const Icon = v.icon;
        return (
          <Button
            key={v.id}
            variant={view === v.id ? "secondary" : "ghost"}
            size="sm"
            className={cn(
              "h-8 px-3 gap-2",
              view === v.id && "bg-muted"
            )}
            onClick={() => onViewChange(v.id)}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{v.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
