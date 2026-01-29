"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge";
import { PlusCircle, MoreHorizontal, Download, Trash2, Edit } from "lucide-react";
import { format } from 'date-fns';
import { useAuth } from "@/hooks/use-auth";
import { useFirestore } from "@/firebase";
import { collection, query, onSnapshot, doc, deleteDoc, orderBy } from "firebase/firestore";
import type { TestCase } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { TestCaseDialog } from "@/components/test-cases/test-case-dialog";
import { useToast } from "@/hooks/use-toast";
import { exportToPDF, exportToXLSX, exportToWord, exportToJSON } from "@/lib/exports";

export default function TestCasesPage() {
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTestCase, setEditingTestCase] = useState<TestCase | null>(null);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const testCasesCollection = collection(db, "users", user.uid, "testCases");
    const q = query(testCasesCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cases = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as TestCase));
      setTestCases(cases);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching test cases:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch test cases.",
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, toast, db]);

  const handleCreateNew = () => {
    setEditingTestCase(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (testCase: TestCase) => {
    setEditingTestCase(testCase);
    setIsDialogOpen(true);
  };

  const handleDelete = async (testCaseId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "testCases", testCaseId));
      toast({
        title: "Success",
        description: "Test case deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting test case: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete test case.",
      });
    }
  };

  const handleDownload = (format: 'pdf' | 'xlsx' | 'docx' | 'json') => {
    if (testCases.length === 0) {
      toast({
        variant: "destructive",
        title: "No data to export",
        description: "There are no test cases to export.",
      });
      return;
    }
    switch (format) {
      case 'pdf':
        exportToPDF(testCases);
        break;
      case 'xlsx':
        exportToXLSX(testCases);
        break;
      case 'docx':
        exportToWord(testCases);
        break;
      case 'json':
        exportToJSON(testCases);
        break;
    }
  };

  return (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
              <h1 className="text-3xl font-bold tracking-tight">Test Cases</h1>
              <p className="text-muted-foreground">
                  Manage, track, and update all your test cases.
              </p>
          </div>
          <div className="flex gap-2">
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                      </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleDownload('pdf')}>PDF</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDownload('xlsx')}>Excel</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDownload('docx')}>Word</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDownload('json')}>JSON</DropdownMenuItem>
                  </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={handleCreateNew}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Create New
              </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Test Cases</CardTitle>
            <CardDescription>
              A list of all test cases in your project.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testCases.length > 0 ? (
                  testCases.map((testCase) => (
                    <TableRow key={testCase.id}>
                      <TableCell className="font-medium">{testCase.id.substring(0, 8)}...</TableCell>
                      <TableCell>{testCase.title}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            testCase.status === "Pass"
                              ? "default"
                              : testCase.status === "Fail"
                              ? "destructive"
                              : "secondary"
                          }
                          className={testCase.status === "Pass" ? "bg-green-600" : ""}
                        >
                          {testCase.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={testCase.priority === 'High' ? 'destructive' : testCase.priority === 'Medium' ? 'secondary' : 'outline'}>
                            {testCase.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{testCase.updatedAt ? format(testCase.updatedAt.toDate(), 'PPP') : 'N/A'}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onSelect={() => handleEdit(testCase)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this test case.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(testCase.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No test cases found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <TestCaseDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        testCase={editingTestCase}
      />
    </>
  );
}
