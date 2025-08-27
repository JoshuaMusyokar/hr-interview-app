import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileAudio, FileVideo, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch } from "@/store";
import { addToast } from "@/store/slices/ui-slice";
import { validateFile } from "@/utils/fileValidation";

interface UploadAreaProps {
  isOpen: boolean;
  onClose: () => void;
}

const UploadArea: React.FC<UploadAreaProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [metadata, setMetadata] = React.useState({
    title: "",
    candidateName: "",
    position: "",
    interviewerName: "",
  });
  const [uploading, setUploading] = React.useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const validation = validateFile(file);
      if (!validation.valid) {
        dispatch(
          addToast({
            type: "error",
            title: "Invalid File",
            description: validation.error ?? "Unknown error",
          })
        );
        return;
      }

      setUploadedFile(file);
      setMetadata((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
      }));
    },
    [dispatch]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a", ".aac"],
      "video/*": [".mp4", ".mov", ".avi", ".mkv"],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false,
  });

  const handleUpload = async () => {
    if (!uploadedFile || !metadata.title || !metadata.candidateName) {
      dispatch(
        addToast({
          type: "error",
          title: "Missing Information",
          description: "Please fill in all required fields",
        })
      );
      return;
    }

    setUploading(true);
    try {
      // Simulate upload process
      await new Promise((resolve) => setTimeout(resolve, 2000));

      dispatch(
        addToast({
          type: "success",
          title: "Upload Successful",
          description: "Interview has been uploaded and processing started",
        })
      );

      onClose();
      setUploadedFile(null);
      setMetadata({
        title: "",
        candidateName: "",
        position: "",
        interviewerName: "",
      });
    } catch {
      dispatch(
        addToast({
          type: "error",
          title: "Upload Failed",
          description: "There was an error uploading your file",
        })
      );
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload New Interview</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* File Upload Area */}
          {!uploadedFile ? (
            <Card>
              <CardContent className="p-6">
                <div
                  {...getRootProps()}
                  className={`
                    border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                    ${
                      isDragActive
                        ? "border-primary bg-primary/5"
                        : "border-muted-foreground/25 hover:border-primary/50"
                    }
                  `}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">
                    {isDragActive ? "Drop file here" : "Upload Interview File"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Drag and drop your audio or video file, or click to browse
                  </p>
                  <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <FileAudio className="w-4 h-4 mr-1" />
                      Audio: MP3, WAV, M4A
                    </span>
                    <span className="flex items-center">
                      <FileVideo className="w-4 h-4 mr-1" />
                      Video: MP4, MOV, AVI
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Maximum file size: 100MB
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {uploadedFile.type.startsWith("audio") ? (
                      <FileAudio className="w-8 h-8 text-primary" />
                    ) : (
                      <FileVideo className="w-8 h-8 text-primary" />
                    )}
                    <div>
                      <p className="font-medium">{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={removeFile}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadata Form */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Interview Title *</Label>
              <Input
                id="title"
                value={metadata.title}
                onChange={(e) =>
                  setMetadata((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Frontend Developer Interview"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="candidate">Candidate Name *</Label>
              <Input
                id="candidate"
                value={metadata.candidateName}
                onChange={(e) =>
                  setMetadata((prev) => ({
                    ...prev,
                    candidateName: e.target.value,
                  }))
                }
                placeholder="e.g., John Smith"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={metadata.position}
                onChange={(e) =>
                  setMetadata((prev) => ({ ...prev, position: e.target.value }))
                }
                placeholder="e.g., Senior Frontend Developer"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interviewer">Interviewer Name</Label>
              <Input
                id="interviewer"
                value={metadata.interviewerName}
                onChange={(e) =>
                  setMetadata((prev) => ({
                    ...prev,
                    interviewerName: e.target.value,
                  }))
                }
                placeholder="e.g., Jane Doe"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center text-sm text-muted-foreground">
              <AlertCircle className="w-4 h-4 mr-1" />
              Processing may take 5-10 minutes
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={
                  !uploadedFile ||
                  uploading ||
                  !metadata.title ||
                  !metadata.candidateName
                }
              >
                {uploading ? "Uploading..." : "Upload & Process"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadArea;
