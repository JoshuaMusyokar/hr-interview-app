import React from "react";
import {
  FileAudio,
  FileVideo,
  FileText,
  File,
  Download,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FileIconProps {
  fileType?: string;
  fileName?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  variant?: "default" | "play" | "download";
}

const FileIcon: React.FC<FileIconProps> = ({
  fileType,
  fileName,
  size = "md",
  className,
  variant = "default",
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const getIcon = () => {
    if (variant === "play") return Play;
    if (variant === "download") return Download;

    if (fileType) {
      if (fileType.startsWith("audio/")) return FileAudio;
      if (fileType.startsWith("video/")) return FileVideo;
      if (fileType.includes("text") || fileType.includes("pdf"))
        return FileText;
    }

    if (fileName) {
      const extension = fileName.split(".").pop()?.toLowerCase();
      switch (extension) {
        case "mp3":
        case "wav":
        case "m4a":
        case "aac":
          return FileAudio;
        case "mp4":
        case "mov":
        case "avi":
        case "mkv":
          return FileVideo;
        case "txt":
        case "pdf":
        case "doc":
        case "docx":
          return FileText;
        default:
          return File;
      }
    }

    return File;
  };

  const Icon = getIcon();

  return (
    <Icon
      className={cn(sizeClasses[size], "text-muted-foreground", className)}
    />
  );
};

export default FileIcon;
