'use server';
/**
 * @fileOverview An AI agent that modifies existing test cases based on natural language instructions.
 *
 * - modifyTestCasesWithNaturalLanguage - A function that handles the test case modification process.
 * - ModifyTestCasesInput - The input type for the modifyTestCasesWithNaturalLanguage function.
 * - ModifyTestCasesOutput - The return type for the modifyTestCasesWithNaturalLanguage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModifyTestCasesInputSchema = z.object({
  testCase: z.string().describe('The original test case as a JSON string.'),
  instruction: z.string().describe('Natural language instruction for modifying the test case.'),
});
export type ModifyTestCasesInput = z.infer<typeof ModifyTestCasesInputSchema>;

const ModifyTestCasesOutputSchema = z.object({
  modifiedTestCase: z.string().describe('The modified test case as a JSON string.'),
});
export type ModifyTestCasesOutput = z.infer<typeof ModifyTestCasesOutputSchema>;

export async function modifyTestCasesWithNaturalLanguage(
  input: ModifyTestCasesInput
): Promise<ModifyTestCasesOutput> {
  return modifyTestCasesWithNaturalLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'modifyTestCasesWithNaturalLanguagePrompt',
  input: {schema: ModifyTestCasesInputSchema},
  output: {schema: ModifyTestCasesOutputSchema},
  prompt: `You are an expert test case modifier. You will receive an existing test case and a natural language instruction for modifying it.\nYour task is to apply the instruction to the test case and return the modified test case as a valid JSON string.\n
Original Test Case:\n{{{testCase}}}\n
Instruction:\n{{{instruction}}}\n
Modified Test Case (JSON string):`,
});

const modifyTestCasesWithNaturalLanguageFlow = ai.defineFlow(
  {
    name: 'modifyTestCasesWithNaturalLanguageFlow',
    inputSchema: ModifyTestCasesInputSchema,
    outputSchema: ModifyTestCasesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
