"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, formatFileSize } from "@/lib/utils";
import {
  Download,
  ExternalLink,
  FileText,
  FileCode,
  Image,
  Archive,
  File,
  Clock,
  HardDrive,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number;
  linkedApplications: number;
}

interface DocumentPreviewModalProps {
  document: Document | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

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

export function DocumentPreviewModal({ document, open, onOpenChange }: DocumentPreviewModalProps) {
  if (!document) return null;

  const { Icon, color, label } = getFileIcon(document.type);
  const canPreview = canPreviewInBrowser(document.type);

  const handleDownload = () => {
    toast.success(`${document.name} download started`);
    // In a real implementation, this would trigger actual download
  };

  const handleOpenExternal = () => {
    toast.info("Opening document in new window");
    // In a real implementation, this would open the document URL
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-muted ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{document.name}</div>
              <div className="text-sm text-muted-foreground font-normal">{label}</div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Separator />

        {/* Document Info */}
        <div className="grid gap-4 sm:grid-cols-3 py-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">File Size</p>
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{formatFileSize(document.size)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Uploaded</p>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{formatRelativeTime(document.uploadedAt)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Linked Applications</p>
            <p className="text-sm">
              {document.linkedApplications} application{document.linkedApplications !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <Separator />

        {/* Preview Area */}
        <div className="py-4">
          <h3 className="font-semibold mb-4">Preview</h3>
          {canPreview ? (
            <div className="rounded-lg border bg-muted/20">
              {document.type.includes("image") ? (
                <div className="flex items-center justify-center p-12">
                  <div className="text-center">
                    <Image className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Image preview would display here</p>
                  </div>
                </div>
              ) : document.type.includes("pdf") ? (
                <div className="flex items-center justify-center p-12 min-h-[400px]">
                  <div className="text-center">
                    <FileText className="h-16 w-16 text-red-600 mx-auto mb-4" />
                    <p className="text-muted-foreground font-medium">PDF Preview</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      PDF embedded viewer would display here
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Can be integrated with react-pdf or pdfjs
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center p-12">
                  <div className="text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Text preview would display here</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border bg-muted/20 p-8">
              <div className="flex items-center gap-4">
                <File className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="font-medium">Preview not available</p>
                  <p className="text-sm text-muted-foreground">
                    This file type cannot be previewed in the browser. Please download it to view.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button onClick={handleDownload} className="gap-2">
            <Download className="h-4 w-4" />
            Download
          </Button>
          <Button variant="outline" onClick={handleOpenExternal} className="gap-2">
            <ExternalLink className="h-4 w-4" />
            Open External
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="ml-auto">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
