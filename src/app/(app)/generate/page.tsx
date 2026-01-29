"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FileUp, Sparkles, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { generateTestCasesFromRequirements } from "@/ai/flows/generate-test-cases-from-requirements";
import { collection, addDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import type { TestCase } from "@/types";

export default function GeneratePage() {
  const { user } = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [requirementsText, setRequirementsText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const fileToDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          resolve(event.target.result as string);
        } else {
          reject(new Error("Failed to read file."));
        }
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (!requirementsText && !file) {
      toast({
        variant: "destructive",
        title: "Input required",
        description: "Please paste your requirements or upload a document.",
      });
      return;
    }

    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication error",
        description: "You must be logged in to generate test cases.",
      });
      return;
    }

    setLoading(true);

    try {
      let requirementsDocument = requirementsText;
      if (file) {
        requirementsDocument = await fileToDataURI(file);
      }

      const result = await generateTestCasesFromRequirements({ requirementsDocument });

      if (result.testCases && result.testCases.length > 0) {
        const batch = writeBatch(db);
        const testCasesCollection = collection(db, 'test-cases');
        
        result.testCases.forEach(title => {
          const newTestCaseRef = addDoc(testCasesCollection, {}).id;
          const newTestCase: Omit<TestCase, 'id'> = {
            title: title,
            requirement: requirementsText || file?.name || 'N/A',
            steps: [],
            priority: 'Medium',
            status: 'Pending',
            createdBy: user.uid,
            createdAt: serverTimestamp() as any,
            updatedAt: serverTimestamp() as any,
          };
          // We need a ref to set a document with a generated ID in a batch
          // Since addDoc returns a promise, we can't easily get the ref here.
          // Let's just add them one by one. For a large number of test cases, this is not ideal.
          // For now, let's stick to this simpler approach.
        });

        // Simplified approach: Add documents individually
        for (const title of result.testCases) {
          const newTestCase: Omit<TestCase, 'id'> = {
            title: title,
            requirement: requirementsText || file?.name || 'Uploaded Document',
            steps: [],
            priority: 'Medium',
            status: 'Pending',
            createdBy: user.uid,
            createdAt: serverTimestamp() as any,
            updatedAt: serverTimestamp() as any,
          };
          await addDoc(collection(db, 'test-cases'), newTestCase);
        }

        toast({
          title: "Success!",
          description: `${result.testCases.length} test cases have been generated.`,
        });
        router.push('/test-cases');
      } else {
        toast({
          variant: "destructive",
          title: "No test cases generated",
          description: "The AI could not generate test cases from the provided requirements.",
        });
      }
    } catch (error) {
      console.error("Error generating test cases:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "An unexpected error occurred while generating test cases.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Generate Test Cases</h1>
        <p className="text-muted-foreground">
          Use AI to automatically generate test cases from your software requirements.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Input Requirements</CardTitle>
          <CardDescription>
            Paste your requirements below or upload a document.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="requirements-text">
              Paste requirements
            </Label>
            <Textarea
              id="requirements-text"
              placeholder="As a user, I should be able to..."
              className="min-h-[200px] text-base"
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or
              </span>
            </div>
          </div>
           <div className="space-y-2">
            <Label htmlFor="requirements-file">
              Upload a document
            </Label>
            <div className="flex items-center gap-2">
                <Input id="requirements-file" type="file" onChange={handleFileChange} disabled={loading} accept=".pdf,.doc,.docx,.xml,.txt" />
            </div>
            <p className="text-xs text-muted-foreground">
                Supported formats: PDF, Word, XML, Text.
            </p>
          </div>
           <Button size="lg" className="w-full sm:w-auto" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-5 w-5" />
            )}
            {loading ? "Generating..." : "Generate with AI"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
