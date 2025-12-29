"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Filter, X } from "lucide-react";
import { APPLICATION_STATUSES, WORK_ARRANGEMENTS } from "@/lib/constants";

export interface ApplicationFilters {
  statuses: string[];
  workArrangements: string[];
  hasInterview?: boolean;
  hasOffer?: boolean;
}

interface ApplicationFiltersProps {
  filters: ApplicationFilters;
  onFiltersChange: (filters: ApplicationFilters) => void;
  className?: string;
}

export function ApplicationFilters({
  filters,
  onFiltersChange,
  className,
}: ApplicationFiltersProps) {
  const activeFilterCount =
    filters.statuses.length +
    filters.workArrangements.length +
    (filters.hasInterview ? 1 : 0) +
    (filters.hasOffer ? 1 : 0);

  const toggleStatus = (status: string) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status];
    onFiltersChange({ ...filters, statuses: newStatuses });
  };

  const toggleWorkArrangement = (arrangement: string) => {
    const newArrangements = filters.workArrangements.includes(arrangement)
      ? filters.workArrangements.filter((a) => a !== arrangement)
      : [...filters.workArrangements, arrangement];
    onFiltersChange({ ...filters, workArrangements: newArrangements });
  };

  const clearFilters = () => {
    onFiltersChange({
      statuses: [],
      workArrangements: [],
      hasInterview: false,
      hasOffer: false,
    });
  };

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-1 px-1.5 py-0">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.entries(APPLICATION_STATUSES).map(([key, value]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={filters.statuses.includes(value)}
                onCheckedChange={() => toggleStatus(value)}
              >
                {value}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuLabel>Work Arrangement</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.entries(WORK_ARRANGEMENTS).map(([key, value]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={filters.workArrangements.includes(value)}
                onCheckedChange={() => toggleWorkArrangement(value)}
              >
                {value}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={filters.hasInterview || false}
              onCheckedChange={(checked) =>
                onFiltersChange({ ...filters, hasInterview: checked })
              }
            >
              Has Interview
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.hasOffer || false}
              onCheckedChange={(checked) =>
                onFiltersChange({ ...filters, hasOffer: checked })
              }
            >
              Has Offer
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {filters.statuses.map((status) => (
            <Badge
              key={status}
              variant="secondary"
              className="gap-1 pl-2 pr-1"
            >
              {status}
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={() => toggleStatus(status)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
          {filters.workArrangements.map((arrangement) => (
            <Badge
              key={arrangement}
              variant="secondary"
              className="gap-1 pl-2 pr-1"
            >
              {arrangement}
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={() => toggleWorkArrangement(arrangement)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
