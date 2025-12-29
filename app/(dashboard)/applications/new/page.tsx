"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/shared/page-header";
import {
  ApplicationForm,
  type ApplicationFormValues,
} from "@/components/applications/application-form";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function NewApplicationPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createApplication = useMutation(api.applications.createApplication);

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

      await createApplication(applicationData);
      toast.success("Application created successfully!");
      router.push("/applications");
    } catch (error) {
      console.error("Error creating application:", error);
      toast.error("Failed to create application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Add New Application"
        description="Track a new job application"
      />

      <Card>
        <CardContent className="pt-6">
          <ApplicationForm
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Create Application"
          />
        </CardContent>
      </Card>
    </div>
  );
}
