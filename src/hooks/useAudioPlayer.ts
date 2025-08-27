import { useState, useEffect, useCallback } from "react";

interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  isLoading: boolean;
  error: string | null;
}

export const useAudioPlayer = (audioElement: HTMLAudioElement | null) => {
  const [state, setState] = useState<AudioPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    playbackRate: 1,
    isLoading: false,
    error: null,
  });

  const updateState = useCallback((updates: Partial<AudioPlayerState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  useEffect(() => {
    if (!audioElement) return;

    const handleLoadStart = () => updateState({ isLoading: true, error: null });
    const handleLoadedMetadata = () => {
      updateState({
        duration: audioElement.duration,
        volume: audioElement.volume,
        playbackRate: audioElement.playbackRate,
        isLoading: false,
      });
    };
    const handleTimeUpdate = () =>
      updateState({ currentTime: audioElement.currentTime });
    const handlePlay = () => updateState({ isPlaying: true });
    const handlePause = () => updateState({ isPlaying: false });
    const handleEnded = () => updateState({ isPlaying: false, currentTime: 0 });
    const handleError = () =>
      updateState({ error: "Failed to load audio", isLoading: false });
    const handleVolumeChange = () =>
      updateState({ volume: audioElement.volume });
    const handleRateChange = () =>
      updateState({ playbackRate: audioElement.playbackRate });

    audioElement.addEventListener("loadstart", handleLoadStart);
    audioElement.addEventListener("loadedmetadata", handleLoadedMetadata);
    audioElement.addEventListener("timeupdate", handleTimeUpdate);
    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("pause", handlePause);
    audioElement.addEventListener("ended", handleEnded);
    audioElement.addEventListener("error", handleError);
    audioElement.addEventListener("volumechange", handleVolumeChange);
    audioElement.addEventListener("ratechange", handleRateChange);

    return () => {
      audioElement.removeEventListener("loadstart", handleLoadStart);
      audioElement.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audioElement.removeEventListener("timeupdate", handleTimeUpdate);
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("pause", handlePause);
      audioElement.removeEventListener("ended", handleEnded);
      audioElement.removeEventListener("error", handleError);
      audioElement.removeEventListener("volumechange", handleVolumeChange);
      audioElement.removeEventListener("ratechange", handleRateChange);
    };
  }, [audioElement, updateState]);

  const togglePlayPause = useCallback(() => {
    if (!audioElement) return;

    if (state.isPlaying) {
      audioElement.pause();
    } else {
      audioElement.play().catch((err) => {
        updateState({ error: "Failed to play audio" });
        console.error("Audio play error:", err);
      });
    }
  }, [audioElement, state.isPlaying, updateState]);

  const seek = useCallback(
    (time: number) => {
      if (!audioElement) return;
      audioElement.currentTime = Math.max(0, Math.min(time, state.duration));
    },
    [audioElement, state.duration]
  );

  const setVolume = useCallback(
    (volume: number) => {
      if (!audioElement) return;
      audioElement.volume = Math.max(0, Math.min(1, volume));
    },
    [audioElement]
  );

  const setPlaybackRate = useCallback(
    (rate: number) => {
      if (!audioElement) return;
      audioElement.playbackRate = rate;
    },
    [audioElement]
  );

  return {
    ...state,
    togglePlayPause,
    seek,
    setVolume,
    setPlaybackRate,
  };
};
