"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  File,
  FileText,
  FileCode,
  Image,
  Archive,
  Download,
  Eye,
  Trash2,
  MoreVertical,
  Clock,
} from "lucide-react";
import { formatRelativeTime, formatFileSize } from "@/lib/utils";
import { motion } from "framer-motion";

interface DocumentCardProps {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number;
  linkedApplications?: number;
  onDownload: () => void;
  onView: () => void;
  onDelete: () => void;
}

const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return { Icon: FileText, color: "text-red-600" };
  if (type.includes("word") || type.includes("document"))
    return { Icon: FileText, color: "text-blue-600" };
  if (type.includes("image"))
    return { Icon: Image, color: "text-purple-600" };
  if (type.includes("zip") || type.includes("archive"))
    return { Icon: Archive, color: "text-amber-600" };
  if (type.includes("code") || type.includes("text"))
    return { Icon: FileCode, color: "text-green-600" };
  return { Icon: File, color: "text-gray-600" };
};

export function DocumentCard({
  id,
  name,
  size,
  type,
  uploadedAt,
  linkedApplications = 0,
  onDownload,
  onView,
  onDelete,
}: DocumentCardProps) {
  const { Icon, color } = getFileIcon(type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`p-2 rounded-lg bg-muted ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-sm line-clamp-2 break-words">
                {name}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatFileSize(size)}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 flex-shrink-0"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={onDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Uploaded {formatRelativeTime(uploadedAt)}</span>
          </div>

          {linkedApplications > 0 && (
            <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
              <span className="font-medium">
                Linked to {linkedApplications} application
                {linkedApplications !== 1 ? "s" : ""}
              </span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={onView}
            >
              <Eye className="mr-2 h-3 w-3" />
              Preview
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1"
              onClick={onDownload}
            >
              <Download className="mr-2 h-3 w-3" />
              Download
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
