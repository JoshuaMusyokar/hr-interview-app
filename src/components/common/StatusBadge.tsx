import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "pending" | "processing" | "completed" | "failed";

interface StatusBadgeProps {
  status: Status;
  showIcon?: boolean;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showIcon = true,
  className,
}) => {
  const getStatusConfig = (status: Status) => {
    switch (status) {
      case "completed":
        return {
          label: "Completed",
          icon: CheckCircle,
          className:
            "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        };
      case "processing":
        return {
          label: "Processing",
          icon: Loader2,
          className:
            "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        };
      case "pending":
        return {
          label: "Pending",
          icon: Clock,
          className:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        };
      case "failed":
        return {
          label: "Failed",
          icon: XCircle,
          className:
            "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
        };
      default:
        return {
          label: "Unknown",
          icon: AlertCircle,
          className:
            "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <Badge
      className={cn("flex items-center space-x-1", config.className, className)}
    >
      {showIcon && (
        <Icon
          className={cn("w-3 h-3", status === "processing" && "animate-spin")}
        />
      )}
      <span>{config.label}</span>
    </Badge>
  );
};

export default StatusBadge;
