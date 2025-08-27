// src/components/dashboard/InterviewCard.tsx
import React from "react";
import { Link } from "react-router-dom";
import {
  Play,
  MoreVertical,
  Calendar,
  Clock,
  User,
  MapPin,
  Tag,
  Download,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Interview } from "@/types/interview";
import { formatDistanceToNow } from "date-fns";

interface InterviewCardProps {
  interview: Interview;
  viewMode: "grid" | "list";
}

const InterviewCard: React.FC<InterviewCardProps> = ({
  interview,
  viewMode,
}) => {
  const statusColors = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    processing: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    completed:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  };

  if (viewMode === "list") {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/interview/${interview.id}`}
                  className="text-lg font-semibold hover:text-primary transition-colors"
                >
                  {interview.title}
                </Link>
                <p className="text-sm text-muted-foreground truncate">
                  {interview.candidateName} • {interview.position}
                </p>
                <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {formatDistanceToNow(new Date(interview.date), {
                      addSuffix: true,
                    })}
                  </span>
                  <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDuration(interview.duration)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Badge className={statusColors[interview.status]}>
                {interview.status}
              </Badge>

              <div className="flex items-center space-x-1">
                {interview.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {interview.tags.length > 2 && (
                  <Badge variant="secondary" className="text-xs">
                    +{interview.tags.length - 2}
                  </Badge>
                )}
              </div>

              <Button asChild size="sm" className="flex-shrink-0">
                <Link to={`/interview/${interview.id}`}>
                  <Play className="w-4 h-4 mr-1" />
                  View
                </Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              <Link
                to={`/interview/${interview.id}`}
                className="hover:text-primary transition-colors"
              >
                {interview.title}
              </Link>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {interview.candidateName}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <Download className="w-4 h-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center text-muted-foreground">
            <MapPin className="w-4 h-4 mr-2" />
            {interview.position}
          </div>
          <div className="flex items-center text-muted-foreground">
            <Calendar className="w-4 h-4 mr-2" />
            {formatDistanceToNow(new Date(interview.date), { addSuffix: true })}
          </div>
          <div className="flex items-center text-muted-foreground">
            <Clock className="w-4 h-4 mr-2" />
            {formatDuration(interview.duration)}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Badge className={statusColors[interview.status]}>
            {interview.status}
          </Badge>
        </div>

        {interview.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {interview.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
            {interview.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{interview.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        <Button asChild className="w-full">
          <Link to={`/interview/${interview.id}`}>
            <Play className="w-4 h-4 mr-2" />
            View Interview
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default InterviewCard;
