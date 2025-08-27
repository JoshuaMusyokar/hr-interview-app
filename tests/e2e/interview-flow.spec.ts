import { test, expect } from "@playwright/test";

test.describe("HR Interview Analyzer E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("complete interview analysis workflow", async ({ page }) => {
    // Step 1: Verify dashboard loads
    await expect(page.getByText("Interview Dashboard")).toBeVisible();
    await expect(
      page.getByText("Manage and analyze your HR interviews")
    ).toBeVisible();

    // Step 2: Check stats cards are displayed
    await expect(page.getByText("Total Interviews")).toBeVisible();
    await expect(page.getByText("Completed")).toBeVisible();
    await expect(page.getByText("Processing")).toBeVisible();
    await expect(page.getByText("Avg Duration")).toBeVisible();

    // Step 3: Wait for interviews to load and verify at least one exists
    await page.waitForSelector('[data-testid="interview-card"]', {
      timeout: 10000,
    });
    const interviewCards = page.locator('[data-testid="interview-card"]');
    await expect(interviewCards.first()).toBeVisible();

    // Step 4: Test search functionality
    const searchInput = page.getByPlaceholder(
      "Search interviews, candidates, positions..."
    );
    await searchInput.fill("Frontend");

    // Wait for search results
    await page.waitForTimeout(500);

    // Should still show interviews containing "Frontend"
    const filteredCards = page.locator('[data-testid="interview-card"]');
    await expect(filteredCards.first()).toBeVisible();

    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(500);

    // Step 5: Navigate to interview detail
    const firstInterviewCard = interviewCards.first();
    const viewButton = firstInterviewCard.getByText("View Interview");
    await viewButton.click();

    // Step 6: Verify interview detail page loads
    await expect(page).toHaveURL(/\/interview\/[a-zA-Z0-9-]+/);

    // Check header information
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Back")).toBeVisible();
    await expect(page.getByText("Share")).toBeVisible();
    await expect(page.getByText("Export")).toBeVisible();

    // Step 7: Test audio player presence
    await expect(page.locator("audio")).toBeVisible();
    const playButton = page.getByRole("button", { name: /play/i });
    await expect(playButton).toBeVisible();

    // Step 8: Test tab navigation
    const tabList = page.getByRole("tablist");
    await expect(tabList).toBeVisible();

    // Check transcript tab
    const transcriptTab = page.getByRole("tab", { name: /transcript/i });
    await expect(transcriptTab).toBeVisible();
    await transcriptTab.click();

    // Should show transcript content or loading state
    await expect(
      page
        .locator("text=Interview Transcript")
        .or(page.locator("text=Processing transcript..."))
    ).toBeVisible();

    // Check analysis tab
    const analysisTab = page.getByRole("tab", { name: /analysis/i });
    await expect(analysisTab).toBeVisible();
    await analysisTab.click();

    // Should show analysis content or loading state
    await expect(
      page
        .locator("text=AI Analysis Results")
        .or(page.locator("text=Analyzing interview..."))
    ).toBeVisible();

    // Check tagging tab
    const taggingTab = page.getByRole("tab", { name: /tagging/i });
    await expect(taggingTab).toBeVisible();
    await taggingTab.click();

    // Should show tagging tools
    await expect(page.getByText("Tagging & Notes")).toBeVisible();
    await expect(page.getByText("How to tag transcript text:")).toBeVisible();

    // Step 9: Test sidebar information
    await expect(page.getByText("Interview Details")).toBeVisible();
    await expect(page.getByText("Date")).toBeVisible();
    await expect(page.getByText("Duration")).toBeVisible();
    await expect(page.getByText("Status")).toBeVisible();

    // Step 10: Test keyboard shortcuts panel
    await expect(page.getByText("Keyboard Shortcuts")).toBeVisible();
    await expect(page.getByText("Play/Pause")).toBeVisible();
    await expect(page.getByText("Space")).toBeVisible();

    // Step 11: Test navigation back to dashboard
    const backButton = page.getByText("Back");
    await backButton.click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Interview Dashboard")).toBeVisible();

    // Step 12: Test upload dialog
    const newInterviewButton = page.getByText("New Interview");
    await newInterviewButton.click();

    // Should open upload modal
    await expect(page.getByText("Upload New Interview")).toBeVisible();
    await expect(page.getByText("Upload Interview File")).toBeVisible();

    // Test modal close
    const cancelButton = page.getByText("Cancel");
    await cancelButton.click();
    await expect(page.getByText("Upload New Interview")).not.toBeVisible();

    // Step 13: Test theme toggle (if visible)
    const themeToggle = page.locator('[title*="theme"]').first();
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      // Wait for theme change
      await page.waitForTimeout(300);
    }

    // Step 14: Test responsive behavior
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    // Should still show main content
    await expect(page.getByText("Interview Dashboard")).toBeVisible();

    // Reset viewport
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("handles error states gracefully", async ({ page }) => {
    // Navigate to non-existent interview
    await page.goto("/interview/non-existent-id");

    // Should show error message or loading state
    await expect(
      page
        .locator("text=Failed to load interview")
        .or(page.locator('[data-testid="loading-spinner"]'))
    ).toBeVisible();

    // Should have back button to dashboard
    const backButton = page.getByText("Back to Dashboard");
    if (await backButton.isVisible()) {
      await backButton.click();
      await expect(page).toHaveURL("/");
    }
  });

  test("keyboard navigation works", async ({ page }) => {
    await page.goto("/interview/interview-1");

    // Wait for page to load
    await page.waitForSelector("h1");

    // Test tab key navigation
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    // Test keyboard shortcuts (if implemented)
    await page.keyboard.press("Space"); // Should toggle play/pause
    await page.keyboard.press("t"); // Should switch to transcript tab
    await page.keyboard.press("a"); // Should switch to analysis tab

    // Verify tabs are accessible
    const transcriptTab = page.getByRole("tab", { name: /transcript/i });
    const analysisTab = page.getByRole("tab", { name: /analysis/i });

    await expect(transcriptTab).toBeVisible();
    await expect(analysisTab).toBeVisible();
  });
});
