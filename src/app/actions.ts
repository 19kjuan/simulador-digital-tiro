"use server";

import { analyzeShootingPerformance, ShootingPerformanceInput } from "@/ai/flows/performance-analysis-and-recommendations";

export async function getPerformanceAnalysis(input: ShootingPerformanceInput) {
  try {
    const result = await analyzeShootingPerformance(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error getting performance analysis:", error);
    return { success: false, error: "No se pudo obtener el análisis. Por favor, inténtalo de nuevo." };
  }
}
