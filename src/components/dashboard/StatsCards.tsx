import React from "react";
import { Clock, CheckCircle, AlertCircle, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Interview } from "@/types/interview";

interface StatsCardsProps {
  interviews: Interview[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ interviews }) => {
  const stats = React.useMemo(() => {
    const total = interviews.length;
    const completed = interviews.filter((i) => i.status === "completed").length;
    const pending = interviews.filter((i) => i.status === "pending").length;
    const processing = interviews.filter(
      (i) => i.status === "processing"
    ).length;

    const totalDuration = interviews.reduce((acc, i) => acc + i.duration, 0);
    const avgDuration = total > 0 ? totalDuration / total : 0;

    return {
      total,
      completed,
      pending,
      processing,
      avgDuration: Math.round(avgDuration),
    };
  }, [interviews]);

  const cards = [
    {
      title: "Total Interviews",
      value: stats.total,
      icon: Users,
      description: "All interviews recorded",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckCircle,
      description: "Successfully analyzed",
      className: "text-green-600",
    },
    {
      title: "Processing",
      value: stats.processing,
      icon: Clock,
      description: "Currently processing",
      className: "text-blue-600",
    },
    {
      title: "Avg Duration",
      value: `${Math.floor(stats.avgDuration / 60)}m`,
      icon: AlertCircle,
      description: "Average interview time",
      className: "text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        // const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsCards;
