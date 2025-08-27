// src/pages/InterviewDetail.tsx
import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, Share, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TranscriptViewer from "@/components/interview/TranscriptView";
import AudioPlayer from "@/components/interview/AudioPlayer";
import AnalysisPanel from "@/components/interview/AnalysisPanel";
import TaggingTools from "@/components/interview/TaggingTool";
import ExportOptions from "@/components/interview/ExportOptions";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { interviewService } from "@/services/interviewService";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

const InterviewDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = React.useState("transcript");

  const {
    data: interview,
    isLoading: interviewLoading,
    error: interviewError,
  } = useQuery({
    queryKey: ["interview", id],
    queryFn: () => interviewService.getInterview(id!),
    enabled: !!id,
  });

  const { data: transcript, isLoading: transcriptLoading } = useQuery({
    queryKey: ["transcript", id],
    queryFn: () => interviewService.getTranscript(id!),
    enabled: Boolean(
      id && interview?.success && interview?.data?.status === "completed"
    ),
  });

  const { data: analysis, isLoading: analysisLoading } = useQuery({
    queryKey: ["analysis", id],
    queryFn: () => interviewService.getAnalysis(id!),
    enabled: Boolean(
      id && interview?.success && interview?.data?.status === "completed"
    ),
  });

  // Keyboard shortcuts
  useKeyboardShortcuts({
    " ": () => {
      // Toggle play/pause (handled by AudioPlayer component)
    },
    ArrowLeft: () => {
      // Seek backward (handled by AudioPlayer component)
    },
    ArrowRight: () => {
      // Seek forward (handled by AudioPlayer component)
    },
    t: () => setActiveTab("transcript"),
    a: () => setActiveTab("analysis"),
    g: () => setActiveTab("tagging"),
  });

  if (interviewLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (interviewError || !interview?.success || !interview?.data) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Failed to load interview</p>
            <Button asChild className="mt-4">
              <Link to="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const interviewData = interview.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" asChild>
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{interviewData.title}</h1>
            <p className="text-muted-foreground">
              {interviewData.candidateName} • {interviewData.position}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
          <ExportOptions interview={interviewData} />
        </div>
      </div>

      {/* Audio Player */}
      <Card>
        <CardContent className="p-6">
          <AudioPlayer
            audioUrl={interviewData.audioUrl}
            transcript={transcript?.success ? transcript.data : undefined}
          />
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="transcript">
                Transcript
                <kbd className="ml-2 text-xs bg-muted px-1 rounded">T</kbd>
              </TabsTrigger>
              <TabsTrigger value="analysis">
                Analysis
                <kbd className="ml-2 text-xs bg-muted px-1 rounded">A</kbd>
              </TabsTrigger>
              <TabsTrigger value="tagging">
                Tagging
                <kbd className="ml-2 text-xs bg-muted px-1 rounded">G</kbd>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="transcript" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Interview Transcript</CardTitle>
                </CardHeader>
                <CardContent>
                  {transcriptLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : transcript?.success && transcript?.data ? (
                    <TranscriptViewer transcript={transcript.data} />
                  ) : interviewData.status === "completed" ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        Transcript not available
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        There may have been an issue processing this interview
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <LoadingSpinner
                        text={`${
                          interviewData.status === "processing"
                            ? "Processing"
                            : "Preparing"
                        } transcript...`}
                      />
                      <p className="text-muted-foreground mt-4">
                        {interviewData.status === "processing"
                          ? "Processing transcript..."
                          : interviewData.status === "pending"
                          ? "Interview pending processing"
                          : "Transcript not available yet"}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {interviewData.status === "processing"
                          ? "This may take a few minutes"
                          : "Processing will begin shortly"}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI Analysis Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {analysisLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : analysis?.success && analysis?.data ? (
                    <AnalysisPanel analysis={analysis.data} />
                  ) : interviewData.status === "completed" ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        Analysis not available
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        There may have been an issue analyzing this interview
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <LoadingSpinner
                        text={`${
                          interviewData.status === "processing"
                            ? "Analyzing"
                            : "Preparing"
                        } interview...`}
                      />
                      <p className="text-muted-foreground mt-4">
                        {interviewData.status === "processing"
                          ? "Analyzing interview..."
                          : "Analysis will be generated after transcript completion"}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        AI analysis typically takes 2-3 minutes after
                        transcription
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tagging" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Tag className="w-5 h-5 mr-2 inline" />
                    Tagging & Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TaggingTools
                    interviewId={interviewData.id}
                    transcript={
                      transcript?.success ? transcript.data : undefined
                    }
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Interview Info */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Date
                </label>
                <p className="text-sm">
                  {new Date(interviewData.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Duration
                </label>
                <p className="text-sm">
                  {transcript?.success && transcript.data
                    ? `${Math.floor(
                        transcript.data.duration_sec / 60
                      )}m ${Math.floor(transcript.data.duration_sec % 60)}s`
                    : `${Math.floor(interviewData.duration / 60)}m ${
                        interviewData.duration % 60
                      }s`}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Language
                </label>
                <p className="text-sm capitalize">
                  {transcript?.success && transcript.data
                    ? transcript.data.language
                    : "English"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Interviewer
                </label>
                <p className="text-sm">
                  {interviewData.interviewerName || "N/A"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      interviewData.status === "completed"
                        ? "bg-green-500"
                        : interviewData.status === "processing"
                        ? "bg-blue-500 animate-pulse"
                        : interviewData.status === "pending"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                  />
                  <p className="text-sm capitalize">{interviewData.status}</p>
                </div>
              </div>
              {interviewData.tags && interviewData.tags.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {interviewData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Processing Pipeline Status */}
          {interviewData.status !== "completed" && (
            <Card>
              <CardHeader>
                <CardTitle>Processing Pipeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">File Upload</span>
                  <span className="text-green-600">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Audio Processing</span>
                  <span
                    className={
                      interviewData.status === "processing"
                        ? "text-green-600"
                        : "text-yellow-500"
                    }
                  >
                    {interviewData.status === "processing" ? "✓" : "⏳"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Transcription</span>
                  <span
                    className={
                      interviewData.status === "processing"
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    {interviewData.status === "processing" ? "⏳" : "○"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">AI Analysis</span>
                  <span
                    className={
                      interviewData.status === "processing"
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                  >
                    {interviewData.status === "processing" ? "✓" : "○"}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Download className="w-4 h-4 mr-2" />
                Download Audio
              </Button>
              {transcript?.success && transcript.data && (
                <Button variant="outline" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Download Transcript
                </Button>
              )}
              {analysis?.success && analysis.data && (
                <Button variant="outline" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Download Analysis
                </Button>
              )}
              <Button variant="outline" className="w-full justify-start">
                <Share className="w-4 h-4 mr-2" />
                Share Interview
              </Button>
            </CardContent>
          </Card>

          {/* Keyboard Shortcuts */}
          <Card>
            <CardHeader>
              <CardTitle>Keyboard Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Play/Pause</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">Space</kbd>
              </div>
              <div className="flex justify-between">
                <span>Seek Back 10s</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">←</kbd>
              </div>
              <div className="flex justify-between">
                <span>Seek Forward 10s</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">→</kbd>
              </div>
              <div className="flex justify-between">
                <span>Transcript Tab</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">T</kbd>
              </div>
              <div className="flex justify-between">
                <span>Analysis Tab</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">A</kbd>
              </div>
              <div className="flex justify-between">
                <span>Tagging Tab</span>
                <kbd className="bg-muted px-2 py-1 rounded text-xs">G</kbd>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InterviewDetail;
