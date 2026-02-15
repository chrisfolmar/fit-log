import { useQuery } from "@tanstack/react-query";
import { Activity, Dumbbell, Clock, Flame, TrendingUp, Plus } from "lucide-react";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { WorkoutCard } from "@/components/workout-card";
import { EmptyState } from "@/components/empty-state";
import { formatDuration } from "@/lib/constants";
import { type WorkoutWithExercises } from "@shared/schema";

export default function Dashboard() {
  const { data: workouts, isLoading } = useQuery<WorkoutWithExercises[]>({
    queryKey: ["/api/workouts"],
  });

  const { data: stats } = useQuery<{
    totalWorkouts: number;
    totalDuration: number;
    totalCalories: number;
    thisWeekCount: number;
    streak: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const recentWorkouts = workouts?.slice(0, 5) || [];

  return (
    <>
    <Helmet>
      <title>Dashboard - FitLog</title>
      <meta name="description" content="View your workout summary, recent activity, and fitness stats at a glance." />
    </Helmet>
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your fitness journey at a glance
          </p>
        </div>
        <Link href="/log">
          <Button data-testid="button-log-workout">
            <Plus className="h-4 w-4 mr-1.5" />
            Log Workout
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            title="Total Workouts"
            value={stats?.totalWorkouts ?? 0}
            subtitle="all time"
            icon={Dumbbell}
          />
          <StatCard
            title="This Week"
            value={stats?.thisWeekCount ?? 0}
            subtitle="workouts"
            icon={TrendingUp}
          />
          <StatCard
            title="Total Time"
            value={formatDuration(stats?.totalDuration ?? 0)}
            subtitle="logged"
            icon={Clock}
          />
          <StatCard
            title="Calories"
            value={stats?.totalCalories?.toLocaleString() ?? "0"}
            subtitle="burned"
            icon={Flame}
          />
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-semibold">Recent Workouts</h2>
          {recentWorkouts.length > 0 && (
            <Link href="/workouts">
              <Button variant="ghost" size="sm" data-testid="button-view-all">
                View All
              </Button>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-md" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : recentWorkouts.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No workouts yet"
            description="Start tracking your fitness journey by logging your first workout."
            actionLabel="Log Your First Workout"
            actionHref="/log"
          />
        ) : (
          <div className="space-y-2">
            {recentWorkouts.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} />
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
}
