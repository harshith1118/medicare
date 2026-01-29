import { config } from 'dotenv';
config();

import '@/ai/flows/generate-compliance-reports.ts';
import '@/ai/flows/generate-test-cases-from-requirements.ts';
import '@/ai/flows/modify-test-cases-with-natural-language.ts';