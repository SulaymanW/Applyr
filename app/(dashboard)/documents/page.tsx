"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DocumentUploader } from "@/components/documents/document-uploader";
import { DocumentCard } from "@/components/documents/document-card";
import { DocumentPreviewModal } from "@/components/documents/document-preview-modal";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Id } from "@/convex/_generated/dataModel";

/**
 * Documents Page
 * Allows users to upload and manage documents (resumes, cover letters, etc)
 */
export default function DocumentsPage() {
  // Fetch documents from Convex
  const documents = useQuery(api.documents.getDocuments) || [];
  const generateUploadUrl = useMutation(api.documents.generateUploadUrl);
  const createDocument = useMutation(api.documents.createDocument);
  const deleteDocumentMutation = useMutation(api.documents.deleteDocument);

  const [isUploading, setIsUploading] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<any>(null);

  const handleFilesSelected = async (files: File[]) => {
    setIsUploading(true);

    try {
      // Upload each file to Convex storage
      for (const file of files) {
        // Step 1: Generate upload URL
        const uploadUrl = await generateUploadUrl();

        // Step 2: Upload file to Convex storage
        const uploadResult = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });

        const { storageId } = await uploadResult.json();

        // Step 3: Determine document type based on filename
        const fileName = file.name.toLowerCase();
        let docType: "resume" | "cover_letter" | "certificate" | "portfolio" | "other" = "other";

        if (fileName.includes("resume") || fileName.includes("cv")) {
          docType = "resume";
        } else if (fileName.includes("cover")) {
          docType = "cover_letter";
        } else if (fileName.includes("certificate") || fileName.includes("cert")) {
          docType = "certificate";
        } else if (fileName.includes("portfolio")) {
          docType = "portfolio";
        }

        // Step 4: Create document record in database
        await createDocument({
          name: file.name,
          type: docType,
          fileId: storageId as Id<"_storage">,
          fileSize: file.size,
          mimeType: file.type,
          tags: [],
          isCurrent: docType === "resume", // Mark resumes as current by default
        });
      }

      toast.success(`${files.length} file(s) uploaded successfully`);
      setShowUploader(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload files");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (id: string) => {
    const doc = documents.find((d) => d._id === id);
    if (doc && doc.fileId) {
      // Get the file URL from Convex storage
      const url = await fetch(`${process.env.NEXT_PUBLIC_CONVEX_URL}/api/storage/${doc.fileId}`);
      const blob = await url.blob();

      // Create download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success(`Downloaded ${doc.name}`);
    }
  };

  const handleView = (id: string) => {
    const doc = documents.find((d) => d._id === id);
    if (doc) {
      setPreviewDocument(doc);
    }
  };

  const handleDelete = async (id: string) => {
    const doc = documents.find((d) => d._id === id);
    try {
      await deleteDocumentMutation({ id: id as Id<"documents"> });
      toast.success(`${doc?.name} deleted`);
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete document");
    }
  };

  const resumeCount = documents.filter((d) => d.type === "resume").length;
  const coverLetterCount = documents.filter((d) => d.type === "cover_letter").length;
  const otherCount = documents.length - resumeCount - coverLetterCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Upload and manage your resumes, cover letters, and other documents"
        action={{
          label: "Upload Document",
          icon: <Upload className="h-4 w-4" />,
          onClick: () => setShowUploader(!showUploader),
        }}
      />

      {/* Upload Section */}
      <AnimatePresence>
        {showUploader && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <div className="p-6">
                <h3 className="font-semibold mb-4">Upload Documents</h3>
                <DocumentUploader
                  onFilesSelected={handleFilesSelected}
                  maxFiles={10}
                  maxFileSize={20}
                  acceptedFormats={[
                    ".pdf",
                    ".doc",
                    ".docx",
                    ".txt",
                    ".rtf",
                    ".zip",
                    ".png",
                    ".jpg",
                    ".jpeg",
                  ]}
                />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
          title="No documents yet"
          description="Upload your resumes, cover letters, and other documents to keep them organized"
          action={{
            label: "Upload Document",
            onClick: () => setShowUploader(true),
          }}
        />
      ) : (
        <>
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Total Documents</p>
              <p className="text-2xl font-bold">{documents.length}</p>
            </Card>
            {resumeCount > 0 && (
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">Resumes</p>
                <p className="text-2xl font-bold">{resumeCount}</p>
              </Card>
            )}
            {coverLetterCount > 0 && (
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">Cover Letters</p>
                <p className="text-2xl font-bold">{coverLetterCount}</p>
              </Card>
            )}
          </div>

          {/* Documents Tabs */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All ({documents.length})</TabsTrigger>
              {resumeCount > 0 && (
                <TabsTrigger value="resumes">Resumes ({resumeCount})</TabsTrigger>
              )}
              {coverLetterCount > 0 && (
                <TabsTrigger value="covers">
                  Cover Letters ({coverLetterCount})
                </TabsTrigger>
              )}
              {otherCount > 0 && (
                <TabsTrigger value="other">Other ({otherCount})</TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                  {documents.map((doc) => (
                    <DocumentCard
                      key={doc._id}
                      id={doc._id}
                      name={doc.name}
                      size={doc.fileSize || 0}
                      type={doc.mimeType || ""}
                      uploadedAt={doc._creationTime}
                      linkedApplications={doc.linkedApplications?.length || 0}
                      onDownload={() => handleDownload(doc._id)}
                      onView={() => handleView(doc._id)}
                      onDelete={() => handleDelete(doc._id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </TabsContent>

            {resumeCount > 0 && (
              <TabsContent value="resumes" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence>
                    {documents
                      .filter((d) => d.type === "resume")
                      .map((doc) => (
                        <DocumentCard
                          key={doc._id}
                          id={doc._id}
                          name={doc.name}
                          size={doc.fileSize || 0}
                          type={doc.mimeType || ""}
                          uploadedAt={doc._creationTime}
                          linkedApplications={doc.linkedApplications?.length || 0}
                          onDownload={() => handleDownload(doc._id)}
                          onView={() => handleView(doc._id)}
                          onDelete={() => handleDelete(doc._id)}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </TabsContent>
            )}

            {coverLetterCount > 0 && (
              <TabsContent value="covers" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence>
                    {documents
                      .filter((d) => d.type === "cover_letter")
                      .map((doc) => (
                        <DocumentCard
                          key={doc._id}
                          id={doc._id}
                          name={doc.name}
                          size={doc.fileSize || 0}
                          type={doc.mimeType || ""}
                          uploadedAt={doc._creationTime}
                          linkedApplications={doc.linkedApplications?.length || 0}
                          onDownload={() => handleDownload(doc._id)}
                          onView={() => handleView(doc._id)}
                          onDelete={() => handleDelete(doc._id)}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </TabsContent>
            )}

            {otherCount > 0 && (
              <TabsContent value="other" className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence>
                    {documents
                      .filter(
                        (d) => d.type !== "resume" && d.type !== "cover_letter"
                      )
                      .map((doc) => (
                        <DocumentCard
                          key={doc._id}
                          id={doc._id}
                          name={doc.name}
                          size={doc.fileSize || 0}
                          type={doc.mimeType || ""}
                          uploadedAt={doc._creationTime}
                          linkedApplications={doc.linkedApplications?.length || 0}
                          onDownload={() => handleDownload(doc._id)}
                          onView={() => handleView(doc._id)}
                          onDelete={() => handleDelete(doc._id)}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </>
      )}

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        document={previewDocument}
        open={!!previewDocument}
        onOpenChange={(open) => !open && setPreviewDocument(null)}
      />
    </div>
  );
}
