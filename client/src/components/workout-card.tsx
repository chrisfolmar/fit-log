import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Dumbbell, Heart, StretchHorizontal, Layers, ChevronRight, Flame } from "lucide-react";
import { Link } from "wouter";
import { type WorkoutWithExercises } from "@shared/schema";
import { formatDuration, getRelativeDate } from "@/lib/constants";

const typeConfig: Record<string, { icon: typeof Dumbbell; color: string }> = {
  strength: { icon: Dumbbell, color: "text-chart-1" },
  cardio: { icon: Heart, color: "text-chart-2" },
  flexibility: { icon: StretchHorizontal, color: "text-chart-4" },
  mixed: { icon: Layers, color: "text-chart-3" },
};

interface WorkoutCardProps {
  workout: WorkoutWithExercises;
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  const config = typeConfig[workout.type] || typeConfig.strength;
  const Icon = config.icon;

  return (
    <Link href={`/workouts/${workout.id}`}>
      <Card className="hover-elevate active-elevate-2 cursor-pointer transition-all duration-150" data-testid={`workout-card-${workout.id}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={`flex items-center justify-center h-10 w-10 rounded-md bg-primary/10 shrink-0`}>
              <Icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold truncate" data-testid={`text-workout-name-${workout.id}`}>
                  {workout.name}
                </h3>
                <Badge variant="secondary" className="text-xs capitalize shrink-0">
                  {workout.type}
                </Badge>
              </div>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="text-xs text-muted-foreground">
                  {getRelativeDate(workout.date)}
                </span>
                {workout.duration && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDuration(workout.duration)}
                  </span>
                )}
                {workout.caloriesBurned && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Flame className="h-3 w-3" />
                    {workout.caloriesBurned} cal
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {workout.exercises.length} exercise{workout.exercises.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
