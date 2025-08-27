import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ToastMessage } from "@/types/ui";

interface UiState {
  theme: "light" | "dark";
  sidebarOpen: boolean;
  toasts: ToastMessage[];
  currentAudioTime: number;
  isAudioPlaying: boolean;
  selectedTranscriptSegment: string | null;
}

const initialState: UiState = {
  theme: "light",
  sidebarOpen: true,
  toasts: [],
  currentAudioTime: 0,
  isAudioPlaying: false,
  selectedTranscriptSegment: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.theme = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    addToast: (state, action: PayloadAction<Omit<ToastMessage, "id">>) => {
      const toast: ToastMessage = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.toasts.push(toast);
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(
        (toast) => toast.id !== action.payload
      );
    },
    setCurrentAudioTime: (state, action: PayloadAction<number>) => {
      state.currentAudioTime = action.payload;
    },
    setIsAudioPlaying: (state, action: PayloadAction<boolean>) => {
      state.isAudioPlaying = action.payload;
    },
    setSelectedTranscriptSegment: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.selectedTranscriptSegment = action.payload;
    },
  },
});

export const {
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  addToast,
  removeToast,
  setCurrentAudioTime,
  setIsAudioPlaying,
  setSelectedTranscriptSegment,
} = uiSlice.actions;

export default uiSlice.reducer;
