import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import TranscriptViewer from "../../src/components/interview/TranscriptView";
import uiReducer from "../../src/store/slices/ui-slice";
import { TranscriptData } from "../../src/types/transcript";

const mockTranscript: TranscriptData = {
  audio_url: "/assets/test.mp3",
  language: "en",
  duration_sec: 60,
  transcript: [
    {
      start: 0.0,
      end: 5.0,
      text: "Hello, welcome to the interview.",
    },
    {
      start: 5.1,
      end: 10.0,
      text: "Could you tell us about your experience with React?",
    },
    {
      start: 10.1,
      end: 20.0,
      text: "I have been working with React for over 3 years building scalable applications.",
    },
  ],
};

const createTestStore = () => {
  return configureStore({
    reducer: {
      ui: uiReducer,
    },
    preloadedState: {
      ui: {
        theme: "light" as const,
        sidebarOpen: true,
        toasts: [],
        currentAudioTime: 7.5,
        isAudioPlaying: false,
        selectedTranscriptSegment: null,
      },
    },
  });
};

const renderWithStore = (component: React.ReactNode) => {
  const store = createTestStore();
  return render(<Provider store={store}>{component}</Provider>);
};

describe("TranscriptViewer Component", () => {
  it("renders transcript entries with correct speaker detection", () => {
    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    // Check if all transcript entries are rendered
    expect(
      screen.getByText("Hello, welcome to the interview.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Could you tell us about your experience with React?")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "I have been working with React for over 3 years building scalable applications."
      )
    ).toBeInTheDocument();

    // Check speaker labels
    expect(screen.getAllByText("interviewer")).toHaveLength(2); // First two should be interviewer
    expect(screen.getAllByText("candidate")).toHaveLength(1); // Last one should be candidate
  });

  it("highlights active segment based on current audio time", () => {
    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    // The second segment (5.1-10.0) should be active since currentAudioTime is 7.5
    const activeSegment = screen
      .getByText("Could you tell us about your experience with React?")
      .closest(".transcript-segment");
    expect(activeSegment).toHaveClass("active");
  });

  it("filters transcript entries based on search input", async () => {
    const user = userEvent.setup();
    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    // All entries should be visible initially
    expect(
      screen.getByText("Hello, welcome to the interview.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Could you tell us about your experience with React?")
    ).toBeInTheDocument();

    // Search for "React"
    const searchInput = screen.getByPlaceholderText("Search transcript...");
    await user.type(searchInput, "React");

    // Only entries containing "React" should be visible
    expect(
      screen.queryByText("Hello, welcome to the interview.")
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Could you tell us about your experience with React?")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "I have been working with React for over 3 years building scalable applications."
      )
    ).toBeInTheDocument();
  });

  it("shows search results count", async () => {
    const user = userEvent.setup();
    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    const searchInput = screen.getByPlaceholderText("Search transcript...");
    await user.type(searchInput, "React");

    expect(screen.getByText("Found 2 matching segments")).toBeInTheDocument();
  });

  it("dispatches seek event when segment is clicked", async () => {
    const user = userEvent.setup();

    // Mock the custom event dispatch
    const mockDispatchEvent = vi.spyOn(window, "dispatchEvent");

    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    // Click on the first segment
    const firstSegment = screen.getByText("Hello, welcome to the interview.");
    await user.click(firstSegment);

    // Should dispatch seekToTime event
    expect(mockDispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "seekToTime",
        detail: { time: 0.0 },
      })
    );
  });

  it("displays transcript statistics", () => {
    renderWithStore(<TranscriptViewer transcript={mockTranscript} />);

    expect(
      screen.getByText("3 segments • 1 minutes total")
    ).toBeInTheDocument();
    expect(screen.getByText("Language: EN")).toBeInTheDocument();
  });
});
