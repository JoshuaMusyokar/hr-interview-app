import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Filter, Grid, List } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/store";
import { setInterviews } from "@/store/slices/interview-slice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import UploadArea from "@/components/dashboard/UploadArea";
import InterviewCard from "@/components/dashboard/InterviewCard";
import FilterBar from "@/components/dashboard/FilterBar";
import StatsCards from "@/components/dashboard/StatsCards";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { interviewService } from "@/services/interviewService";
// import { Interview } from "@/types/interview";

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { interviews, filters, sort } = useAppSelector(
    (state) => state.interviews
  );
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [showUpload, setShowUpload] = React.useState(false);

  const {
    data: interviewsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["interviews", filters, sort],
    queryFn: () => interviewService.getInterviews({ filters, sort }),
  });

  useEffect(() => {
    if (interviewsData) {
      dispatch(setInterviews(interviewsData.data.data));
    }
  }, [interviewsData, dispatch]);

  const filteredInterviews = React.useMemo(() => {
    let filtered = [...interviews];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        (interview) =>
          interview.title.toLowerCase().includes(searchTerm) ||
          interview.candidateName.toLowerCase().includes(searchTerm) ||
          interview.position.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status?.length) {
      filtered = filtered.filter((interview) =>
        filters.status!.includes(interview.status)
      );
    }

    if (filters.position?.length) {
      filtered = filtered.filter((interview) =>
        filters.position!.includes(interview.position)
      );
    }

    return filtered;
  }, [interviews, filters]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Failed to load interviews</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Interview Dashboard</h1>
          <p className="text-muted-foreground">
            Manage and analyze your HR interviews
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
          >
            {viewMode === "grid" ? (
              <List className="h-4 w-4" />
            ) : (
              <Grid className="h-4 w-4" />
            )}
          </Button>
          <Button onClick={() => setShowUpload(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Interview
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards interviews={interviews} />

      {/* Upload Modal */}
      {showUpload && (
        <UploadArea isOpen={showUpload} onClose={() => setShowUpload(false)} />
      )}

      {/* Filters and Search */}
      <FilterBar />

      {/* Interviews List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Interviews</CardTitle>
          <Button variant="ghost" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : filteredInterviews.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No interviews found</p>
              <Button
                variant="outline"
                onClick={() => setShowUpload(true)}
                className="mt-4"
              >
                <Plus className="h-4 w-4 mr-2" />
                Upload First Interview
              </Button>
            </div>
          ) : (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  : "space-y-4"
              }
            >
              {filteredInterviews.map((interview) => (
                <InterviewCard
                  key={interview.id}
                  interview={interview}
                  viewMode={viewMode}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
