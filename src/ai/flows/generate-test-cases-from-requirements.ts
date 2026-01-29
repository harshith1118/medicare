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

const GenerateTestCasesFromRequirementsOutputSchema = z.object({
  testCases: z.array(z.string()).describe('An array of test cases generated from the requirements document.'),
});
export type GenerateTestCasesFromRequirementsOutput = z.infer<typeof GenerateTestCasesFromRequirementsOutputSchema>;

export async function generateTestCasesFromRequirements(input: GenerateTestCasesFromRequirementsInput): Promise<GenerateTestCasesFromRequirementsOutput> {
  return generateTestCasesFromRequirementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTestCasesFromRequirementsPrompt',
  input: {schema: GenerateTestCasesFromRequirementsInputSchema},
  output: {schema: GenerateTestCasesFromRequirementsOutputSchema},
  prompt: `You are an expert test case generator for healthcare software.\n\nYou will receive a software requirements document, and you will generate test cases for it, ensuring that the generated test cases consider healthcare compliance standards like FDA, ISO 13485, GDPR, HIPAA, and IEC 62304.\n\nRequirements Document: {{{requirementsDocument}}}`,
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
