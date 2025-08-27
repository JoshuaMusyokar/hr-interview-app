import type { Interview } from "./interview";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
  duration?: number;
}

export interface FilterOptions {
  status?: Interview["status"][];
  dateRange?: {
    start: string;
    end: string;
  };
  position?: string[];
  tags?: string[];
  search?: string;
}

export interface SortOptions {
  field: keyof Interview;
  direction: "asc" | "desc";
}
