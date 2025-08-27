export interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLoading: boolean;
  error?: string;
}

export interface PlaybackSettings {
  playbackRate: number;
  skipInterval: number;
  autoPlay: boolean;
}
