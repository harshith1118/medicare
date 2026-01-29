"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { Loader2 } from "lucide-react";

const jiraSettingsSchema = z.object({
  baseUrl: z.string().url("Please enter a valid URL."),
  email: z.string().email("Please enter a valid email."),
  apiToken: z.string().min(1, "API Token is required."),
});

type JiraSettingsForm = z.infer<typeof jiraSettingsSchema>;

export function JiraIntegrationCard() {
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const form = useForm<JiraSettingsForm>({
    resolver: zodResolver(jiraSettingsSchema),
    defaultValues: {
      baseUrl: "",
      email: "",
      apiToken: "",
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      if (!user || !db) return;
      setFetching(true);
      try {
        const settingsDocRef = doc(db, "user_settings", user.uid);
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists() && docSnap.data().jira) {
          form.reset(docSnap.data().jira);
        }
      } catch (error) {
        console.error("Error fetching Jira settings:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not fetch Jira settings.",
        });
      } finally {
        setFetching(false);
      }
    }
    fetchSettings();
  }, [user, form, toast, db]);

  const onSubmit = async (data: JiraSettingsForm) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      const settingsDocRef = doc(db, "user_settings", user.uid);
      await setDoc(settingsDocRef, { jira: data }, { merge: true });
      toast({
        title: "Success!",
        description: "Jira settings saved successfully.",
      });
    } catch (error) {
      console.error("Error saving Jira settings:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save Jira settings.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Jira Integration</CardTitle>
            <CardDescription>Export test cases as issues to your Jira projects.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {fetching ? (
              <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <>
                <FormField
                  control={form.control}
                  name="baseUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jira Base URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://yourcompany.atlassian.net" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@company.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="apiToken"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Token</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Enter your API token" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={loading || fetching}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Jira Settings
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
