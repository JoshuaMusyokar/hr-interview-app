export interface TranscriptSegment {
  id: string;
  speaker: "interviewer" | "candidate";
  text: string;
  startTime: number;
  endTime: number;
  confidence?: number;
}

export interface Transcript {
  id: string;
  interviewId: string;
  segments: TranscriptSegment[];
  totalDuration: number;
  createdAt: string;
}

export interface TranscriptHighlight {
  segmentId: string;
  startIndex: number;
  endIndex: number;
  tag: string;
  note?: string;
  createdAt: string;
}
export interface TranscriptEntry {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptData {
  audio_url: string;
  language: string;
  duration_sec: number;
  transcript: TranscriptEntry[];
}
