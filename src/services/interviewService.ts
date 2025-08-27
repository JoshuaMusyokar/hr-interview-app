/* eslint-disable @typescript-eslint/no-unused-vars */

import { Interview } from "@/types/interview";
import { FilterOptions, SortOptions } from "@/types/ui";
import { TranscriptData } from "@/types/transcript";
import { AnalysisData } from "@/types/analysis";
import { ApiResponse, PaginatedResponse } from "@/types/api";
import { mockInterviews } from "@/data/mockInterview";
import sampleTranscript from "@/data/sample_transcript.json";
import sampleAnalysis from "@/data/sample_analysis.json";

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class InterviewService {
  async getInterviews(params?: {
    filters?: FilterOptions;
    sort?: SortOptions;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Interview>>> {
    await delay(500);

    let interviews = [...mockInterviews];

    // Apply filters
    if (params?.filters) {
      const { status, dateRange, position, tags, search } = params.filters;

      if (status?.length) {
        interviews = interviews.filter((i) => status.includes(i.status));
      }

      if (dateRange) {
        interviews = interviews.filter((i) => {
          const date = new Date(i.date);
          return (
            date >= new Date(dateRange.start) && date <= new Date(dateRange.end)
          );
        });
      }

      if (position?.length) {
        interviews = interviews.filter((i) => position.includes(i.position));
      }

      if (tags?.length) {
        interviews = interviews.filter((i) =>
          tags.some((tag) => i.tags.includes(tag))
        );
      }

      if (search) {
        const searchLower = search.toLowerCase();
        interviews = interviews.filter(
          (i) =>
            i.title.toLowerCase().includes(searchLower) ||
            i.candidateName.toLowerCase().includes(searchLower) ||
            i.position.toLowerCase().includes(searchLower)
        );
      }
    }

    // Apply sorting
    if (params?.sort) {
      const { field, direction } = params.sort;
      interviews.sort((a, b) => {
        const aVal = a[field];
        const bVal = b[field];

        if (typeof aVal === "string" && typeof bVal === "string") {
          return direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        if (typeof aVal === "number" && typeof bVal === "number") {
          return direction === "asc" ? aVal - bVal : bVal - aVal;
        }

        return 0;
      });
    }

    // Apply pagination
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedInterviews = interviews.slice(startIndex, endIndex);

    return {
      data: {
        data: paginatedInterviews,
        total: interviews.length,
        page,
        limit,
        hasNext: endIndex < interviews.length,
        hasPrev: page > 1,
      },
      success: true,
    };
  }

  async getInterview(id: string): Promise<ApiResponse<Interview>> {
    await delay(300);

    const interview = mockInterviews.find((i) => i.id === id);

    if (!interview) {
      return {
        data: {} as Interview,
        success: false,
        error: "Interview not found",
      };
    }

    return {
      data: interview,
      success: true,
    };
  }

  async getTranscript(
    interviewId: string
  ): Promise<ApiResponse<TranscriptData>> {
    await delay(800);

    try {
      return {
        data: sampleTranscript as TranscriptData,
        success: true,
      };
    } catch (error) {
      return {
        data: {} as TranscriptData,
        success: false,
        error: "Failed to load transcript",
      };
    }
  }

  async getAnalysis(interviewId: string): Promise<ApiResponse<AnalysisData>> {
    await delay(1000);

    try {
      return {
        data: sampleAnalysis as AnalysisData,
        success: true,
      };
    } catch (error) {
      return {
        data: {} as AnalysisData,
        success: false,
        error: "Failed to load analysis",
      };
    }
  }

  async uploadInterview(
    file: File,
    metadata: {
      title: string;
      candidateName: string;
      position?: string;
      interviewerName?: string;
    }
  ): Promise<ApiResponse<Interview>> {
    await delay(2000);

    // Simulate upload and create new interview
    const newInterview: Interview = {
      id: `interview-${Date.now()}`,
      title: metadata.title,
      candidateName: metadata.candidateName,
      position: metadata.position || "Not specified",
      interviewerName: metadata.interviewerName || "Unknown",
      date: new Date().toISOString(),
      duration: Math.floor(Math.random() * 3600) + 1800, // 30min - 90min
      status: "processing",
      audioUrl: URL.createObjectURL(file),
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      data: newInterview,
      success: true,
    };
  }

  async deleteInterview(id: string): Promise<ApiResponse<void>> {
    await delay(300);

    return {
      data: undefined,
      success: true,
    };
  }
}

export const interviewService = new InterviewService();
