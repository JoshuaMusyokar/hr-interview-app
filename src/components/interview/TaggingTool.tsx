// src/components/interview/TaggingTools.tsx
import React from "react";
import {
  Tag,
  Plus,
  X,
  MessageSquare,
  Save,
  Edit3,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TranscriptData } from "@/types/transcript";
import { useAppDispatch } from "@/store";
import { addToast } from "@/store/slices/ui-slice";

interface TaggedSegment {
  id: string;
  entryIndex: number;
  text: string;
  tag: string;
  note?: string | undefined;
  timestamp: number;
  createdAt: string;
}

interface TaggingToolsProps {
  interviewId: string;
  transcript?: TranscriptData | undefined;
}

const TaggingTools: React.FC<TaggingToolsProps> = ({
  interviewId,
  transcript,
}) => {
  const dispatch = useAppDispatch();
  const [selectedText, setSelectedText] = React.useState("");
  const [selectedEntryIndex, setSelectedEntryIndex] =
    React.useState<number>(-1);
  const [newTag, setNewTag] = React.useState("");
  const [note, setNote] = React.useState("");
  const [isTagDialogOpen, setIsTagDialogOpen] = React.useState(false);
  const [tags, setTags] = React.useState<string[]>([
    "technical-skills",
    "communication",
    "problem-solving",
    "leadership",
    "teamwork",
    "creativity",
    "analytical-thinking",
    "cultural-fit",
    "experience",
    "red-flag",
    "strength",
    "weakness",
  ]);

  const [taggedSegments, setTaggedSegments] = React.useState<TaggedSegment[]>(
    []
  );

  // Handle text selection from transcript
  React.useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim()) {
        const selectedText = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer.parentElement;

        // Try to find the entry index from the selected element or its parents
        let element = container;
        let entryIndex = -1;

        while (element && entryIndex === -1) {
          const indexAttr = element.getAttribute("data-entry-index");
          if (indexAttr !== null) {
            entryIndex = parseInt(indexAttr, 10);
          }
          element = element.parentElement;
        }

        if (selectedText.length > 5 && selectedText.length < 500) {
          setSelectedText(selectedText);
          setSelectedEntryIndex(entryIndex);
          setIsTagDialogOpen(true);
        }
      }
    };

    document.addEventListener("mouseup", handleSelection);
    return () => document.removeEventListener("mouseup", handleSelection);
  }, []);

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
      dispatch(
        addToast({
          type: "success",
          title: "Tag Added",
          description: `"${newTag.trim()}" has been added to your tag library.`,
        })
      );
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
    dispatch(
      addToast({
        type: "info",
        title: "Tag Removed",
        description: `"${tagToRemove}" has been removed from your tag library.`,
      })
    );
  };

  const handleTagText = (tag: string) => {
    if (selectedText && selectedEntryIndex >= 0) {
      const newTaggedSegment: TaggedSegment = {
        id: `tagged-${Date.now()}`,
        entryIndex: selectedEntryIndex,
        text: selectedText,
        tag,
        note: note.trim() || undefined,
        timestamp: Date.now(),
        createdAt: new Date().toISOString(),
      };

      setTaggedSegments([...taggedSegments, newTaggedSegment]);

      dispatch(
        addToast({
          type: "success",
          title: "Text Tagged",
          description: `Selected text has been tagged as "${tag}".`,
        })
      );

      // Reset form
      setSelectedText("");
      setSelectedEntryIndex(-1);
      setNote("");
      setIsTagDialogOpen(false);
    }
  };

  const handleRemoveTaggedSegment = (segmentId: string) => {
    setTaggedSegments(taggedSegments.filter((s) => s.id !== segmentId));
    dispatch(
      addToast({
        type: "info",
        title: "Tag Removed",
        description: "Tagged segment has been removed.",
      })
    );
  };

  const getEntryTime = (entryIndex: number) => {
    if (
      !transcript ||
      entryIndex < 0 ||
      entryIndex >= transcript.transcript.length
    ) {
      return null;
    }
    const entry = transcript.transcript[entryIndex];
    return entry ? entry.start : null;
  };

  const getEntryDuration = (entryIndex: number) => {
    if (
      !transcript ||
      entryIndex < 0 ||
      entryIndex >= transcript.transcript.length
    ) {
      return null;
    }
    const entry = transcript.transcript[entryIndex];
    return entry ? entry.end - entry.start : null;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const exportTags = () => {
    const exportData = {
      interviewId,
      tags: taggedSegments,
      exportedAt: new Date().toISOString(),
      transcript: transcript
        ? {
            language: transcript.language,
            duration_sec: transcript.duration_sec,
            total_entries: transcript.transcript.length,
          }
        : null,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-tags-${interviewId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    dispatch(
      addToast({
        type: "success",
        title: "Tags Exported",
        description: "Your tagged segments have been exported as JSON.",
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Instructions Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <BookOpen className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <h3 className="font-medium">How to tag transcript text:</h3>
              <ol className="text-sm text-muted-foreground space-y-1">
                <li>
                  1. <strong>Select text</strong> from the transcript above by
                  clicking and dragging
                </li>
                <li>2. A tagging dialog will appear automatically</li>
                <li>
                  3. <strong>Choose a tag</strong> category that best describes
                  the content
                </li>
                <li>
                  4. <strong>Add a note</strong> (optional) to provide
                  additional context
                </li>
                <li>
                  5. <strong>Save the tag</strong> to add it to your analysis
                </li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tagging Dialog */}
      <Dialog open={isTagDialogOpen} onOpenChange={setIsTagDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Tag className="w-5 h-5 mr-2" />
              Tag Selected Text
            </DialogTitle>
            <DialogDescription>
              Add a tag and optional note to the selected transcript segment.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Selected Text Display */}
            <div className="p-4 bg-muted rounded-lg">
              <Label className="text-sm font-medium">Selected Text:</Label>
              <p className="text-sm italic mt-2 leading-relaxed">
                "{selectedText}"
              </p>
              {selectedEntryIndex >= 0 &&
                getEntryTime(selectedEntryIndex) !== null && (
                  <div className="text-xs text-muted-foreground mt-2 space-y-1">
                    <p>At {formatTime(getEntryTime(selectedEntryIndex)!)}</p>
                    {getEntryDuration(selectedEntryIndex) && (
                      <p>
                        Duration:{" "}
                        {getEntryDuration(selectedEntryIndex)!.toFixed(1)}s
                      </p>
                    )}
                  </div>
                )}
            </div>

            {/* Note Input */}
            <div className="space-y-2">
              <Label htmlFor="note">Add Note (Optional)</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add context, insights, or observations about this segment..."
                rows={3}
              />
            </div>

            {/* Tag Selection */}
            <div className="space-y-3">
              <Label>Select Tag Category:</Label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {tags.map((tag) => (
                  <Button
                    key={tag}
                    variant="outline"
                    size="sm"
                    onClick={() => handleTagText(tag)}
                    className="justify-start text-left h-auto py-2"
                  >
                    <Tag className="w-3 h-3 mr-2 flex-shrink-0" />
                    <span className="capitalize">{tag.replace("-", " ")}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Cancel Button */}
            <div className="flex justify-end">
              <Button variant="ghost" onClick={() => setIsTagDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tag Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Tag className="w-5 h-5 mr-2" />
              Manage Tag Categories
            </span>
            <Badge variant="secondary">{tags.length} tags</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add New Tag */}
          <div className="flex space-x-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Enter new tag category..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
            />
            <Button onClick={handleAddTag} disabled={!newTag.trim()}>
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>

          {/* Current Tags */}
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="flex items-center space-x-1 px-2 py-1"
              >
                <span className="capitalize">{tag.replace("-", " ")}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                  title="Remove tag"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tagged Segments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Edit3 className="w-5 h-5 mr-2" />
              Tagged Segments
            </span>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">{taggedSegments.length} tagged</Badge>
              {taggedSegments.length > 0 && (
                <Button variant="outline" size="sm" onClick={exportTags}>
                  <Save className="w-4 h-4 mr-1" />
                  Export
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {taggedSegments.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium mb-2">
                No tagged segments yet
              </h3>
              <p className="text-muted-foreground">
                Select text from the transcript above to start tagging important
                moments.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {taggedSegments.map((taggedSegment) => (
                <div
                  key={taggedSegment.id}
                  className="border rounded-lg p-4 space-y-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="default" className="text-xs">
                        {taggedSegment.tag.replace("-", " ")}
                      </Badge>
                      {getEntryTime(taggedSegment.entryIndex) !== null && (
                        <span className="text-xs text-muted-foreground">
                          at{" "}
                          {formatTime(getEntryTime(taggedSegment.entryIndex)!)}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        Entry #{taggedSegment.entryIndex + 1}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleRemoveTaggedSegment(taggedSegment.id)
                      }
                      className="h-6 w-6 p-0"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>

                  <blockquote className="text-sm italic border-l-2 border-primary/20 pl-3 py-1">
                    "{taggedSegment.text}"
                  </blockquote>

                  {taggedSegment.note && (
                    <div className="text-sm bg-muted/50 rounded p-2">
                      <span className="font-medium text-muted-foreground">
                        Note:{" "}
                      </span>
                      {taggedSegment.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Stats */}
      {transcript && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Transcript Overview</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-1">
            <p>Language: {transcript.language.toUpperCase()}</p>
            <p>
              Duration: {Math.floor(transcript.duration_sec / 60)}m{" "}
              {Math.floor(transcript.duration_sec % 60)}s
            </p>
            <p>Total Entries: {transcript.transcript.length}</p>
            <p>Tagged Segments: {taggedSegments.length}</p>
            <p>Tag Categories: {tags.length}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TaggingTools;
