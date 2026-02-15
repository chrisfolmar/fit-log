import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import {
  ArrowLeft,
  Clock,
  Flame,
  Calendar,
  Dumbbell,
  Heart,
  StretchHorizontal,
  Layers,
  Trash2,
  Repeat,
  Weight,
  Timer,
  Route as RouteIcon,
} from "lucide-react";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDuration, formatDistance } from "@/lib/constants";
import { type WorkoutWithExercises, type Exercise } from "@shared/schema";

const typeConfig: Record<string, { icon: typeof Dumbbell; label: string }> = {
  strength: { icon: Dumbbell, label: "Strength" },
  cardio: { icon: Heart, label: "Cardio" },
  flexibility: { icon: StretchHorizontal, label: "Flexibility" },
  mixed: { icon: Layers, label: "Mixed" },
};

function ExerciseRow({ exercise, index }: { exercise: Exercise; index: number }) {
  const hasStrengthData = exercise.sets || exercise.reps || exercise.weight;
  const hasCardioData = exercise.duration || exercise.distance;

  return (
    <div className="flex items-start gap-3 py-3" data-testid={`exercise-row-${exercise.id}`}>
      <div className="flex items-center justify-center h-7 w-7 rounded-md bg-muted text-xs font-semibold text-muted-foreground shrink-0 mt-0.5">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium" data-testid={`text-exercise-name-${exercise.id}`}>
            {exercise.name}
          </span>
          <Badge variant="secondary" className="text-xs capitalize">
            {exercise.category}
          </Badge>
        </div>
        <div className="flex items-center gap-4 mt-1.5 flex-wrap">
          {hasStrengthData && (
            <>
              {exercise.sets && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Repeat className="h-3.5 w-3.5" />
                  {exercise.sets} sets
                </span>
              )}
              {exercise.reps && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Dumbbell className="h-3.5 w-3.5" />
                  {exercise.reps} reps
                </span>
              )}
              {exercise.weight && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Weight className="h-3.5 w-3.5" />
                  {exercise.weight} kg
                </span>
              )}
            </>
          )}
          {hasCardioData && (
            <>
              {exercise.duration && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Timer className="h-3.5 w-3.5" />
                  {formatDuration(exercise.duration)}
                </span>
              )}
              {exercise.distance && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <RouteIcon className="h-3.5 w-3.5" />
                  {formatDistance(exercise.distance)}
                </span>
              )}
            </>
          )}
        </div>
        {exercise.notes && (
          <p className="text-xs text-muted-foreground mt-1 italic">{exercise.notes}</p>
        )}
      </div>
    </div>
  );
}

export default function WorkoutDetail() {
  const [, params] = useRoute("/workouts/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const workoutId = params?.id;

  const { data: workout, isLoading } = useQuery<WorkoutWithExercises>({
    queryKey: ["/api/workouts", workoutId],
    enabled: !!workoutId,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/workouts/${workoutId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Workout deleted" });
      navigate("/workouts");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-64" />
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <p className="text-muted-foreground">Workout not found.</p>
        <Link href="/workouts">
          <Button variant="ghost" className="mt-2">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Workouts
          </Button>
        </Link>
      </div>
    );
  }

  const config = typeConfig[workout.type] || typeConfig.strength;
  const Icon = config.icon;
  const workoutDate = new Date(workout.date);

  return (
    <>
    <Helmet>
      <title>{workout.name} - FitLog</title>
      <meta name="description" content={`${workout.name} - ${config.label} workout with ${workout.exercises.length} exercise${workout.exercises.length !== 1 ? "s" : ""}. View full details and stats.`} />
    </Helmet>
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/workouts">
          <Button variant="ghost" size="icon" aria-label="Back to workouts" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight truncate" data-testid="text-workout-detail-name">
              {workout.name}
            </h1>
            <Badge variant="secondary" className="capitalize shrink-0">
              <Icon className="h-3 w-3 mr-1" />
              {config.label}
            </Badge>
          </div>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Delete workout" data-testid="button-delete-workout">
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete workout?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete "{workout.name}" and all its exercises. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate()}
                className="bg-destructive text-destructive-foreground"
                data-testid="button-confirm-delete"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" />
          {workoutDate.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          {" at "}
          {workoutDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </span>
        {workout.duration && (
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {formatDuration(workout.duration)}
          </span>
        )}
        {workout.caloriesBurned && (
          <span className="flex items-center gap-1.5">
            <Flame className="h-4 w-4" />
            {workout.caloriesBurned} cal
          </span>
        )}
      </div>

      {workout.notes && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground" data-testid="text-workout-notes">{workout.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">
            Exercises ({workout.exercises.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="divide-y">
            {workout.exercises
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((exercise, idx) => (
                <ExerciseRow key={exercise.id} exercise={exercise} index={idx} />
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
    </>
  );
}
