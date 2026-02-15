import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { Plus, Trash2, GripVertical, Save } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { WORKOUT_TYPES, EXERCISE_CATEGORIES } from "@/lib/constants";

const exerciseFormSchema = z.object({
  name: z.string().min(1, "Required"),
  category: z.enum(["push", "pull", "legs", "core", "cardio", "flexibility", "other"]).default("other"),
  sets: z.coerce.number().int().positive().optional().or(z.literal("")),
  reps: z.coerce.number().int().positive().optional().or(z.literal("")),
  weight: z.coerce.number().positive().optional().or(z.literal("")),
  duration: z.coerce.number().int().positive().optional().or(z.literal("")),
  distance: z.coerce.number().positive().optional().or(z.literal("")),
  notes: z.string().optional(),
});

const workoutFormSchema = z.object({
  name: z.string().min(1, "Give your workout a name"),
  type: z.enum(["strength", "cardio", "flexibility", "mixed"]),
  date: z.string().min(1, "Select a date"),
  duration: z.coerce.number().int().positive().optional().or(z.literal("")),
  caloriesBurned: z.coerce.number().int().positive().optional().or(z.literal("")),
  notes: z.string().optional(),
  exercises: z.array(exerciseFormSchema).min(1, "Add at least one exercise"),
});

type WorkoutFormValues = z.infer<typeof workoutFormSchema>;

export default function LogWorkout() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: {
      name: "",
      type: "strength",
      date: new Date().toISOString().slice(0, 16),
      duration: "",
      caloriesBurned: "",
      notes: "",
      exercises: [
        { name: "", category: "other", sets: "", reps: "", weight: "", duration: "", distance: "", notes: "" },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "exercises",
  });

  const mutation = useMutation({
    mutationFn: async (values: WorkoutFormValues) => {
      const payload = {
        workout: {
          name: values.name,
          type: values.type,
          date: new Date(values.date).toISOString(),
          duration: values.duration || null,
          caloriesBurned: values.caloriesBurned || null,
          notes: values.notes || null,
        },
        exercises: values.exercises.map((ex, idx) => ({
          name: ex.name,
          category: ex.category,
          sets: ex.sets || null,
          reps: ex.reps || null,
          weight: ex.weight || null,
          duration: ex.duration || null,
          distance: ex.distance || null,
          notes: ex.notes || null,
          orderIndex: idx,
        })),
      };
      const res = await apiRequest("POST", "/api/workouts", payload);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Workout logged", description: "Your workout has been saved." });
      navigate(`/workouts/${data.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const selectedType = form.watch("type");

  return (
    <>
    <Helmet>
      <title>Log Workout - FitLog</title>
      <meta name="description" content="Log a new workout session with exercises, sets, reps, weight, distance, and duration tracking." />
    </Helmet>
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-log-title">Log Workout</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Record your exercises and track your progress
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Workout Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Morning Run, Push Day..." {...field} data-testid="input-workout-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-workout-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {WORKOUT_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date & Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} data-testid="input-workout-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (min)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="45" {...field} data-testid="input-workout-duration" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="caloriesBurned"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Calories</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="300" {...field} data-testid="input-workout-calories" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea placeholder="How did it feel? Any PRs?" className="resize-none" {...field} data-testid="input-workout-notes" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold">Exercises</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({ name: "", category: "other", sets: "", reps: "", weight: "", duration: "", distance: "", notes: "" })
              }
              data-testid="button-add-exercise"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Exercise
            </Button>
          </div>

          {form.formState.errors.exercises?.root && (
            <p className="text-sm text-destructive">{form.formState.errors.exercises.root.message}</p>
          )}

          <div className="space-y-3">
            {fields.map((field, index) => (
              <Card key={field.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        Exercise {index + 1}
                      </span>
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove exercise ${index + 1}`}
                        onClick={() => remove(index)}
                        data-testid={`button-remove-exercise-${index}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name={`exercises.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Push-ups, 5K Run..." {...field} data-testid={`input-exercise-name-${index}`} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`exercises.${index}.category`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-exercise-category-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {EXERCISE_CATEGORIES.map((c) => (
                                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {(selectedType === "strength" || selectedType === "mixed") && (
                      <>
                        <FormField
                          control={form.control}
                          name={`exercises.${index}.sets`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sets</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="3" {...field} data-testid={`input-exercise-sets-${index}`} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`exercises.${index}.reps`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reps</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="12" {...field} data-testid={`input-exercise-reps-${index}`} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`exercises.${index}.weight`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Weight (kg)</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.5" placeholder="20" {...field} data-testid={`input-exercise-weight-${index}`} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </>
                    )}
                    {(selectedType === "cardio" || selectedType === "mixed") && (
                      <>
                        <FormField
                          control={form.control}
                          name={`exercises.${index}.duration`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration (min)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="30" {...field} data-testid={`input-exercise-duration-${index}`} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`exercises.${index}.distance`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Distance (km)</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.1" placeholder="5.0" {...field} data-testid={`input-exercise-distance-${index}`} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </>
                    )}
                    {selectedType === "flexibility" && (
                      <FormField
                        control={form.control}
                        name={`exercises.${index}.duration`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hold (sec)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="60" {...field} data-testid={`input-exercise-hold-${index}`} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name={`exercises.${index}.notes`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional notes..." {...field} data-testid={`input-exercise-notes-${index}`} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-workout">
              <Save className="h-4 w-4 mr-1.5" />
              {mutation.isPending ? "Saving..." : "Save Workout"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
    </>
  );
}
