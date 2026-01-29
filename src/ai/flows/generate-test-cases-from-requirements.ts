'use server';
/**
 * @fileOverview Generates test cases from software requirements, incorporating healthcare compliance standards.
 *
 * - generateTestCasesFromRequirements - A function that handles the test case generation process.
 * - GenerateTestCasesFromRequirementsInput - The input type for the generateTestCasesFromRequirements function.
 * - GenerateTestCasesFromRequirementsOutput - The return type for the generateTestCasesFromRequirements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTestCasesFromRequirementsInputSchema = z.object({
  requirementsDocument: z
    .string()
    .describe("A software requirements document.  Can be a text document, or the data URI of a document (PDF, Word, etc.) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateTestCasesFromRequirementsInput = z.infer<typeof GenerateTestCasesFromRequirementsInputSchema>;

const TestCaseSchema = z.object({
  title: z.string().describe("The title of the test case."),
  priority: z.enum(["Low", "Medium", "High"]).describe("The priority of the test case."),
  steps: z.array(z.object({
    action: z.string().describe("The action to be performed in this step."),
    expectedResult: z.string().describe("The expected result of the action."),
  })).describe("The steps involved in the test case."),
});

const GenerateTestCasesFromRequirementsOutputSchema = z.object({
  testCases: z.array(TestCaseSchema).describe('An array of test cases generated from the requirements document.'),
});

export type GenerateTestCasesFromRequirementsOutput = z.infer<typeof GenerateTestCasesFromRequirementsOutputSchema>;

export async function generateTestCasesFromRequirements(input: GenerateTestCasesFromRequirementsInput): Promise<GenerateTestCasesFromRequirementsOutput> {
  return generateTestCasesFromRequirementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTestCasesFromRequirementsPrompt',
  input: {schema: GenerateTestCasesFromRequirementsInputSchema},
  output: {schema: GenerateTestCasesFromRequirementsOutputSchema},
  prompt: `You are an expert test case generator for healthcare software.\n\nYou will receive a software requirements document, and you will generate a structured list of test cases for it. Each test case must include a title, priority (Low, Medium, or High), and a series of steps with actions and expected results.\n\nEnsure that the generated test cases consider healthcare compliance standards like FDA, ISO 13485, GDPR, HIPAA, and IEC 62304.\n\nRequirements Document: {{{requirementsDocument}}}`,
});

const generateTestCasesFromRequirementsFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFromRequirementsFlow',
    inputSchema: GenerateTestCasesFromRequirementsInputSchema,
    outputSchema: GenerateTestCasesFromRequirementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
