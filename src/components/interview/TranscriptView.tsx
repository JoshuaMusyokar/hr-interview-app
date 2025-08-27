// src/components/interview/TranscriptViewer.tsx
import React, { useEffect, useRef } from "react";
import { Search, User, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store";
import { TranscriptData, TranscriptEntry } from "@/types/transcript";
import { cn } from "@/lib/utils";

interface TranscriptViewerProps {
  transcript: TranscriptData;
}

const TranscriptViewer: React.FC<TranscriptViewerProps> = ({ transcript }) => {
  const { currentAudioTime } = useAppSelector((state) => state.ui);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [highlightedEntries, setHighlightedEntries] = React.useState<
    Set<number>
  >(new Set());
  const activeEntryRef = useRef<HTMLDivElement>(null);

  // Find current active transcript entry
  const activeEntryIndex = transcript.transcript.findIndex(
    (entry) => currentAudioTime >= entry.start && currentAudioTime <= entry.end
  );

  const activeEntry =
    activeEntryIndex >= 0 ? transcript.transcript[activeEntryIndex] : null;

  // Scroll to active entry
  useEffect(() => {
    if (activeEntry && activeEntryRef.current) {
      activeEntryRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeEntry]);

  // Filter entries based on search
  const filteredEntries = React.useMemo(() => {
    if (!searchTerm)
      return transcript.transcript.map((entry, index) => ({ entry, index }));

    const matchingEntries = transcript.transcript
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) =>
        entry.text.toLowerCase().includes(searchTerm.toLowerCase())
      );

    // Highlight matching entries
    const matchingIndices = new Set(matchingEntries.map((item) => item.index));
    setHighlightedEntries(matchingIndices);

    return matchingEntries;
  }, [transcript.transcript, searchTerm]);

  const handleEntryClick = (entry: TranscriptEntry) => {
    // Dispatch custom event for audio seeking
    window.dispatchEvent(
      new CustomEvent("seekToTime", {
        detail: { time: entry.start },
      })
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const highlightSearchTerm = (text: string, term: string) => {
    if (!term) return text;

    const regex = new RegExp(
      `(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  // Determine speaker based on entry content and position
  const getSpeakerInfo = (entry: TranscriptEntry, index: number) => {
    // Heuristic: Questions or first entry are usually interviewer
    const isInterviewer =
      entry.text.includes("?") ||
      entry.text.toLowerCase().includes("could you") ||
      entry.text.toLowerCase().includes("what") ||
      entry.text.toLowerCase().includes("how") ||
      entry.text.toLowerCase().includes("tell me") ||
      entry.text.toLowerCase().includes("thanks for") ||
      index === 0; // First entry is usually interviewer greeting

    return {
      type: isInterviewer ? "interviewer" : "candidate",
      icon: isInterviewer ? UserCheck : User,
      bgColor: isInterviewer
        ? "bg-blue-100 dark:bg-blue-900"
        : "bg-green-100 dark:bg-green-900",
      iconColor: isInterviewer
        ? "text-blue-600 dark:text-blue-400"
        : "text-green-600 dark:text-green-400",
    };
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search transcript..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchTerm("")}
            className="absolute right-2 top-1.5 h-7 px-2"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Transcript Content */}
      <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
        {filteredEntries.map(({ entry, index }) => {
          const speakerInfo = getSpeakerInfo(entry, index);
          const Icon = speakerInfo.icon;
          const isActive = activeEntryIndex === index;

          return (
            <div
              key={index}
              data-entry-index={index}
              ref={isActive ? activeEntryRef : null}
              onClick={() => handleEntryClick(entry)}
              className={cn(
                "transcript-segment group",
                isActive && "active",
                highlightedEntries.has(index) && "highlighted"
              )}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <div
                    className={`w-6 h-6 rounded-full ${speakerInfo.bgColor} flex items-center justify-center`}
                  >
                    <Icon className={`w-3 h-3 ${speakerInfo.iconColor}`} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-medium text-muted-foreground capitalize">
                      {speakerInfo.type}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(entry.start)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      → {formatTime(entry.end)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({(entry.end - entry.start).toFixed(1)}s)
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">
                    {highlightSearchTerm(entry.text, searchTerm)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {filteredEntries.length === 0 && searchTerm && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No results found for "{searchTerm}"
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="text-xs text-muted-foreground border-t pt-2">
        {searchTerm ? (
          <p>Found {filteredEntries.length} matching segments</p>
        ) : (
          <div className="flex justify-between">
            <span>
              {transcript.transcript.length} segments •
              {Math.round(transcript.duration_sec / 60)} minutes total
            </span>
            <span className="capitalize">Language: {transcript.language}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptViewer;
