// src/components/interview/AnalysisPanel.tsx
import React from "react";
import {
  TrendingUp,
  Brain,
  MessageSquare,
  Hash,
  Target,
  Award,
  TrendingDown,
  Minus,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AnalysisData } from "@/types/analysis";

interface AnalysisPanelProps {
  analysis: AnalysisData;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis }) => {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "negative":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "negative":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  // Calculate sentiment score from the sentiment string
  const sentimentScore = React.useMemo(() => {
    switch (analysis.sentiment.toLowerCase()) {
      case "positive":
        return 85;
      case "negative":
        return 25;
      default:
        return 50;
    }
  }, [analysis.sentiment]);

  // Generate overall score based on analysis data
  const overallScore = React.useMemo(() => {
    // Base score from sentiment
    let score = sentimentScore;

    // Bonus points for technical keywords
    const technicalKeywords = [
      "React",
      "TypeScript",
      "Testing",
      "Accessibility",
    ];
    const technicalCount = analysis.keywords.filter((k) =>
      technicalKeywords.some((tech) =>
        k.toLowerCase().includes(tech.toLowerCase())
      )
    ).length;
    score += Math.min(technicalCount * 5, 15); // Max 15 bonus points

    // Ensure score is within bounds
    return Math.min(Math.max(score, 0), 100);
  }, [analysis, sentimentScore]);

  // Extract insights from the analysis
  const insights = React.useMemo(() => {
    const strengths: string[] = [];
    const improvements: string[] = [];

    // Analyze keywords for strengths
    if (analysis.keywords.includes("React")) {
      strengths.push("Strong React experience demonstrated");
    }
    if (analysis.keywords.includes("TypeScript")) {
      strengths.push("TypeScript proficiency evident");
    }
    if (analysis.keywords.includes("Accessibility")) {
      strengths.push("Good awareness of accessibility principles");
    }
    if (analysis.keywords.includes("Testing")) {
      strengths.push("Testing experience and best practices");
    }
    if (analysis.keywords.includes("Real-time UI")) {
      strengths.push("Experience with real-time applications");
    }

    // General improvements based on interview length and content
    if (analysis.questions.length < 3) {
      improvements.push(
        "Could benefit from more detailed technical discussion"
      );
    }
    improvements.push("Consider exploring backend integration experience");
    improvements.push("Discuss scalability and performance considerations");

    return { strengths, improvements };
  }, [analysis]);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2" />
            Interview Analysis Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed mb-4">{analysis.summary}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Overall Assessment Score
              </span>
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-sm font-bold">{overallScore}/100</span>
              </div>
            </div>
            <Progress value={overallScore} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {overallScore >= 80
                ? "Excellent candidate - highly recommended"
                : overallScore >= 60
                ? "Strong candidate - recommended"
                : overallScore >= 40
                ? "Fair candidate - consider for junior roles"
                : "Needs significant improvement"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Sentiment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Interview Sentiment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Overall Sentiment</span>
            <div className="flex items-center space-x-2">
              {getSentimentIcon(analysis.sentiment)}
              <Badge className={getSentimentColor(analysis.sentiment)}>
                {analysis.sentiment}
              </Badge>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Confidence Level</span>
            <span className="text-sm font-bold">{sentimentScore}%</span>
          </div>
          <Progress value={sentimentScore} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {analysis.sentiment === "positive"
              ? "Candidate showed enthusiasm and confidence throughout the interview."
              : analysis.sentiment === "negative"
              ? "Some areas of concern identified in the candidate's responses."
              : "Mixed responses with both positive and concerning elements."}
          </p>
        </CardContent>
      </Card>

      {/* Keywords & Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Hash className="w-5 h-5 mr-2" />
              Technical Skills & Keywords
            </div>
            <Badge variant="secondary">
              {analysis.keywords.length} identified
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.keywords.map((keyword, index) => {
              // Highlight important technical skills
              const isHighPriority = [
                "React",
                "TypeScript",
                "Testing",
                "Accessibility",
              ].includes(keyword);
              return (
                <Badge
                  key={index}
                  variant={isHighPriority ? "default" : "secondary"}
                  className={`flex items-center space-x-1 ${
                    isHighPriority ? "bg-primary text-primary-foreground" : ""
                  }`}
                >
                  {isHighPriority && <CheckCircle className="w-3 h-3" />}
                  <span>{keyword}</span>
                </Badge>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Technical skills and technologies mentioned during the interview.
          </p>
        </CardContent>
      </Card>

      {/* Questions & Answers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquare className="w-5 h-5 mr-2" />
            Key Questions & Responses
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {analysis.questions.map((qa, index) => (
            <div
              key={index}
              className="border-l-2 border-primary/20 pl-4 pb-4 last:pb-0"
            >
              <div className="mb-2">
                <h4 className="text-sm font-medium text-primary">
                  Q{index + 1}: {qa.q}
                </h4>
              </div>
              <blockquote className="text-sm text-muted-foreground italic pl-2 border-l-2 border-muted">
                "{qa.a}"
              </blockquote>
            </div>
          ))}

          {analysis.questions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No specific Q&A pairs extracted from this interview.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Insights & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-green-600">
              <CheckCircle className="w-5 h-5 mr-2" />
              Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {insights.strengths.length > 0 ? (
              insights.strengths.map((strength, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{strength}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No specific strengths identified from the analysis.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Areas for Improvement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-orange-600">
              <AlertCircle className="w-5 h-5 mr-2" />
              Improvement Areas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {insights.improvements.map((improvement, index) => (
              <div key={index} className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm">{improvement}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Final Recommendation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Award className="w-5 h-5 mr-2" />
            Hiring Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  overallScore >= 70
                    ? "bg-green-500"
                    : overallScore >= 50
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
              />
              <span className="font-medium">
                {overallScore >= 70
                  ? "Recommend to Hire"
                  : overallScore >= 50
                  ? "Consider for Role"
                  : "Not Recommended"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {overallScore >= 70
                ? "Strong candidate with demonstrated technical skills and positive attitude. Ready for the role."
                : overallScore >= 50
                ? "Decent candidate with some positive aspects. Consider for junior positions or with additional training."
                : "Candidate needs significant improvement in key areas before being suitable for this role."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalysisPanel;
