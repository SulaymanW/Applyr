"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, File, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface DocumentUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  maxFileSize?: number; // in MB
  acceptedFormats?: string[];
}

const DEFAULT_ACCEPTED = [
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".rtf",
  ".zip",
  ".png",
  ".jpg",
  ".jpeg",
];

export function DocumentUploader({
  onFilesSelected,
  maxFiles = 5,
  maxFileSize = 10, // 10MB default
  acceptedFormats = DEFAULT_ACCEPTED,
}: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const validateFiles = (files: File[]): File[] => {
    const validFiles = files.filter((file) => {
      // Check file size
      if (file.size > maxFileSize * 1024 * 1024) {
        toast.error(`${file.name} exceeds max file size of ${maxFileSize}MB`);
        return false;
      }

      // Check file format
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (!acceptedFormats.includes(ext)) {
        toast.error(
          `${file.name} has unsupported format. Accepted: ${acceptedFormats.join(", ")}`
        );
        return false;
      }

      return true;
    });

    // Check total file count
    const totalFiles = selectedFiles.length + validFiles.length;
    if (totalFiles > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return validFiles.slice(0, Math.max(0, maxFiles - selectedFiles.length));
    }

    return validFiles;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const validFiles = validateFiles(files);

    if (validFiles.length > 0) {
      const newFiles = [...selectedFiles, ...validFiles];
      setSelectedFiles(newFiles);
      onFilesSelected(newFiles);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = validateFiles(files);

    if (validFiles.length > 0) {
      const newFiles = [...selectedFiles, ...validFiles];
      setSelectedFiles(newFiles);
      onFilesSelected(newFiles);
    }
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    onFilesSelected(newFiles);
  };

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="space-y-4">
      <Card
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`transition-colors cursor-pointer ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-dashed border-2 border-muted-foreground/25"
        }`}
      >
        <CardContent className="pt-8 pb-8">
          <div
            className="text-center space-y-4"
            onClick={handleClickUpload}
          >
            <div className="flex justify-center">
              <Upload className="h-10 w-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">
                {isDragging
                  ? "Drop files here"
                  : "Drag and drop files here or click to select"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Max {maxFiles} files, {maxFileSize}MB each
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Supported: {acceptedFormats.join(", ")}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm">
              Select Files
            </Button>
          </div>
        </CardContent>
      </Card>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        accept={acceptedFormats.join(",")}
        className="hidden"
      />

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">
            {selectedFiles.length} file{selectedFiles.length !== 1 ? "s" : ""}{" "}
            selected
          </p>
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <File className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => handleRemoveFile(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-gap-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <AlertCircle className="h-4 w-4 flex-shrink-0 mr-2" />
        <p>
          Documents are stored securely and can be linked to applications for
          easy reference
        </p>
      </div>
    </div>
  );
}
