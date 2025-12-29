"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ApplicationCard } from "@/components/applications/application-card";
import { ApplicationKanban } from "@/components/applications/application-kanban";
import { ApplicationTimeline } from "@/components/applications/application-timeline";
import { ViewToggle, type ViewMode } from "@/components/applications/view-toggle";
import {
  ApplicationFilters,
  type ApplicationFilters as FilterType,
} from "@/components/applications/application-filters";
import { Plus, Briefcase } from "lucide-react";
import { toast } from "sonner";

export default function ApplicationsPage() {
  const router = useRouter();
  const [view, setView] = useState<ViewMode>("cards");
  const [filters, setFilters] = useState<FilterType>({
    statuses: [],
    workArrangements: [],
  });
  const [deleteId, setDeleteId] = useState<Id<"applications"> | null>(null);

  // Fetch applications
  const applications = useQuery(api.applications.getApplications);
  const deleteApplication = useMutation(api.applications.deleteApplication);

  // Filter applications
  const filteredApplications = useMemo(() => {
    if (!applications) return [];

    return applications.filter((app) => {
      // Status filter
      if (filters.statuses.length > 0 && !filters.statuses.includes(app.status)) {
        return false;
      }

      // Work arrangement filter
      if (
        filters.workArrangements.length > 0 &&
        app.workArrangement &&
        !filters.workArrangements.includes(app.workArrangement)
      ) {
        return false;
      }

      // Has interview filter
      if (filters.hasInterview && (!app.interviews || app.interviews.length === 0)) {
        return false;
      }

      // Has offer filter
      if (filters.hasOffer && app.status !== "offer" && app.status !== "accepted") {
        return false;
      }

      return true;
    });
  }, [applications, filters]);

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await deleteApplication({ id: deleteId });
      toast.success("Application deleted successfully");
      setDeleteId(null);
    } catch (error) {
      toast.error("Failed to delete application");
    }
  };

  if (applications === undefined) {
    return <LoadingPage text="Loading applications..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Track and manage your job applications"
        action={{
          label: "Add Application",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => router.push("/applications/new"),
        }}
      />

      {/* Filters and View Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ApplicationFilters filters={filters} onFiltersChange={setFilters} />
        <ViewToggle view={view} onViewChange={setView} />
      </div>

      {/* Applications Display */}
      {filteredApplications.length === 0 ? (
        applications.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
            title="No applications yet"
            description="Start tracking your job search by adding your first application"
            action={{
              label: "Add Application",
              onClick: () => router.push("/applications/new"),
            }}
          />
        ) : (
          <EmptyState
            icon={<Briefcase className="h-8 w-8 text-muted-foreground" />}
            title="No matching applications"
            description="Try adjusting your filters to see more results"
          />
        )
      ) : (
        <div>
          {view === "cards" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredApplications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  onDelete={(id) => setDeleteId(id as Id<"applications">)}
                />
              ))}
            </div>
          )}

          {view === "table" && (
            <div className="rounded-lg border bg-card p-6 text-center text-muted-foreground">
              Table view coming soon
            </div>
          )}

          {view === "kanban" && (
            <ApplicationKanban
              applications={filteredApplications}
              onDelete={(id) => setDeleteId(id)}
            />
          )}

          {view === "timeline" && (
            <ApplicationTimeline
              applications={filteredApplications}
              onDelete={(id) => setDeleteId(id)}
            />
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Application"
        description="Are you sure you want to delete this application? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
