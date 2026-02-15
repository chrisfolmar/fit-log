import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import {
  Dumbbell,
  Clock,
  Flame,
  Trophy,
  TrendingUp,
  BarChart3,
  Zap,
  Award,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatCard } from "@/components/stat-card";
import { WORKOUT_TYPES, formatDuration } from "@/lib/constants";

type AnalyticsData = {
  summary: {
    totalWorkouts: number;
    totalDuration: number;
    totalCalories: number;
    avgDuration: number;
    streak: number;
    bestWeekCount: number;
  };
  weeklyTrends: Array<{
    week: string;
    workouts: number;
    duration: number;
    calories: number;
    volume: number;
  }>;
  typeDistribution: Array<{ type: string; count: number }>;
  muscleGroupBalance: Array<{ group: string; volume: number }>;
  personalRecords: Array<{
    exercise: string;
    value: number;
    unit: string;
    type: string;
    date: string;
  }>;
  exerciseProgress: Array<{
    name: string;
    dataPoints: Array<{ date: string; value: number; unit: string }>;
  }>;
};

const PIE_COLORS = [
  "hsl(160, 84%, 39%)",
  "hsl(200, 80%, 50%)",
  "hsl(280, 65%, 55%)",
  "hsl(35, 90%, 55%)",
  "hsl(340, 75%, 55%)",
  "hsl(100, 60%, 45%)",
  "hsl(0, 0%, 55%)",
];

const PROGRESS_COLORS = [
  "hsl(160, 84%, 39%)",
  "hsl(200, 80%, 50%)",
  "hsl(280, 65%, 55%)",
  "hsl(35, 90%, 55%)",
  "hsl(340, 75%, 55%)",
];

function formatWeekLabel(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatProgressDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Analytics() {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string>("all");

  const typesParam = selectedTypes.length > 0 ? selectedTypes.join(",") : "";
  const queryPath = typesParam
    ? `/api/analytics?types=${encodeURIComponent(typesParam)}`
    : "/api/analytics";

  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: [queryPath],
  });

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const formattedTrends = useMemo(() => {
    if (!data?.weeklyTrends) return [];
    return data.weeklyTrends.map((t) => ({
      ...t,
      label: formatWeekLabel(t.week),
    }));
  }, [data?.weeklyTrends]);

  const typeLabels: Record<string, string> = {
    strength: "Strength",
    cardio: "Cardio",
    flexibility: "Flexibility",
    mixed: "Mixed",
  };

  const muscleGroupLabels: Record<string, string> = {
    push: "Push",
    pull: "Pull",
    legs: "Legs",
    core: "Core",
    cardio: "Cardio",
    flexibility: "Flexibility",
    other: "Other",
  };

  const progressChartData = useMemo(() => {
    if (!data?.exerciseProgress) return [];
    if (selectedExercise === "all") return data.exerciseProgress;
    return data.exerciseProgress.filter((e) => e.name === selectedExercise);
  }, [data?.exerciseProgress, selectedExercise]);

  const prIcon = (type: string) => {
    switch (type) {
      case "weight": return Dumbbell;
      case "distance": return TrendingUp;
      case "duration": return Clock;
      default: return Trophy;
    }
  };

  return (
    <>
    <Helmet>
      <title>Analytics - FitLog</title>
      <meta name="description" content="Visualize your fitness trends, track personal records, and analyze workout patterns with detailed charts and insights." />
    </Helmet>
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          data-testid="text-analytics-title"
        >
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          In-depth insights across all your workouts
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap" data-testid="filter-workout-types">
        <span className="text-sm font-medium text-muted-foreground mr-1">
          Filter:
        </span>
        {WORKOUT_TYPES.map((wt) => {
          const isActive = selectedTypes.includes(wt.value);
          return (
            <Badge
              key={wt.value}
              variant={isActive ? "default" : "outline"}
              className={`cursor-pointer select-none toggle-elevate ${isActive ? "toggle-elevated" : ""}`}
              onClick={() => toggleType(wt.value)}
              data-testid={`filter-type-${wt.value}`}
            >
              {wt.label}
            </Badge>
          );
        })}
        {selectedTypes.length > 0 && (
          <Badge
            variant="secondary"
            className="cursor-pointer select-none"
            onClick={() => setSelectedTypes([])}
            data-testid="filter-clear"
          >
            Clear
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="p-4">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : !data ? null : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <StatCard
              title="Total Workouts"
              value={data.summary.totalWorkouts}
              subtitle="all time"
              icon={Dumbbell}
            />
            <StatCard
              title="Current Streak"
              value={data.summary.streak > 0 ? `${data.summary.streak} day${data.summary.streak !== 1 ? "s" : ""}` : "0"}
              subtitle={data.summary.streak > 0 ? "keep it up" : "get started"}
              icon={Zap}
            />
            <StatCard
              title="Best Week"
              value={`${data.summary.bestWeekCount} workout${data.summary.bestWeekCount !== 1 ? "s" : ""}`}
              subtitle="personal best"
              icon={Award}
            />
            <StatCard
              title="Total Time"
              value={formatDuration(data.summary.totalDuration)}
              subtitle="logged"
              icon={Clock}
            />
            <StatCard
              title="Avg Duration"
              value={formatDuration(data.summary.avgDuration)}
              subtitle="per workout"
              icon={TrendingUp}
            />
            <StatCard
              title="Calories Burned"
              value={data.summary.totalCalories.toLocaleString()}
              subtitle="total"
              icon={Flame}
            />
          </div>

          {formattedTrends.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0" data-testid="chart-frequency">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formattedTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="label"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="workouts"
                        fill="hsl(160, 84%, 39%)"
                        radius={[4, 4, 0, 0]}
                        name="Workouts"
                      />
                      <Bar
                        dataKey="duration"
                        fill="hsl(200, 80%, 50%)"
                        radius={[4, 4, 0, 0]}
                        name="Duration (min)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {data.exerciseProgress.length === 0 && data.summary.totalWorkouts > 0 && (
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium">Exercise Progress</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Log the same exercise across multiple workouts to see your progress over time
                </p>
              </CardContent>
            </Card>
          )}

          {data.exerciseProgress.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    Exercise Progress
                  </CardTitle>
                  <Select
                    value={selectedExercise}
                    onValueChange={setSelectedExercise}
                  >
                    <SelectTrigger className="w-48" data-testid="select-exercise-progress">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All exercises</SelectItem>
                      {data.exerciseProgress.map((ex) => (
                        <SelectItem key={ex.name} value={ex.name}>
                          {ex.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="pt-0" data-testid="chart-exercise-progress">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="date"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                        tickFormatter={formatProgressDate}
                        type="category"
                        allowDuplicatedCategory={false}
                      />
                      <YAxis
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        labelFormatter={formatProgressDate}
                        formatter={(val: number, _name: string, props: any) => {
                          const unit = props?.payload?.unit || "";
                          return [`${val} ${unit}`, props?.name || ""];
                        }}
                      />
                      <Legend />
                      {progressChartData.map((ex, i) => (
                        <Line
                          key={ex.name}
                          data={ex.dataPoints}
                          type="monotone"
                          dataKey="value"
                          stroke={PROGRESS_COLORS[i % PROGRESS_COLORS.length]}
                          strokeWidth={2}
                          dot={{ r: 4 }}
                          name={ex.name}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {data.typeDistribution.length > 1 && selectedTypes.length === 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Workout Mix
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0" data-testid="chart-type-distribution">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.typeDistribution.map((d) => ({
                            ...d,
                            label: typeLabels[d.type] || d.type,
                          }))}
                          dataKey="count"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          innerRadius={40}
                        >
                          {data.typeDistribution.map((_, i) => (
                            <Cell
                              key={i}
                              fill={PIE_COLORS[i % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            fontSize: "12px",
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {data.muscleGroupBalance.length > 1 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Training Balance
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0" data-testid="chart-muscle-balance">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart
                        data={data.muscleGroupBalance.map((d) => ({
                          ...d,
                          label: muscleGroupLabels[d.group] || d.group,
                        }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                      >
                        <PolarGrid className="stroke-border" />
                        <PolarAngleAxis
                          dataKey="label"
                          className="text-xs fill-muted-foreground"
                          tick={{ fontSize: 11 }}
                        />
                        <PolarRadiusAxis
                          className="text-xs fill-muted-foreground"
                          tick={{ fontSize: 9 }}
                        />
                        <Radar
                          dataKey="volume"
                          stroke="hsl(160, 84%, 39%)"
                          fill="hsl(160, 84%, 39%)"
                          fillOpacity={0.3}
                          name="Training Volume"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            fontSize: "12px",
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {formattedTrends.length > 0 && formattedTrends.some((t) => t.volume > 0) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-muted-foreground" />
                  Training Volume Over Time
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0" data-testid="chart-volume">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formattedTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="label"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        formatter={(val: number) =>
                          val.toLocaleString()
                        }
                      />
                      <Bar
                        dataKey="volume"
                        fill="hsl(280, 65%, 55%)"
                        radius={[4, 4, 0, 0]}
                        name="Volume (sets x reps x weight in kg)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {data.personalRecords.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-muted-foreground" />
                  Personal Records
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0" data-testid="section-personal-records">
                <div className="space-y-1">
                  {data.personalRecords.map((pr, i) => {
                    const Icon = prIcon(pr.type);
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 py-2.5 border-b last:border-0"
                        data-testid={`pr-row-${i}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center justify-center w-7 h-7 rounded-md bg-muted shrink-0">
                            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-medium truncate block text-sm">
                              {pr.exercise}
                            </span>
                            <span className="text-xs text-muted-foreground capitalize">
                              {pr.type === "weight" ? "heaviest lift" : pr.type === "distance" ? "longest distance" : "longest duration"}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-semibold text-sm">
                            {pr.type === "distance"
                              ? `${pr.value >= 1 ? pr.value.toFixed(1) : (pr.value * 1000).toFixed(0)} ${pr.value >= 1 ? "km" : "m"}`
                              : `${pr.value} ${pr.unit}`}
                          </span>
                          {pr.date && (
                            <span className="text-xs text-muted-foreground">
                              {new Date(pr.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
    </>
  );
}
