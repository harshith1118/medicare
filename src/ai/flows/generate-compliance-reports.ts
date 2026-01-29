'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating compliance reports from test cases,
 * providing detailed healthcare standards analysis (FDA, ISO 13485, GDPR, HIPAA, IEC 62304).
 *
 * @exports generateComplianceReport - An async function that generates a compliance report.
 * @exports GenerateComplianceReportInput - The input type for the generateComplianceReport function.
 * @exports GenerateComplianceReportOutput - The output type for the generateComplianceReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateComplianceReportInputSchema = z.object({
  testCases: z.string().describe('A JSON string containing an array of test cases.'),
  standards:
    z
      .array(z.string())
      .describe('An array of healthcare standards to analyze compliance against.'),
});

export type GenerateComplianceReportInput = z.infer<
  typeof GenerateComplianceReportInputSchema
>;

const GenerateComplianceReportOutputSchema = z.object({
  report: z.string().describe('A detailed compliance report in markdown format.'),
});

export type GenerateComplianceReportOutput = z.infer<
  typeof GenerateComplianceReportOutputSchema
>;

export async function generateComplianceReport(
  input: GenerateComplianceReportInput
): Promise<GenerateComplianceReportOutput> {
  return generateComplianceReportFlow(input);
}

const complianceReportPrompt = ai.definePrompt({
  name: 'complianceReportPrompt',
  input: {schema: GenerateComplianceReportInputSchema},
  output: {schema: GenerateComplianceReportOutputSchema},
  prompt: `You are an expert compliance analyst for healthcare software.

You will receive a list of test cases and a list of healthcare standards. Your task is to analyze the test cases against the standards and generate a detailed compliance report in markdown format.

Test Cases: {{{testCases}}}

Healthcare Standards: {{{standards}}}

Report:
`,
});

const generateComplianceReportFlow = ai.defineFlow(
  {
    name: 'generateComplianceReportFlow',
    inputSchema: GenerateComplianceReportInputSchema,
    outputSchema: GenerateComplianceReportOutputSchema,
  },
  async input => {
    const {output} = await complianceReportPrompt(input);
    return output!;
  }
);
