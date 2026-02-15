import { eq, desc, sql, gte } from "drizzle-orm";
import { db } from "./db";
import {
  workouts,
  exercises,
  type Workout,
  type Exercise,
  type InsertWorkout,
  type InsertExercise,
  type WorkoutWithExercises,
} from "@shared/schema";

export interface IStorage {
  getWorkouts(): Promise<WorkoutWithExercises[]>;
  getWorkout(id: string): Promise<WorkoutWithExercises | undefined>;
  createWorkout(workout: InsertWorkout, exerciseList: InsertExercise[]): Promise<WorkoutWithExercises>;
  deleteWorkout(id: string): Promise<void>;
  getAnalytics(types?: string[]): Promise<{
    summary: { totalWorkouts: number; totalDuration: number; totalCalories: number; totalExercises: number; avgDuration: number; avgCalories: number };
    weeklyTrends: Array<{ week: string; workouts: number; duration: number; calories: number; volume: number }>;
    typeDistribution: Array<{ type: string; count: number }>;
    categoryBreakdown: Array<{ category: string; count: number }>;
    topExercises: Array<{ name: string; count: number }>;
    personalRecords: Array<{ exercise: string; value: number; unit: string; date: string }>;
  }>;
  getStats(): Promise<{
    totalWorkouts: number;
    totalDuration: number;
    totalCalories: number;
    thisWeekCount: number;
    streak: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getWorkouts(): Promise<WorkoutWithExercises[]> {
    const allWorkouts = await db
      .select()
      .from(workouts)
      .orderBy(desc(workouts.date));

    const allExercises = await db
      .select()
      .from(exercises)
      .orderBy(exercises.orderIndex);

    const exercisesByWorkout = new Map<string, Exercise[]>();
    for (const ex of allExercises) {
      const list = exercisesByWorkout.get(ex.workoutId) || [];
      list.push(ex);
      exercisesByWorkout.set(ex.workoutId, list);
    }

    return allWorkouts.map((w) => ({
      ...w,
      exercises: exercisesByWorkout.get(w.id) || [],
    }));
  }

  async getWorkout(id: string): Promise<WorkoutWithExercises | undefined> {
    const [workout] = await db
      .select()
      .from(workouts)
      .where(eq(workouts.id, id));

    if (!workout) return undefined;

    const exerciseList = await db
      .select()
      .from(exercises)
      .where(eq(exercises.workoutId, id))
      .orderBy(exercises.orderIndex);

    return { ...workout, exercises: exerciseList };
  }

  async createWorkout(
    workoutData: InsertWorkout,
    exerciseList: InsertExercise[]
  ): Promise<WorkoutWithExercises> {
    const [created] = await db.insert(workouts).values(workoutData).returning();

    const createdExercises: Exercise[] = [];
    if (exerciseList.length > 0) {
      const withWorkoutId = exerciseList.map((ex) => ({
        ...ex,
        workoutId: created.id,
      }));
      const inserted = await db.insert(exercises).values(withWorkoutId).returning();
      createdExercises.push(...inserted);
    }

    return { ...created, exercises: createdExercises };
  }

  async deleteWorkout(id: string): Promise<void> {
    await db.delete(workouts).where(eq(workouts.id, id));
  }

  async getAnalytics(types?: string[]) {
    const allWorkouts = await db.select().from(workouts).orderBy(desc(workouts.date));
    const allExercises = await db.select().from(exercises).orderBy(exercises.orderIndex);

    const filtered = types && types.length > 0
      ? allWorkouts.filter((w) => types.includes(w.type))
      : allWorkouts;

    const exercisesByWorkout = new Map<string, Exercise[]>();
    for (const ex of allExercises) {
      const list = exercisesByWorkout.get(ex.workoutId) || [];
      list.push(ex);
      exercisesByWorkout.set(ex.workoutId, list);
    }

    const filteredExercises = filtered.flatMap(
      (w) => exercisesByWorkout.get(w.id) || []
    );

    const weeklyFrequency: Record<string, number> = {};
    const weeklyDuration: Record<string, number> = {};
    const weeklyCalories: Record<string, number> = {};
    const weeklyVolume: Record<string, number> = {};

    for (const w of filtered) {
      const d = new Date(w.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().split("T")[0];
      weeklyFrequency[key] = (weeklyFrequency[key] || 0) + 1;
      weeklyDuration[key] = (weeklyDuration[key] || 0) + (w.duration || 0);
      weeklyCalories[key] = (weeklyCalories[key] || 0) + (w.caloriesBurned || 0);
    }

    for (const ex of filteredExercises) {
      const workout = filtered.find((w) => w.id === ex.workoutId);
      if (!workout) continue;
      const d = new Date(workout.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().split("T")[0];
      const vol = (ex.sets || 0) * (ex.reps || 0) * (ex.weight || 0);
      weeklyVolume[key] = (weeklyVolume[key] || 0) + vol;
    }

    const allWeeks = new Set([
      ...Object.keys(weeklyFrequency),
      ...Object.keys(weeklyDuration),
      ...Object.keys(weeklyCalories),
      ...Object.keys(weeklyVolume),
    ]);
    const weeklyTrends = Array.from(allWeeks)
      .sort()
      .map((week) => ({
        week,
        workouts: weeklyFrequency[week] || 0,
        duration: weeklyDuration[week] || 0,
        calories: weeklyCalories[week] || 0,
        volume: weeklyVolume[week] || 0,
      }));

    const typeDistribution = filtered.reduce(
      (acc, w) => {
        acc[w.type] = (acc[w.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const categoryBreakdown = filteredExercises.reduce(
      (acc, ex) => {
        acc[ex.category] = (acc[ex.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const exerciseFrequency: Record<string, number> = {};
    for (const ex of filteredExercises) {
      exerciseFrequency[ex.name] = (exerciseFrequency[ex.name] || 0) + 1;
    }
    const topExercises = Object.entries(exerciseFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    const personalRecords: Array<{ exercise: string; value: number; unit: string; date: string }> = [];
    const prMap = new Map<string, { value: number; date: string }>();
    for (const ex of filteredExercises) {
      if (ex.weight && ex.weight > 0) {
        const current = prMap.get(ex.name);
        const workout = filtered.find((w) => w.id === ex.workoutId);
        if (!current || ex.weight > current.value) {
          prMap.set(ex.name, {
            value: ex.weight,
            date: workout?.date?.toISOString() || "",
          });
        }
      }
    }
    prMap.forEach((val, name) => {
      personalRecords.push({ exercise: name, value: val.value, unit: "kg", date: val.date });
    });
    personalRecords.sort((a, b) => b.value - a.value);

    const totalWorkouts = filtered.length;
    const totalDuration = filtered.reduce((s, w) => s + (w.duration || 0), 0);
    const totalCalories = filtered.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
    const totalExercises = filteredExercises.length;
    const avgDuration = totalWorkouts > 0 ? Math.round(totalDuration / totalWorkouts) : 0;
    const avgCalories = totalWorkouts > 0 ? Math.round(totalCalories / totalWorkouts) : 0;

    return {
      summary: { totalWorkouts, totalDuration, totalCalories, totalExercises, avgDuration, avgCalories },
      weeklyTrends,
      typeDistribution: Object.entries(typeDistribution).map(([type, count]) => ({ type, count })),
      categoryBreakdown: Object.entries(categoryBreakdown).map(([category, count]) => ({ category, count })),
      topExercises,
      personalRecords: personalRecords.slice(0, 10),
    };
  }

  async getStats() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const allWorkouts = await db.select().from(workouts).orderBy(desc(workouts.date));

    const totalWorkouts = allWorkouts.length;
    const totalDuration = allWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);
    const totalCalories = allWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const thisWeekCount = allWorkouts.filter(
      (w) => new Date(w.date) >= startOfWeek
    ).length;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(today);

    for (let i = 0; i < 365; i++) {
      const dayStart = new Date(checkDate);
      const dayEnd = new Date(checkDate);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const hasWorkout = allWorkouts.some((w) => {
        const d = new Date(w.date);
        return d >= dayStart && d < dayEnd;
      });

      if (hasWorkout) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (i === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
        continue;
      } else {
        break;
      }
    }

    return { totalWorkouts, totalDuration, totalCalories, thisWeekCount, streak };
  }
}

export const storage = new DatabaseStorage();
