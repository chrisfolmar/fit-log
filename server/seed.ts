import { db } from "./db";
import { workouts, exercises } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(workouts);
  if (Number(existing[0].count) > 0) return;

  const now = new Date();

  const seedWorkouts = [
    {
      name: "Morning Push Day",
      type: "strength" as const,
      date: new Date(now.getTime() - 0 * 24 * 60 * 60 * 1000),
      duration: 55,
      caloriesBurned: 420,
      notes: "Felt strong today. Hit a new PR on bench press.",
    },
    {
      name: "5K Recovery Run",
      type: "cardio" as const,
      date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      duration: 28,
      caloriesBurned: 310,
      notes: "Easy pace, focused on breathing and form.",
    },
    {
      name: "Pull & Back Session",
      type: "strength" as const,
      date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      duration: 50,
      caloriesBurned: 380,
      notes: null,
    },
    {
      name: "Rowing Intervals",
      type: "cardio" as const,
      date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      duration: 35,
      caloriesBurned: 450,
      notes: "500m intervals with 1 min rest. Avg split 1:55.",
    },
    {
      name: "Yoga & Mobility",
      type: "flexibility" as const,
      date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      duration: 40,
      caloriesBurned: 150,
      notes: "Focus on hip openers and shoulder mobility.",
    },
  ];

  const createdWorkouts = await db.insert(workouts).values(seedWorkouts).returning();

  const seedExercises = [
    { workoutId: createdWorkouts[0].id, name: "Bench Press", category: "push" as const, sets: 4, reps: 8, weight: 80, duration: null, distance: null, notes: "New PR: 80kg x 8", orderIndex: 0 },
    { workoutId: createdWorkouts[0].id, name: "Incline Dumbbell Press", category: "push" as const, sets: 3, reps: 12, weight: 30, duration: null, distance: null, notes: null, orderIndex: 1 },
    { workoutId: createdWorkouts[0].id, name: "Push-ups", category: "push" as const, sets: 3, reps: 20, weight: null, duration: null, distance: null, notes: "Bodyweight to failure", orderIndex: 2 },
    { workoutId: createdWorkouts[0].id, name: "Tricep Dips", category: "push" as const, sets: 3, reps: 15, weight: null, duration: null, distance: null, notes: null, orderIndex: 3 },

    { workoutId: createdWorkouts[1].id, name: "5K Run", category: "cardio" as const, sets: null, reps: null, weight: null, duration: 28, distance: 5.0, notes: "Recovery pace, zone 2 heart rate", orderIndex: 0 },

    { workoutId: createdWorkouts[2].id, name: "Pull-ups", category: "pull" as const, sets: 4, reps: 10, weight: null, duration: null, distance: null, notes: null, orderIndex: 0 },
    { workoutId: createdWorkouts[2].id, name: "Barbell Rows", category: "pull" as const, sets: 4, reps: 10, weight: 60, duration: null, distance: null, notes: null, orderIndex: 1 },
    { workoutId: createdWorkouts[2].id, name: "Face Pulls", category: "pull" as const, sets: 3, reps: 15, weight: 15, duration: null, distance: null, notes: "Focus on rear delts", orderIndex: 2 },
    { workoutId: createdWorkouts[2].id, name: "Bicep Curls", category: "pull" as const, sets: 3, reps: 12, weight: 14, duration: null, distance: null, notes: null, orderIndex: 3 },

    { workoutId: createdWorkouts[3].id, name: "Rowing Intervals", category: "cardio" as const, sets: 8, reps: null, weight: null, duration: 35, distance: 4.0, notes: "500m on, 1 min off", orderIndex: 0 },

    { workoutId: createdWorkouts[4].id, name: "Sun Salutations", category: "flexibility" as const, sets: null, reps: 5, weight: null, duration: 10, distance: null, notes: null, orderIndex: 0 },
    { workoutId: createdWorkouts[4].id, name: "Pigeon Pose", category: "flexibility" as const, sets: null, reps: null, weight: null, duration: 5, distance: null, notes: "Hold each side for 2.5 min", orderIndex: 1 },
    { workoutId: createdWorkouts[4].id, name: "Shoulder Dislocations", category: "flexibility" as const, sets: 3, reps: 15, weight: null, duration: null, distance: null, notes: "With resistance band", orderIndex: 2 },
  ];

  await db.insert(exercises).values(seedExercises);

  console.log("Database seeded with sample workouts");
}
