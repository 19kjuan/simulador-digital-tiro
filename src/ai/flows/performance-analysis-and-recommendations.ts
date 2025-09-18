'use server';
/**
 * @fileOverview This file defines a Genkit flow for analyzing shooting performance data and providing personalized recommendations using AI.
 *
 * - analyzeShootingPerformance - A function that analyzes shooting performance and provides recommendations.
 * - ShootingPerformanceInput - The input type for the analyzeShootingPerformance function.
 * - ShootingPerformanceOutput - The return type for the analyzeShootingPerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ShootingPerformanceInputSchema = z.object({
  shotAccuracy: z.number().describe('The accuracy of the shots, represented as a percentage.'),
  reactionTime: z.number().describe('The average reaction time in milliseconds.'),
  breathingControl: z.number().describe('A score representing the stability of breathing during shooting, higher is better.'),
  shotPlacementHeatmap: z.string().describe('A data URI containing the heatmap of shot placements on the target. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'),
  sessionNotes: z.string().optional().describe('Any notes the user took during the session.'),
});
export type ShootingPerformanceInput = z.infer<typeof ShootingPerformanceInputSchema>;

const ShootingPerformanceOutputSchema = z.object({
  analysisSummary: z.string().describe('A summary of the shooting performance analysis.'),
  recommendations: z.array(z.string()).describe('A list of personalized recommendations for improvement.'),
});
export type ShootingPerformanceOutput = z.infer<typeof ShootingPerformanceOutputSchema>;

export async function analyzeShootingPerformance(input: ShootingPerformanceInput): Promise<ShootingPerformanceOutput> {
  return analyzeShootingPerformanceFlow(input);
}

const performanceAnalysisPrompt = ai.definePrompt({
  name: 'performanceAnalysisPrompt',
  input: {schema: ShootingPerformanceInputSchema},
  output: {schema: ShootingPerformanceOutputSchema},
  prompt: `You are an expert shooting coach, analyzing shooting performance data and providing personalized recommendations.

  Analyze the following shooting performance data:

  Shot Accuracy: {{shotAccuracy}}%
  Reaction Time: {{reactionTime}}ms
  Breathing Control: {{breathingControl}}
  Shot Placement Heatmap: {{media url=shotPlacementHeatmap}}
  Session Notes: {{sessionNotes}}

  Provide a summary of the analysis and a list of personalized recommendations for improvement.
  Format the recommendations as a bulleted list.
  Be concise and specific.
  The summary should highlight the strengths and weaknesses.
  The recommendations should be actionable.
  Always be positive and encouraging.
`,
});

const analyzeShootingPerformanceFlow = ai.defineFlow(
  {
    name: 'analyzeShootingPerformanceFlow',
    inputSchema: ShootingPerformanceInputSchema,
    outputSchema: ShootingPerformanceOutputSchema,
  },
  async input => {
    const {output} = await performanceAnalysisPrompt(input);
    return output!;
  }
);
