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
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { Loader2 } from "lucide-react";

const adoSettingsSchema = z.object({
  organization: z.string().min(1, "Organization is required."),
  project: z.string().min(1, "Project is required."),
  pat: z.string().min(1, "Personal Access Token is required."),
});

type AdoSettingsForm = z.infer<typeof adoSettingsSchema>;

export function AdoIntegrationCard() {
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const form = useForm<AdoSettingsForm>({
    resolver: zodResolver(adoSettingsSchema),
    defaultValues: {
      organization: "",
      project: "",
      pat: "",
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      if (!user || !db) return;
      setFetching(true);
      try {
        const settingsDocRef = doc(db, "user_settings", user.uid);
        const docSnap = await getDoc(settingsDocRef);
        if (docSnap.exists() && docSnap.data().ado) {
          form.reset(docSnap.data().ado);
        }
      } catch (error) {
        console.error("Error fetching ADO settings:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not fetch Azure DevOps settings.",
        });
      } finally {
        setFetching(false);
      }
    }
    fetchSettings();
  }, [user, form, toast, db]);

  const onSubmit = async (data: AdoSettingsForm) => {
    if (!user || !db) return;
    setLoading(true);
    try {
      const settingsDocRef = doc(db, "user_settings", user.uid);
      await setDoc(settingsDocRef, { ado: data }, { merge: true });
      toast({
        title: "Success!",
        description: "Azure DevOps settings saved successfully.",
      });
    } catch (error) {
      console.error("Error saving ADO settings:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save Azure DevOps settings.",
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
            <CardTitle>Azure DevOps Integration</CardTitle>
            <CardDescription>Export test cases as work items to Azure DevOps.</CardDescription>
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
                  name="organization"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization</FormLabel>
                      <FormControl>
                        <Input placeholder="your-organization" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="project"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project</FormLabel>
                      <FormControl>
                        <Input placeholder="Your-Project" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Personal Access Token (PAT)</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Enter your PAT" {...field} />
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
              Save Azure DevOps Settings
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
