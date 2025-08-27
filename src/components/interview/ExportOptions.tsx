import React from "react";
import {
  Download,
  FileText,
  FileAudio,
  FileVideo,
  Archive,
  Mail,
  Share2,
  Printer,
  FileJson,
  FileSpreadsheet,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Interview } from "@/types/interview";
import { useAppDispatch } from "@/store";
import { addToast } from "@/store/slices/ui-slice";

interface ExportOptionsProps {
  interview: Interview;
}

const ExportOptions: React.FC<ExportOptionsProps> = ({ interview }) => {
  const dispatch = useAppDispatch();
  const [isShareDialogOpen, setIsShareDialogOpen] = React.useState(false);
  const [isCustomExportOpen, setIsCustomExportOpen] = React.useState(false);
  const [shareEmail, setShareEmail] = React.useState("");
  const [shareMessage, setShareMessage] = React.useState("");
  const [exportOptions, setExportOptions] = React.useState({
    includeTranscript: true,
    includeAnalysis: true,
    includeTags: true,
    includeAudio: false,
    format: "pdf" as "pdf" | "docx" | "json" | "csv",
  });

  const handleExport = async (type: string, format?: string) => {
    // Show loading toast
    dispatch(
      addToast({
        type: "info",
        title: "Export Started",
        description: `Preparing ${type} for download...`,
      })
    );

    // Simulate export process
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // In a real app, this would trigger actual export functionality
    const fileName = `${interview.title.replace(
      /\s+/g,
      "_"
    )}_${type.toLowerCase()}`;

    dispatch(
      addToast({
        type: "success",
        title: "Export Ready",
        description: `${type} has been prepared. Download will start automatically.`,
        duration: 5000,
      })
    );

    // Simulate file download
    simulateDownload(fileName, format || "pdf");
  };

  const handleCustomExport = async () => {
    const exportType = `Custom Export (${exportOptions.format.toUpperCase()})`;
    await handleExport(exportType, exportOptions.format);
    setIsCustomExportOpen(false);
  };

  const handleShare = async () => {
    if (!shareEmail) {
      dispatch(
        addToast({
          type: "error",
          title: "Email Required",
          description: "Please enter an email address to share the interview.",
        })
      );
      return;
    }

    // Simulate sharing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    dispatch(
      addToast({
        type: "success",
        title: "Interview Shared",
        description: `Interview has been shared with ${shareEmail}.`,
      })
    );

    setShareEmail("");
    setShareMessage("");
    setIsShareDialogOpen(false);
  };

  const handlePrint = () => {
    // In a real app, this would open a print-friendly view
    dispatch(
      addToast({
        type: "info",
        title: "Print Preview",
        description: "Opening print-friendly view...",
      })
    );

    // Simulate opening print dialog
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const simulateDownload = (fileName: string, format: string) => {
    // Create a dummy file for demonstration
    const content = JSON.stringify(
      {
        interview: interview,
        exportedAt: new Date().toISOString(),
        format: format,
      },
      null,
      2
    );

    const blob = new Blob([content], {
      type: format === "json" ? "application/json" : "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getExportSizeEstimate = () => {
    let size = 0;
    if (exportOptions.includeTranscript) size += 50; // KB
    if (exportOptions.includeAnalysis) size += 25;
    if (exportOptions.includeTags) size += 10;
    if (exportOptions.includeAudio) size += 15000; // 15MB average
    return size;
  };

  const formatFileSize = (sizeKB: number) => {
    if (sizeKB < 1024) return `~${sizeKB}KB`;
    return `~${(sizeKB / 1024).toFixed(1)}MB`;
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
            <ChevronDown className="w-4 h-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {/* Quick Exports */}
          <DropdownMenuLabel>Quick Export</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => handleExport("Transcript", "pdf")}>
              <FileText className="w-4 h-4 mr-2" />
              Transcript (PDF)
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleExport("Analysis Report", "pdf")}
            >
              <FileText className="w-4 h-4 mr-2" />
              Analysis Report (PDF)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("Audio File", "mp3")}>
              <FileAudio className="w-4 h-4 mr-2" />
              Audio File
            </DropdownMenuItem>
            {interview.audioUrl.includes("mp4") && (
              <DropdownMenuItem
                onClick={() => handleExport("Video File", "mp4")}
              >
                <FileVideo className="w-4 h-4 mr-2" />
                Video File
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          {/* Data Exports */}
          <DropdownMenuLabel>Data Export</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => handleExport("Interview Data", "json")}
            >
              <FileJson className="w-4 h-4 mr-2" />
              JSON Data
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleExport("Analysis CSV", "csv")}
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Analysis (CSV)
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleExport("Complete Package", "zip")}
            >
              <Archive className="w-4 h-4 mr-2" />
              Complete Package
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          {/* Advanced Options */}
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsCustomExportOpen(true)}>
              <Download className="w-4 h-4 mr-2" />
              Custom Export...
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Print Interview
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          {/* Share Options */}
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsShareDialogOpen(true)}>
              <Mail className="w-4 h-4 mr-2" />
              Email Interview
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                dispatch(
                  addToast({
                    type: "success",
                    title: "Link Copied",
                    description: "Interview link has been copied to clipboard.",
                  })
                );
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Copy Share Link
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Custom Export Dialog */}
      <Dialog open={isCustomExportOpen} onOpenChange={setIsCustomExportOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Custom Export</DialogTitle>
            <DialogDescription>
              Choose what to include in your export and select the format.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Content Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Include Content:</Label>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="transcript"
                    checked={exportOptions.includeTranscript}
                    onCheckedChange={(checked) =>
                      setExportOptions((prev) => ({
                        ...prev,
                        includeTranscript: checked as boolean,
                      }))
                    }
                  />
                  <Label htmlFor="transcript" className="text-sm">
                    Interview Transcript
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="analysis"
                    checked={exportOptions.includeAnalysis}
                    onCheckedChange={(checked) =>
                      setExportOptions((prev) => ({
                        ...prev,
                        includeAnalysis: checked as boolean,
                      }))
                    }
                  />
                  <Label htmlFor="analysis" className="text-sm">
                    AI Analysis Results
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="tags"
                    checked={exportOptions.includeTags}
                    onCheckedChange={(checked) =>
                      setExportOptions((prev) => ({
                        ...prev,
                        includeTags: checked as boolean,
                      }))
                    }
                  />
                  <Label htmlFor="tags" className="text-sm">
                    Tagged Segments
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="audio"
                    checked={exportOptions.includeAudio}
                    onCheckedChange={(checked) =>
                      setExportOptions((prev) => ({
                        ...prev,
                        includeAudio: checked as boolean,
                      }))
                    }
                  />
                  <Label htmlFor="audio" className="text-sm">
                    Audio File (increases size significantly)
                  </Label>
                </div>
              </div>
            </div>

            {/* Format Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Export Format:</Label>
              <select
                value={exportOptions.format}
                onChange={(e) =>
                  setExportOptions((prev) => ({
                    ...prev,
                    format: e.target.value as typeof exportOptions.format,
                  }))
                }
                className="w-full p-2 border border-input rounded-md bg-background"
              >
                <option value="pdf">PDF Document</option>
                <option value="docx">Word Document</option>
                <option value="json">JSON Data</option>
                <option value="csv">CSV Spreadsheet</option>
              </select>
            </div>

            {/* Size Estimate */}
            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded">
              <span className="font-medium">Estimated size: </span>
              {formatFileSize(getExportSizeEstimate())}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCustomExportOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCustomExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Interview</DialogTitle>
            <DialogDescription>
              Send this interview to colleagues or stakeholders via email.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="share-email">Email Address *</Label>
              <Input
                id="share-email"
                type="email"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                placeholder="colleague@company.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="share-message">Message (Optional)</Label>
              <Textarea
                id="share-message"
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
                placeholder="Add a personal message..."
                rows={3}
              />
            </div>

            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded">
              <strong>What will be shared:</strong>
              <ul className="mt-1 space-y-1 text-xs">
                <li>• Interview details and metadata</li>
                <li>• Transcript (if available)</li>
                <li>• Analysis results</li>
                <li>• View-only access (no editing)</li>
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsShareDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleShare} disabled={!shareEmail}>
              <Mail className="w-4 h-4 mr-2" />
              Send Interview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ExportOptions;
