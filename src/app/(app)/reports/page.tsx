"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { collection, query, where, getDocs } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { generateComplianceReport } from "@/ai/flows/generate-compliance-reports";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MarkdownRenderer } from "@/components/markdown-renderer";

const standards = [
    { id: 'fda', label: 'FDA' },
    { id: 'iso', label: 'ISO 13485' },
    { id: 'gdpr', label: 'GDPR' },
    { id: 'hipaa', label: 'HIPAA' },
    { id: 'iec', label: 'IEC 62304' },
] as const;

type StandardId = typeof standards[number]['id'];

export default function ReportsPage() {
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [selectedStandards, setSelectedStandards] = useState<Set<StandardId>>(new Set());
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const handleCheckboxChange = (standardId: StandardId, checked: boolean) => {
    setSelectedStandards(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(standardId);
      } else {
        newSet.delete(standardId);
      }
      return newSet;
    });
  };

  const handleGenerateReport = async () => {
    if (selectedStandards.size === 0) {
      toast({
        variant: "destructive",
        title: "No standards selected",
        description: "Please select at least one healthcare standard to generate a report.",
      });
      return;
    }

    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication error",
        description: "You must be logged in to generate reports.",
      });
      return;
    }

    setLoading(true);
    try {
      const testCasesCol = collection(db, "test-cases");
      const q = query(testCasesCol, where("createdBy", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const testCases = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (testCases.length === 0) {
        toast({
          variant: "destructive",
          title: "No test cases found",
          description: "You need at least one test case to generate a compliance report.",
        });
        setLoading(false);
        return;
      }

      const result = await generateComplianceReport({
        testCases: JSON.stringify(testCases),
        standards: Array.from(selectedStandards),
      });

      setReport(result.report);
      setIsReportOpen(true);
    } catch (error) {
      console.error("Error generating compliance report:", error);
      toast({
        variant: "destructive",
        title: "Report Generation Failed",
        description: "An unexpected error occurred while generating the report.",
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Compliance Reports</h1>
        <p className="text-muted-foreground">
          Generate detailed compliance reports for your test cases against healthcare standards.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate New Report</CardTitle>
          <CardDescription>
            Select the standards to include in the analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="space-y-2">
            <Label className="font-medium">Healthcare Standards</Label>
            <div className="grid grid-cols-2 gap-4 rounded-lg border p-4 sm:grid-cols-3 md:grid-cols-4">
                {standards.map(standard => (
                    <div key={standard.id} className="flex items-center space-x-2">
                        <Checkbox 
                          id={standard.id}
                          onCheckedChange={(checked) => handleCheckboxChange(standard.id, !!checked)}
                          checked={selectedStandards.has(standard.id)}
                        />
                        <Label htmlFor={standard.id} className="text-sm font-normal">
                        {standard.label}
                        </Label>
                    </div>
                ))}
            </div>
           </div>

           <Button size="lg" onClick={handleGenerateReport} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <FileText className="mr-2 h-5 w-5" />
            )}
            {loading ? "Generating..." : "Generate Report"}
          </Button>
        </CardContent>
      </Card>
      
      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Compliance Report</DialogTitle>
            <DialogDescription>
              AI-generated analysis based on your selected standards and test cases.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 -mx-6 px-6">
            {report ? <MarkdownRenderer content={report} /> : <p>No report generated.</p>}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
