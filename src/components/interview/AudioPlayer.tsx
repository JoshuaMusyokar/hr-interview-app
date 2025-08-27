/* eslint-disable @typescript-eslint/no-unused-vars */
// src/components/interview/AudioPlayer.tsx
import React, { useRef, useEffect } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useAppSelector, useAppDispatch } from "@/store";
import {
  setCurrentAudioTime,
  setIsAudioPlaying,
} from "@/store/slices/ui-slice";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { TranscriptData } from "@/types/transcript";

interface AudioPlayerProps {
  audioUrl: string;
  transcript?: TranscriptData | undefined;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, transcript }) => {
  const dispatch = useAppDispatch();
  // const { currentAudioTime, isAudioPlaying } = useAppSelector((state) => state.ui);
  const audioRef = useRef<HTMLAudioElement>(null);

  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    playbackRate,
    togglePlayPause,
    seek,
    setVolume,
    setPlaybackRate,
  } = useAudioPlayer(audioRef.current);

  useEffect(() => {
    dispatch(setCurrentAudioTime(currentTime));
    dispatch(setIsAudioPlaying(isPlaying));
  }, [currentTime, isPlaying, dispatch]);

  // Listen for seek events from transcript clicks
  useEffect(() => {
    const handleSeekToTime = (event: CustomEvent) => {
      const { time } = event.detail;
      seek(time);
    };

    window.addEventListener("seekToTime", handleSeekToTime as EventListener);
    return () =>
      window.removeEventListener(
        "seekToTime",
        handleSeekToTime as EventListener
      );
  }, [seek]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSeek = (value: number[]) => {
    const newTime = value[0]!;
    seek(newTime);
  };

  const skipBackward = () => {
    seek(Math.max(0, currentTime - 10));
  };

  const skipForward = () => {
    seek(Math.min(duration || transcript?.duration_sec || 0, currentTime + 10));
  };

  // Use transcript duration if audio duration isn't available yet
  const totalDuration = duration || transcript?.duration_sec || 0;

  // Get current transcript entry for context
  const currentEntry = transcript?.transcript.find(
    (entry) => currentTime >= entry.start && currentTime <= entry.end
  );

  return (
    <div className="space-y-4">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      {/* Current Transcript Context */}
      {currentEntry && (
        <div className="bg-accent/20 border border-accent rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground">
              Currently Playing
            </span>
            <span className="text-xs text-muted-foreground">
              {formatTime(currentEntry.start)} - {formatTime(currentEntry.end)}
            </span>
          </div>
          <p className="text-sm italic">"{currentEntry.text}"</p>
        </div>
      )}

      {/* Waveform/Progress Bar */}
      <div className="space-y-2">
        <div className="waveform-container relative">
          {/* Progress indicator */}
          <div
            className="absolute top-0 left-0 h-full bg-primary/20 transition-all duration-200 ease-out"
            style={{
              width: `${
                totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0
              }%`,
            }}
          />

          {/* Transcript segments visualization */}
          {transcript && (
            <div className="absolute inset-0 flex">
              {transcript.transcript.map((entry, index) => (
                <div
                  key={index}
                  className="h-full bg-primary/10 hover:bg-primary/20 cursor-pointer transition-colors border-r border-white/20"
                  style={{
                    width: `${
                      ((entry.end - entry.start) / totalDuration) * 100
                    }%`,
                    left: `${(entry.start / totalDuration) * 100}%`,
                  }}
                  onClick={() => seek(entry.start)}
                  title={`${formatTime(entry.start)}: ${entry.text.substring(
                    0,
                    50
                  )}...`}
                />
              ))}
            </div>
          )}
        </div>

        <Slider
          value={[currentTime]}
          max={totalDuration}
          step={0.1}
          onValueChange={handleSeek}
          className="w-full"
        />

        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalDuration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={skipBackward}
          title="Skip back 10s (←)"
        >
          <SkipBack className="w-5 h-5" />
        </Button>

        <Button
          size="icon"
          onClick={togglePlayPause}
          className="w-12 h-12"
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={skipForward}
          title="Skip forward 10s (→)"
        >
          <SkipForward className="w-5 h-5" />
        </Button>

        <div className="flex items-center space-x-2 ml-8">
          <Volume2 className="w-4 h-4" />
          <Slider
            value={[volume * 100]}
            max={100}
            step={1}
            onValueChange={(value) => setVolume(value[0]! / 100)}
            className="w-24"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Settings className="w-4 h-4" />
          <select
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="bg-background border border-input rounded px-2 py-1 text-sm"
          >
            <option value={0.5}>0.5x</option>
            <option value={0.75}>0.75x</option>
            <option value={1}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
        </div>
      </div>

      {/* Audio Info */}
      {transcript && (
        <div className="flex justify-between text-xs text-muted-foreground border-t pt-2">
          <span>Language: {transcript.language.toUpperCase()}</span>
          <span>{transcript.transcript.length} segments</span>
          <span>Duration: {formatTime(transcript.duration_sec)}</span>
        </div>
      )}
    </div>
  );
};

export default AudioPlayer;
