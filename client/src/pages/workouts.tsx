import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dumbbell, Search, Plus, Filter } from "lucide-react";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { WorkoutCard } from "@/components/workout-card";
import { EmptyState } from "@/components/empty-state";
import { WORKOUT_TYPES } from "@/lib/constants";
import { type WorkoutWithExercises } from "@shared/schema";

export default function Workouts() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: workouts, isLoading } = useQuery<WorkoutWithExercises[]>({
    queryKey: ["/api/workouts"],
  });

  const filtered = workouts?.filter((w) => {
    const matchesSearch = w.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || w.type === typeFilter;
    return matchesSearch && matchesType;
  }) || [];

  return (
    <>
    <Helmet>
      <title>Workouts - FitLog</title>
      <meta name="description" content="Browse, search, and filter all your logged workouts. View details for strength, cardio, flexibility, and mixed sessions." />
    </Helmet>
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-workouts-title">Workouts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {workouts?.length ?? 0} total workout{(workouts?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/log">
          <Button data-testid="button-log-workout-workouts">
            <Plus className="h-4 w-4 mr-1.5" />
            Log Workout
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search workouts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
            data-testid="input-search-workouts"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-type-filter">
            <Filter className="h-4 w-4 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {WORKOUT_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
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
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title={search || typeFilter !== "all" ? "No matching workouts" : "No workouts yet"}
          description={
            search || typeFilter !== "all"
              ? "Try adjusting your search or filter."
              : "Log your first workout to get started."
          }
          actionLabel={!search && typeFilter === "all" ? "Log Workout" : undefined}
          actionHref={!search && typeFilter === "all" ? "/log" : undefined}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      )}
    </div>
    </>
  );
}
