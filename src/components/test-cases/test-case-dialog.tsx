"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TestCaseForm } from "./test-case-form";
import type { TestCase } from "@/types";

interface TestCaseDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  testCase: TestCase | null;
}

export function TestCaseDialog({ isOpen, setIsOpen, testCase }: TestCaseDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{testCase ? "Edit Test Case" : "Create New Test Case"}</DialogTitle>
          <DialogDescription>
            {testCase ? "Modify the details of the existing test case." : "Fill in the details for the new test case."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          <TestCaseForm
            testCaseToEdit={testCase}
            onFinished={() => setIsOpen(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
