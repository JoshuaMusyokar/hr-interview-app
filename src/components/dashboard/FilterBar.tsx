/* eslint-disable @typescript-eslint/no-unused-vars */
// src/components/dashboard/FilterBar.tsx
import React from "react";
import { Search, Filter, X, Calendar, User, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { useAppSelector, useAppDispatch } from "@/store";
import { setFilters, setSort } from "@/store/slices/interview-slice";
import { FilterOptions } from "@/types/ui";

import type { Interview } from "@/types/interview";
const FilterBar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { filters, sort } = useAppSelector((state) => state.interviews);
  const [searchValue, setSearchValue] = React.useState(filters.search || "");

  // Available filter options
  const statusOptions = [
    {
      value: "completed",
      label: "Completed",
      color: "bg-green-100 text-green-800",
    },
    {
      value: "processing",
      label: "Processing",
      color: "bg-blue-100 text-blue-800",
    },
    {
      value: "pending",
      label: "Pending",
      color: "bg-yellow-100 text-yellow-800",
    },
    { value: "failed", label: "Failed", color: "bg-red-100 text-red-800" },
  ];

  const positionOptions = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Product Manager",
    "Data Scientist",
    "UX Designer",
    "DevOps Engineer",
    "QA Engineer",
  ];

  const tagOptions = [
    "technical",
    "behavioral",
    "leadership",
    "communication",
    "problem-solving",
    "teamwork",
    "creativity",
    "analytical",
  ];

  const sortOptions: {
    field: keyof Interview;
    direction: "asc" | "desc";
    label: string;
  }[] = [
    { field: "createdAt", direction: "desc", label: "Newest First" },
    { field: "createdAt", direction: "asc", label: "Oldest First" },
    { field: "candidateName", direction: "asc", label: "Candidate A-Z" },
    { field: "candidateName", direction: "desc", label: "Candidate Z-A" },
    { field: "position", direction: "asc", label: "Position A-Z" },
    { field: "duration", direction: "desc", label: "Longest First" },
    { field: "duration", direction: "asc", label: "Shortest First" },
  ];

  // Handle search input changes
  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    const newFilters = { ...filters };
    if (value) {
      newFilters.search = value;
    } else {
      delete newFilters.search;
    }
    dispatch(setFilters(newFilters));
  };

  // Handle status filter changes
  const handleStatusFilter = (
    status: "pending" | "processing" | "completed" | "failed"
  ) => {
    const currentStatuses = (filters.status ?? []) as Array<
      "pending" | "processing" | "completed" | "failed"
    >;
    const newStatuses = currentStatuses.includes(status)
      ? currentStatuses.filter((s) => s !== status)
      : [...currentStatuses, status];

    dispatch(
      setFilters({
        ...filters,
        status: newStatuses,
      })
    );
  };

  // Handle position filter changes
  const handlePositionFilter = (position: string) => {
    const currentPositions = filters.position || [];
    const newPositions = currentPositions.includes(position)
      ? currentPositions.filter((p) => p !== position)
      : [...currentPositions, position];

    const updatedFilters = { ...filters };
    if (newPositions.length > 0) {
      updatedFilters.position = newPositions;
    } else {
      delete updatedFilters.position;
    }
    dispatch(setFilters(updatedFilters));
  };

  // Handle tag filter changes
  const handleTagFilter = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];

    dispatch(
      setFilters({
        ...filters,
        tags: newTags.length > 0 ? newTags : [],
      })
    );
  };

  // Handle date range filter
  const handleDateRangeFilter = (range: string) => {
    const now = new Date();
    let dateRange: { start: string; end: string } | undefined;

    switch (range) {
      case "today":
        dateRange = {
          start: new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          ).toISOString(),
          end: new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + 1
          ).toISOString(),
        };
        break;
      case "week": {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        dateRange = {
          start: weekStart.toISOString(),
          end: now.toISOString(),
        };
        break;
      }
      case "month":
        dateRange = {
          start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
          end: now.toISOString(),
        };
        break;
      case "year":
        dateRange = {
          start: new Date(now.getFullYear(), 0, 1).toISOString(),
          end: now.toISOString(),
        };
        break;
      default:
        dateRange = undefined;
    }

    if (dateRange) {
      dispatch(setFilters({ ...filters, dateRange }));
    } else {
      const updatedFilters = { ...filters };
      delete updatedFilters.dateRange;
      dispatch(setFilters(updatedFilters));
    }
  };

  // Handle sort changes
  const handleSortChange = (sortValue: string) => {
    const sortOption = sortOptions.find(
      (option) => `${option.field}-${option.direction}` === sortValue
    );

    if (sortOption) {
      dispatch(
        setSort({
          field: sortOption.field,
          direction: sortOption.direction,
        })
      );
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchValue("");
    dispatch(setFilters({}));
  };

  // Clear specific filter
  const clearSpecificFilter = (filterType: keyof FilterOptions) => {
    const newFilters = { ...filters };
    delete newFilters[filterType];
    dispatch(setFilters(newFilters));
  };

  // Count active filters
  const activeFilterCount = Object.values(filters).filter((value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "object" && value !== null) return true;
    return Boolean(value);
  }).length;

  // Get current sort label
  const currentSortLabel =
    sortOptions.find(
      (option) =>
        option.field === sort.field && option.direction === sort.direction
    )?.label || "Newest First";

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Top Row - Search and Sort */}
          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search interviews, candidates, positions..."
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Sort Dropdown */}
            <Select
              value={`${sort.field}-${sort.direction}`}
              onValueChange={handleSortChange}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem
                    key={`${option.field}-${option.direction}`}
                    value={`${option.field}-${option.direction}`}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  <Filter className="w-3 h-3 mr-1" />
                  Status
                  {filters.status && filters.status.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 px-1 text-xs"
                    >
                      {filters.status.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {statusOptions.map((status) => (
                  <DropdownMenuCheckboxItem
                    key={status.value}
                    checked={
                      filters.status?.includes(
                        status.value as
                          | "pending"
                          | "processing"
                          | "completed"
                          | "failed"
                      ) || false
                    }
                    onCheckedChange={() =>
                      handleStatusFilter(
                        status.value as
                          | "pending"
                          | "processing"
                          | "completed"
                          | "failed"
                      )
                    }
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${status.color}`} />
                      <span>{status.label}</span>
                    </div>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Position Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  <User className="w-3 h-3 mr-1" />
                  Position
                  {filters.position && filters.position.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 px-1 text-xs"
                    >
                      {filters.position.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Filter by Position</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {positionOptions.map((position) => (
                  <DropdownMenuCheckboxItem
                    key={position}
                    checked={filters.position?.includes(position) || false}
                    onCheckedChange={() => handlePositionFilter(position)}
                  >
                    {position}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Tags Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  <Tag className="w-3 h-3 mr-1" />
                  Tags
                  {filters.tags && filters.tags.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 px-1 text-xs"
                    >
                      {filters.tags.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48">
                <DropdownMenuLabel>Filter by Tags</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {tagOptions.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={filters.tags?.includes(tag) || false}
                    onCheckedChange={() => handleTagFilter(tag)}
                  >
                    #{tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Date Range Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  <Calendar className="w-3 h-3 mr-1" />
                  Date Range
                  {filters.dateRange && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 px-1 text-xs"
                    >
                      1
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Filter by Date</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDateRangeFilter("today")}
                >
                  Today
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDateRangeFilter("week")}>
                  This Week
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDateRangeFilter("month")}
                >
                  This Month
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDateRangeFilter("year")}>
                  This Year
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleDateRangeFilter("")}>
                  Clear Date Filter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Clear All Filters */}
            {activeFilterCount > 0 && (
              <div className="flex items-center space-x-2 ml-2">
                <Badge variant="outline" className="text-xs">
                  {activeFilterCount} filter{activeFilterCount !== 1 ? "s" : ""}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-8 px-2"
                >
                  <X className="w-3 h-3 mr-1" />
                  Clear All
                </Button>
              </div>
            )}
          </div>

          {/* Active Filters Display */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t">
              {/* Search Filter */}
              {filters.search && (
                <Badge variant="secondary" className="text-xs">
                  Search: "{filters.search}"
                  <button
                    onClick={() => {
                      setSearchValue("");
                      clearSpecificFilter("search");
                    }}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              {/* Status Filters */}
              {filters.status?.map((status) => (
                <Badge
                  key={`status-${status}`}
                  variant="secondary"
                  className="text-xs"
                >
                  Status: {status}
                  <button
                    onClick={() => handleStatusFilter(status)}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}

              {/* Position Filters */}
              {filters.position?.map((position) => (
                <Badge
                  key={`position-${position}`}
                  variant="secondary"
                  className="text-xs"
                >
                  Position: {position}
                  <button
                    onClick={() => handlePositionFilter(position)}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}

              {/* Tag Filters */}
              {filters.tags?.map((tag) => (
                <Badge
                  key={`tag-${tag}`}
                  variant="secondary"
                  className="text-xs"
                >
                  Tag: #{tag}
                  <button
                    onClick={() => handleTagFilter(tag)}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}

              {/* Date Range Filter */}
              {filters.dateRange && (
                <Badge variant="secondary" className="text-xs">
                  Date Range Active
                  <button
                    onClick={() => clearSpecificFilter("dateRange")}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FilterBar;
