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
} from "recharts";
import {
  Dumbbell,
  Clock,
  Flame,
  Target,
  Trophy,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { WORKOUT_TYPES, formatDuration } from "@/lib/constants";

type AnalyticsData = {
  summary: {
    totalWorkouts: number;
    totalDuration: number;
    totalCalories: number;
    totalExercises: number;
    avgDuration: number;
    avgCalories: number;
  };
  weeklyTrends: Array<{
    week: string;
    workouts: number;
    duration: number;
    calories: number;
    volume: number;
  }>;
  typeDistribution: Array<{ type: string; count: number }>;
  categoryBreakdown: Array<{ category: string; count: number }>;
  topExercises: Array<{ name: string; count: number }>;
  personalRecords: Array<{
    exercise: string;
    value: number;
    unit: string;
    date: string;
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

function formatWeekLabel(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Analytics() {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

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

  const categoryLabels: Record<string, string> = {
    push: "Push",
    pull: "Pull",
    legs: "Legs",
    core: "Core",
    cardio: "Cardio",
    flexibility: "Flexibility",
    other: "Other",
  };

  return (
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
              title="Total Time"
              value={formatDuration(data.summary.totalDuration)}
              subtitle="logged"
              icon={Clock}
            />
            <StatCard
              title="Calories Burned"
              value={data.summary.totalCalories.toLocaleString()}
              subtitle="total"
              icon={Flame}
            />
            <StatCard
              title="Exercises Done"
              value={data.summary.totalExercises}
              subtitle="total"
              icon={Target}
            />
            <StatCard
              title="Avg Duration"
              value={formatDuration(data.summary.avgDuration)}
              subtitle="per workout"
              icon={TrendingUp}
            />
            <StatCard
              title="Avg Calories"
              value={data.summary.avgCalories}
              subtitle="per workout"
              icon={Flame}
            />
          </div>

          {formattedTrends.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  Workout Frequency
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
                      <Bar
                        dataKey="workouts"
                        fill="hsl(160, 84%, 39%)"
                        radius={[4, 4, 0, 0]}
                        name="Workouts"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {formattedTrends.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  Duration & Calories Over Time
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0" data-testid="chart-trends">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={formattedTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="label"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        yAxisId="left"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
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
                      />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="duration"
                        stroke="hsl(200, 80%, 50%)"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        name="Duration (min)"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="calories"
                        stroke="hsl(35, 90%, 55%)"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        name="Calories"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {data.typeDistribution.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Workout Type Distribution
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

            {data.categoryBreakdown.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Exercise Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0" data-testid="chart-categories">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.categoryBreakdown.map((d) => ({
                            ...d,
                            label:
                              categoryLabels[d.category] || d.category,
                          }))}
                          dataKey="count"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          innerRadius={40}
                        >
                          {data.categoryBreakdown.map((_, i) => (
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
          </div>

          {data.topExercises.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Most Frequent Exercises
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0" data-testid="chart-top-exercises">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.topExercises}
                      layout="vertical"
                      margin={{ left: 80 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        type="number"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                        allowDecimals={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        className="text-xs fill-muted-foreground"
                        tick={{ fontSize: 11 }}
                        width={75}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="count"
                        fill="hsl(200, 80%, 50%)"
                        radius={[0, 4, 4, 0]}
                        name="Times Performed"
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
                <div className="space-y-2">
                  {data.personalRecords.map((pr, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-4 py-2 border-b last:border-0"
                      data-testid={`pr-row-${i}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg font-bold text-muted-foreground w-6 text-right shrink-0">
                          {i + 1}
                        </span>
                        <span className="font-medium truncate">
                          {pr.exercise}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-semibold">
                          {pr.value} {pr.unit}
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
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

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
                          `${val.toLocaleString()} kg`
                        }
                      />
                      <Bar
                        dataKey="volume"
                        fill="hsl(280, 65%, 55%)"
                        radius={[4, 4, 0, 0]}
                        name="Volume (sets x reps x weight)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
