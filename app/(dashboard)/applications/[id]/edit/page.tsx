"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import {
  ApplicationForm,
  type ApplicationFormValues,
} from "@/components/applications/application-form";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function EditApplicationPage() {
  const params = useParams();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const applicationId = params.id as Id<"applications">;
  const application = useQuery(api.applications.getApplication, { id: applicationId });
  const updateApplication = useMutation(api.applications.updateApplication);

  if (application === undefined) {
    return <LoadingPage />;
  }

  if (!application) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Not Found"
          description="The application you're looking for doesn't exist."
        />
        <EmptyState
          title="Application not found"
          description="It may have been deleted or you don't have access to it."
          action={
            <Button onClick={() => router.push("/applications")}>
              Back to Applications
            </Button>
          }
        />
      </div>
    );
  }

  const defaultValues: Partial<ApplicationFormValues> = {
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    positionLevel: application.positionLevel,
    department: application.department,
    jobUrl: application.jobUrl || "",
    applicationMethod: application.applicationMethod,
    status: application.status,
    location: application.location,
    workArrangement: application.workArrangement as any,
    salaryOffered: application.salary?.offered?.toString() || "",
    salaryCurrency: application.salary?.currency || "USD",
    notes: application.notes,
    priority: application.priority,
  };

  const handleSubmit = async (values: ApplicationFormValues) => {
    setIsSubmitting(true);

    try {
      const applicationData = {
        companyName: values.companyName,
        jobTitle: values.jobTitle,
        positionLevel: values.positionLevel,
        department: values.department,
        jobUrl: values.jobUrl,
        applicationMethod: values.applicationMethod,
        status: values.status,
        location: values.location,
        workArrangement: values.workArrangement,
        salary: values.salaryOffered
          ? {
              offered: parseFloat(values.salaryOffered),
              currency: values.salaryCurrency,
            }
          : undefined,
        notes: values.notes,
        priority: values.priority,
      };

      await updateApplication({ id: applicationId, ...applicationData });
      toast.success("Application updated successfully!");
      router.push(`/applications/${applicationId}`);
    } catch (error) {
      console.error("Error updating application:", error);
      toast.error("Failed to update application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push(`/applications/${applicationId}`)}
          className="h-10 w-10"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <PageHeader
          title="Edit Application"
          description={`${application.jobTitle} at ${application.companyName}`}
        />
      </div>

      <Card>
        <CardContent className="pt-6">
          <ApplicationForm
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Save Changes"
          />
        </CardContent>
      </Card>
    </div>
  );
}
