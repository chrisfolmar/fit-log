import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workoutTypeEnum = pgEnum("workout_type", [
  "strength",
  "cardio",
  "flexibility",
  "mixed",
]);

export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: workoutTypeEnum("type").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  duration: integer("duration"),
  notes: text("notes"),
  caloriesBurned: integer("calories_burned"),
});

export const exerciseCategoryEnum = pgEnum("exercise_category", [
  "push",
  "pull",
  "legs",
  "core",
  "cardio",
  "flexibility",
  "other",
]);

export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workoutId: varchar("workout_id").notNull().references(() => workouts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: exerciseCategoryEnum("category").notNull().default("other"),
  sets: integer("sets"),
  reps: integer("reps"),
  weight: real("weight"),
  duration: integer("duration"),
  distance: real("distance"),
  notes: text("notes"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({ id: true });
export const insertExerciseSchema = createInsertSchema(exercises).omit({ id: true });

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workouts.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercises.$inferSelect;

export type WorkoutWithExercises = Workout & { exercises: Exercise[] };

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
