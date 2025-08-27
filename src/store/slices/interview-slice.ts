import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Interview } from "@/types/interview";
import { FilterOptions, SortOptions } from "@/types/ui";

interface InterviewState {
  interviews: Interview[];
  selectedInterview: Interview | null;
  filters: FilterOptions;
  sort: SortOptions;
  loading: boolean;
  error: string | null;
}

const initialState: InterviewState = {
  interviews: [],
  selectedInterview: null,
  filters: {},
  sort: { field: "createdAt", direction: "desc" },
  loading: false,
  error: null,
};

const interviewSlice = createSlice({
  name: "interviews",
  initialState,
  reducers: {
    setInterviews: (state, action: PayloadAction<Interview[]>) => {
      state.interviews = action.payload;
    },
    addInterview: (state, action: PayloadAction<Interview>) => {
      state.interviews.unshift(action.payload);
    },
    updateInterview: (state, action: PayloadAction<Interview>) => {
      const index = state.interviews.findIndex(
        (i) => i.id === action.payload.id
      );
      if (index !== -1) {
        state.interviews[index] = action.payload;
      }
      if (state.selectedInterview?.id === action.payload.id) {
        state.selectedInterview = action.payload;
      }
    },
    deleteInterview: (state, action: PayloadAction<string>) => {
      state.interviews = state.interviews.filter(
        (i) => i.id !== action.payload
      );
      if (state.selectedInterview?.id === action.payload) {
        state.selectedInterview = null;
      }
    },
    setSelectedInterview: (state, action: PayloadAction<Interview | null>) => {
      state.selectedInterview = action.payload;
    },
    setFilters: (state, action: PayloadAction<FilterOptions>) => {
      state.filters = action.payload;
    },
    setSort: (state, action: PayloadAction<SortOptions>) => {
      state.sort = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setInterviews,
  addInterview,
  updateInterview,
  deleteInterview,
  setSelectedInterview,
  setFilters,
  setSort,
  setLoading,
  setError,
} = interviewSlice.actions;

export default interviewSlice.reducer;
