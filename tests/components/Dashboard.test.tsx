import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import Dashboard from "../../src/pages/Dashboard";
import interviewReducer from "../../src/store/slices/interview-slice";
import uiReducer from "../../src/store/slices/ui-slice";

// Mock the interview service
vi.mock("@/services/interviewService", () => ({
  interviewService: {
    getInterviews: vi.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: "test-interview-1",
            title: "Frontend Developer Interview",
            candidateName: "John Doe",
            position: "Frontend Developer",
            status: "completed",
            date: "2024-01-15T10:00:00Z",
            duration: 1800,
            tags: ["react", "javascript"],
            audioUrl: "/assets/test.mp3",
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        hasNext: false,
        hasPrev: false,
      },
      success: true,
    }),
  },
}));

const createTestStore = () => {
  return configureStore({
    reducer: {
      interviews: interviewReducer,
      ui: uiReducer,
    },
  });
};

const renderWithProviders = (component: React.ReactNode) => {
  const store = createTestStore();
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{component}</BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
};

describe("Dashboard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders dashboard title and description", () => {
    renderWithProviders(<Dashboard />);

    expect(screen.getByText("Interview Dashboard")).toBeInTheDocument();
    expect(
      screen.getByText("Manage and analyze your HR interviews")
    ).toBeInTheDocument();
  });

  it("displays interview statistics cards", async () => {
    renderWithProviders(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText("Total Interviews")).toBeInTheDocument();
      expect(screen.getByText("Completed")).toBeInTheDocument();
      expect(screen.getByText("Processing")).toBeInTheDocument();
      expect(screen.getByText("Avg Duration")).toBeInTheDocument();
    });
  });

  it("shows loading spinner initially and then displays interviews", async () => {
    renderWithProviders(<Dashboard />);

    // Should show loading initially
    expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();

    // Wait for data to load and check if interview is displayed
    await waitFor(() => {
      expect(
        screen.getByText("Frontend Developer Interview")
      ).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    // Loading spinner should be gone
    expect(screen.queryByTestId("loading-spinner")).not.toBeInTheDocument();
  });

  it("opens upload dialog when New Interview button is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Dashboard />);

    const newInterviewButton = screen.getByText("New Interview");
    await user.click(newInterviewButton);

    await waitFor(() => {
      expect(screen.getByText("Upload New Interview")).toBeInTheDocument();
    });
  });

  it("filters interviews based on search input", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Dashboard />);

    // Wait for interviews to load
    await waitFor(() => {
      expect(
        screen.getByText("Frontend Developer Interview")
      ).toBeInTheDocument();
    });

    // Find search input and type
    const searchInput = screen.getByPlaceholderText(/search interviews/i);
    await user.type(searchInput, "Backend");

    // Should filter out the Frontend Developer interview
    await waitFor(() => {
      expect(
        screen.queryByText("Frontend Developer Interview")
      ).not.toBeInTheDocument();
    });
  });
});
