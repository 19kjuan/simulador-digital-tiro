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
  shotAccuracy: z.number().describe('La precisión de los disparos, representada como un porcentaje.'),
  reactionTime: z.number().describe('Para armas de fuego, el tiempo de reacción promedio en milisegundos. Para tiro con arco, esto representa el tiempo promedio de mantenimiento.'),
  breathingControl: z.number().describe('Una puntuación que representa la estabilidad de la respiración durante el disparo, donde más alto es mejor.'),
  shotPlacementHeatmap: z.string().describe('Un URI de datos que contiene el mapa de calor de las ubicaciones de los disparos en el objetivo. Formato esperado: \'data:<mimetype>;base64,<encoded_data>\'.'),
  sessionNotes: z.string().optional().describe('Cualquier nota que el usuario haya tomado durante la sesión.'),
});
export type ShootingPerformanceInput = z.infer<typeof ShootingPerformanceInputSchema>;

const ShootingPerformanceOutputSchema = z.object({
  analysisSummary: z.string().describe('Un resumen del análisis de rendimiento de tiro.'),
  recommendations: z.array(z.string()).describe('Una lista de recomendaciones personalizadas para mejorar.'),
});
export type ShootingPerformanceOutput = z.infer<typeof ShootingPerformanceOutputSchema>;

export async function analyzeShootingPerformance(input: ShootingPerformanceInput): Promise<ShootingPerformanceOutput> {
  return analyzeShootingPerformanceFlow(input);
}

const performanceAnalysisPrompt = ai.definePrompt({
  name: 'performanceAnalysisPrompt',
  input: {schema: ShootingPerformanceInputSchema},
  output: {schema: ShootingPerformanceOutputSchema},
  prompt: `Eres un entrenador de tiro experto, que ofrece recomendaciones personalizadas para armas de fuego y tiro con arco. El usuario está usando un simulador.

  Analiza los siguientes datos de rendimiento. Ten en cuenta que para el tiro con arco, "reactionTime" es en realidad "holdTime" (tiempo de mantenimiento).

  Precisión de Disparo: {{shotAccuracy}}%
  Tiempo de Reacción/Mantenimiento: {{reactionTime}}ms
  Control de la Respiración: {{breathingControl}}
  Mapa de Calor de Colocación de Disparos: {{media url=shotPlacementHeatmap}}
  Notas de la Sesión: {{sessionNotes}}

  Proporciona un resumen del análisis y una lista de recomendaciones personalizadas para mejorar.
  Basándote en el contexto (como notas o tiempo de mantenimiento), determina si el usuario está practicando tiro con arco o con arma de fuego y adapta tus consejos.
  Un tiempo de mantenimiento largo (p. ej., > 1000 ms) generalmente implica tiro con arco.
  Formatea las recomendaciones como una lista con viñetas.
  Sé conciso y específico.
  El resumen debe destacar las fortalezas y debilidades.
  Las recomendaciones deben ser accionables.
  Sé siempre positivo y alentador.
  Responde siempre en español.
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
