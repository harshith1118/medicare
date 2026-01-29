"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { doc, setDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import type { TestCase } from "@/types";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";


const testStepSchema = z.object({
  action: z.string().min(1, "Action is required."),
  expectedResult: z.string().min(1, "Expected result is required."),
});

const testCaseSchema = z.object({
  title: z.string().min(1, "Title is required."),
  requirement: z.string().optional(),
  priority: z.enum(["Low", "Medium", "High"]),
  status: z.enum(["Pending", "Pass", "Fail"]),
  steps: z.array(testStepSchema).min(1, "At least one test step is required."),
});

type TestCaseFormValues = z.infer<typeof testCaseSchema>;

interface TestCaseFormProps {
  testCaseToEdit: TestCase | null;
  onFinished: () => void;
}

export function TestCaseForm({ testCaseToEdit, onFinished }: TestCaseFormProps) {
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<TestCaseFormValues>({
    resolver: zodResolver(testCaseSchema),
    defaultValues: {
      title: "",
      requirement: "",
      priority: "Medium",
      status: "Pending",
      steps: [{ action: "", expectedResult: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "steps",
  });

  useEffect(() => {
    if (testCaseToEdit) {
      form.reset({
        title: testCaseToEdit.title,
        requirement: testCaseToEdit.requirement,
        priority: testCaseToEdit.priority,
        status: testCaseToEdit.status,
        steps: testCaseToEdit.steps.map(s => ({ action: s.action, expectedResult: s.expectedResult })),
      });
    } else {
        form.reset({
            title: "",
            requirement: "",
            priority: "Medium",
            status: "Pending",
            steps: [{ action: "", expectedResult: "" }],
        });
    }
  }, [testCaseToEdit, form]);

  const onSubmit = async (data: TestCaseFormValues) => {
    if (!user || !db) {
      toast({ variant: "destructive", title: "Not authenticated" });
      return;
    }

    setLoading(true);

    try {
      if (testCaseToEdit) {
        // Update existing test case
        const testCaseRef = doc(db, "users", user.uid, "testCases", testCaseToEdit.id);
        const updatedData: Partial<TestCase> = {
            ...data,
            steps: data.steps.map((step, index) => ({...step, id: index + 1})),
            updatedAt: serverTimestamp() as any,
        };
        await setDoc(testCaseRef, updatedData, { merge: true });
        toast({ title: "Success", description: "Test case updated successfully." });
      } else {
        // Create new test case
        const newTestCase: Omit<TestCase, 'id'> = {
            ...data,
            userId: user.uid,
            steps: data.steps.map((step, index) => ({...step, id: index + 1})),
            createdAt: serverTimestamp() as any,
            updatedAt: serverTimestamp() as any,
        };
        await addDoc(collection(db, "users", user.uid, "testCases"), newTestCase);
        toast({ title: "Success", description: "Test case created successfully." });
      }
      onFinished();
    } catch (error) {
      console.error("Error saving test case:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save test case.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., User login with valid credentials" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="requirement"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Requirement ID / Description</FormLabel>
              <FormControl>
                <Input placeholder="e.g., REQ-001" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Pass">Pass</SelectItem>
                    <SelectItem value="Fail">Fail</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <div>
            <h3 className="text-lg font-medium mb-2">Test Steps</h3>
            <div className="space-y-4">
                {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <p className="font-semibold">Step {index + 1}</p>
                         <FormField
                            control={form.control}
                            name={`steps.${index}.action`}
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Action</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="e.g., Enter valid username and password" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name={`steps.${index}.expectedResult`}
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Expected Result</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="e.g., User is successfully logged in" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        {fields.length > 1 && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2"
                                onClick={() => remove(index)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                ))}
            </div>
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => append({ action: "", expectedResult: "" })}
                >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Step
            </Button>
            {form.formState.errors.steps && (
                <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.steps.message || form.formState.errors.steps.root?.message}</p>
            )}
        </div>

        <Separator />

        <div className="flex justify-end pt-2">
            <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {testCaseToEdit ? "Save Changes" : "Create Test Case"}
            </Button>
        </div>
      </form>
    </Form>
  );
}
