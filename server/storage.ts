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
