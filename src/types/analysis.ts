export interface KeywordAnalysis {
  word: string;
  frequency: number;
  sentiment?: "positive" | "negative" | "neutral";
  context: string[];
}

export interface SentimentAnalysis {
  overall: "positive" | "negative" | "neutral";
  score: number;
  segments: {
    segmentId: string;
    sentiment: "positive" | "negative" | "neutral";
    score: number;
  }[];
}

export interface QuestionAnswer {
  question: string;
  answer: string;
  questionSegmentId: string;
  answerSegmentIds: string[];
  category?: string;
  quality?: "excellent" | "good" | "fair" | "poor";
}

export interface InterviewAnalysis {
  id: string;
  interviewId: string;
  summary: string;
  keywords: KeywordAnalysis[];
  sentiment: SentimentAnalysis;
  questionAnswers: QuestionAnswer[];
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
  overallScore?: number;
  createdAt: string;
}
//
export interface AnalysisQuestion {
  q: string;
  a: string;
}

export interface AnalysisData {
  summary: string;
  sentiment: string;
  keywords: string[];
  questions: AnalysisQuestion[];
}
