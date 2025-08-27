export interface Interview {
  id: string;
  title: string;
  candidateName: string;
  position: string;
  interviewerName: string;
  date: string;
  duration: number;
  status: "pending" | "processing" | "completed" | "failed";
  audioUrl: string;
  transcriptId?: string;
  analysisId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
