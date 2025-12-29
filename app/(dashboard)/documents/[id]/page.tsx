"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, formatFileSize } from "@/lib/utils";
import {
  ChevronLeft,
  Download,
  ExternalLink,
  FileText,
  FileCode,
  Image,
  Archive,
  File,
  Clock,
  HardDrive,
} from "lucide-react";
import { toast } from "sonner";

interface DocumentPreviewProps {}

const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return { Icon: FileText, color: "text-red-600", label: "PDF Document" };
  if (type.includes("word") || type.includes("document"))
    return { Icon: FileText, color: "text-blue-600", label: "Word Document" };
  if (type.includes("image"))
    return { Icon: Image, color: "text-purple-600", label: "Image" };
  if (type.includes("zip") || type.includes("archive"))
    return { Icon: Archive, color: "text-amber-600", label: "Archive" };
  if (type.includes("code") || type.includes("text"))
    return { Icon: FileCode, color: "text-green-600", label: "Text Document" };
  return { Icon: File, color: "text-gray-600", label: "Document" };
};

const canPreviewInBrowser = (type: string): boolean => {
  return (
    type.includes("image") ||
    type.includes("pdf") ||
    type.includes("text") ||
    type === "application/json"
  );
};

export default function DocumentPreviewPage(): React.ReactElement {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Note: In a real implementation, this would fetch from Convex using the document ID
  // For now, we'll show a placeholder that indicates this page is set up for future integration

  const mockDocument = {
    id: "1",
    name: "Resume_2024.pdf",
    size: 250000,
    type: "application/pdf",
    uploadedAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    linkedApplications: 5,
  };

  const { Icon, color, label } = getFileIcon(mockDocument.type);
  const canPreview = canPreviewInBrowser(mockDocument.type);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      // Simulate download
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(`${mockDocument.name} download started`);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download document");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenExternal = () => {
    toast.info("Opening document in new window");
    // In a real implementation, this would open the document URL
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push("/documents")}
          className="h-10 w-10"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <PageHeader
          title="Document Preview"
          description={mockDocument.name}
        />
      </div>

      {/* Document Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-lg bg-muted ${color}`}>
              <Icon className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold break-words">{mockDocument.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-3">
            {/* File Size */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">File Size</p>
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatFileSize(mockDocument.size)}</span>
              </div>
            </div>

            {/* Uploaded Date */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Uploaded</p>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {formatRelativeTime(mockDocument.uploadedAt)}
                </span>
              </div>
            </div>

            {/* Linked Applications */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Linked Applications</p>
              <p className="text-sm">{mockDocument.linkedApplications} application{mockDocument.linkedApplications !== 1 ? "s" : ""}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Area */}
      {canPreview ? (
        <Card>
          <CardHeader>
            <h3 className="font-semibold">Preview</h3>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6">
            {mockDocument.type.includes("image") ? (
              <div className="flex items-center justify-center bg-muted rounded-lg p-8">
                <Image className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground ml-2">Image preview would display here</p>
              </div>
            ) : mockDocument.type.includes("pdf") ? (
              <div className="flex items-center justify-center bg-muted rounded-lg p-8 h-96">
                <div className="text-center">
                  <FileText className="h-16 w-16 text-red-600 mx-auto mb-4" />
                  <p className="text-muted-foreground">PDF preview would display here</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    PDF embedded viewer can be integrated with a library like pdfjs
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center bg-muted rounded-lg p-8">
                <File className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground ml-2">Preview not available for this file type</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 p-6 bg-muted/50 rounded-lg">
              <File className="h-8 w-8 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="font-medium">Preview not available</p>
                <p className="text-sm text-muted-foreground">
                  This file type cannot be previewed in the browser. Please download it to view.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={handleDownload} disabled={isLoading} className="gap-2">
          <Download className="h-4 w-4" />
          {isLoading ? "Downloading..." : "Download"}
        </Button>
        <Button variant="outline" onClick={handleOpenExternal} className="gap-2">
          <ExternalLink className="h-4 w-4" />
          Open External
        </Button>
        <Button variant="outline" onClick={() => router.push("/documents")}>
          Back to Documents
        </Button>
      </div>
    </div>
  );
}
