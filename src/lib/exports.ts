"use client";

import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } from "docx";
import { saveAs } from "file-saver";
import type { TestCase } from "@/types";
import { format } from "date-fns";

const formatDate = (date: any) => {
    if (!date) return 'N/A';
    try {
        return format(date.toDate(), 'PPP p');
    } catch {
        return 'Invalid Date';
    }
}

export const exportToPDF = (testCases: TestCase[]) => {
  const doc = new jsPDF();
  doc.text("Test Cases Report", 14, 16);
  
  const tableData = testCases.map(tc => [
    tc.id,
    tc.title,
    tc.priority,
    tc.status,
    formatDate(tc.updatedAt),
  ]);

  autoTable(doc, {
    head: [['ID', 'Title', 'Priority', 'Status', 'Last Updated']],
    body: tableData,
    startY: 20,
  });

  doc.save("test-cases.pdf");
};

export const exportToXLSX = (testCases: TestCase[]) => {
  const worksheetData = testCases.map(tc => ({
    ID: tc.id,
    Title: tc.title,
    Requirement: tc.requirement,
    Priority: tc.priority,
    Status: tc.status,
    'Created At': formatDate(tc.createdAt),
    'Updated At': formatDate(tc.updatedAt),
    Steps: tc.steps.map(s => `${s.id}: ${s.action} -> ${s.expectedResult}`).join('\n'),
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Test Cases");
  XLSX.writeFile(workbook, "test-cases.xlsx");
};

export const exportToWord = (testCases: TestCase[]) => {
  const formatTestCaseForDocx = (tc: TestCase) => {
    const steps = tc.steps.map(
      (step, index) =>
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph((index + 1).toString())],
              width: { size: 5, type: WidthType.PERCENTAGE },
            }),
            new TableCell({
              children: [new Paragraph(step.action)],
              width: { size: 47.5, type: WidthType.PERCENTAGE },
            }),
            new TableCell({
              children: [new Paragraph(step.expectedResult)],
              width: { size: 47.5, type: WidthType.PERCENTAGE },
            }),
          ],
        }),
    );

    return [
      new Paragraph({
        children: [new TextRun({ text: `Test Case: ${tc.title}`, bold: true, size: 28 })],
        spacing: { after: 200 },
      }),
      new Paragraph(`ID: ${tc.id}`),
      new Paragraph(`Priority: ${tc.priority}`),
      new Paragraph(`Status: ${tc.status}`),
      new Paragraph(`Last Updated: ${formatDate(tc.updatedAt)}`),
      new Paragraph({ text: "Steps:", spacing: { before: 200, after: 100 } }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph('Step')] }),
              new TableCell({ children: [new Paragraph('Action')] }),
              new TableCell({ children: [new Paragraph('Expected Result')] }),
            ],
            tableHeader: true,
          }),
          ...steps,
        ],
      }),
      new Paragraph({ text: '', spacing: { after: 400 } }),
    ];
  };

  const doc = new Document({
    sections: [{
      children: testCases.flatMap(formatTestCaseForDocx),
    }],
  });

  Packer.toBlob(doc).then(blob => {
    saveAs(blob, "test-cases.docx");
  });
};

export const exportToJSON = (testCases: TestCase[]) => {
    const serializableTestCases = testCases.map(tc => ({
        ...tc,
        createdAt: tc.createdAt ? tc.createdAt.toDate().toISOString() : null,
        updatedAt: tc.updatedAt ? tc.updatedAt.toDate().toISOString() : null,
    }));
    const dataStr = JSON.stringify(serializableTestCases, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    saveAs(blob, "test-cases.json");
};
