"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DocumentUploader } from "@/components/documents/document-uploader";
import { DocumentCard } from "@/components/documents/document-card";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number;
  linkedApplications: number;
}

/**
 * Documents Page
 * Allows users to upload and manage documents (resumes, cover letters, etc)
 */
export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([
    // Mock data for demonstration
    {
      id: "1",
      name: "Resume_2024.pdf",
      size: 250000,
      type: "application/pdf",
      uploadedAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
      linkedApplications: 5,
    },
    {
      id: "2",
      name: "Cover_Letter_Template.docx",
      size: 45000,
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      uploadedAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
      linkedApplications: 2,
    },
  ]);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploader, setShowUploader] = useState(false);

  const handleFilesSelected = async (files: File[]) => {
    setIsUploading(true);

    try {
      // Simulate file upload delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Add documents to list
      const newDocuments: Document[] = files.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: Date.now(),
        linkedApplications: 0,
      }));

      setDocuments([...newDocuments, ...documents]);
      toast.success(`${files.length} file(s) uploaded successfully`);
      setShowUploader(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload files");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    if (doc) {
      toast.success(`Downloading ${doc.name}...`);
      // In a real app, this would trigger an actual download
    }
  };

  const handleView = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    if (doc) {
      toast.info(`Opening preview for ${doc.name}`);
      // In a real app, this would open a preview modal
    }
  };

  const handleDelete = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    setDocuments(documents.filter((d) => d.id !== id));
    toast.success(`${doc?.name} deleted`);
  };

  const resumeCount = documents.filter((d) =>
    d.name.toLowerCase().includes("resume")
  ).length;
  const coverLetterCount = documents.filter((d) =>
    d.name.toLowerCase().includes("cover")
  ).length;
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
                      key={doc.id}
                      {...doc}
                      onDownload={() => handleDownload(doc.id)}
                      onView={() => handleView(doc.id)}
                      onDelete={() => handleDelete(doc.id)}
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
                      .filter((d) => d.name.toLowerCase().includes("resume"))
                      .map((doc) => (
                        <DocumentCard
                          key={doc.id}
                          {...doc}
                          onDownload={() => handleDownload(doc.id)}
                          onView={() => handleView(doc.id)}
                          onDelete={() => handleDelete(doc.id)}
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
                      .filter((d) => d.name.toLowerCase().includes("cover"))
                      .map((doc) => (
                        <DocumentCard
                          key={doc.id}
                          {...doc}
                          onDownload={() => handleDownload(doc.id)}
                          onView={() => handleView(doc.id)}
                          onDelete={() => handleDelete(doc.id)}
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
                        (d) =>
                          !d.name.toLowerCase().includes("resume") &&
                          !d.name.toLowerCase().includes("cover")
                      )
                      .map((doc) => (
                        <DocumentCard
                          key={doc.id}
                          {...doc}
                          onDownload={() => handleDownload(doc.id)}
                          onView={() => handleView(doc.id)}
                          onDelete={() => handleDelete(doc.id)}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </>
      )}
    </div>
  );
}
