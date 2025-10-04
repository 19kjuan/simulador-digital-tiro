"use client";

import React, { useState, useTransition } from 'react';
import type { Session } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { getPerformanceAnalysis } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, Loader2 } from 'lucide-react';
import type { ShootingPerformanceOutput } from '@/ai/flows/performance-analysis-and-recommendations';

interface AnalysisPanelProps {
  session: Session;
  breathingControl: number;
  updateNotes: (notes: string) => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ session, breathingControl, updateNotes }) => {
  const [isPending, startTransition] = useTransition();
  const [analysis, setAnalysis] = useState<ShootingPerformanceOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = () => {
    if (session.shots.length === 0) {
      toast({
        title: 'Datos Insuficientes',
        description: 'Realiza al menos un disparo para obtener un análisis de rendimiento.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      setAnalysis(null);
      const heatmap = await generateHeatmapDataUrl();
      if (!heatmap) {
        toast({ title: 'Error', description: 'No se pudo generar el mapa de calor.', variant: 'destructive' });
        return;
      }
      
      const shotAccuracy = session.shots.reduce((acc, s) => acc + s.accuracy, 0) / session.shots.length;
      const reactionTime = session.shots.reduce((acc, s) => acc + s.reactionTime, 0) / session.shots.length;

      const result = await getPerformanceAnalysis({
        shotAccuracy,
        reactionTime,
        breathingControl,
        shotPlacementHeatmap: heatmap,
        sessionNotes: session.notes,
      });

      if (result.success && result.data) {
        setAnalysis(result.data);
      } else {
        toast({ title: 'Análisis Fallido', description: result.error, variant: 'destructive' });
      }
    });
  };

  const generateHeatmapDataUrl = async (): Promise<string> => {
    const targetElement = document.getElementById('target-svg');
    if (!targetElement) return '';
    const size = targetElement.getBoundingClientRect().width || 200;
    
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const center = size / 2;
    ctx.strokeStyle = '#CCCCCC';
    ctx.lineWidth = 1;
    [0.8, 0.6, 0.4, 0.2].forEach(r => {
      ctx.beginPath();
      ctx.arc(center, center, center * r, 0, 2 * Math.PI);
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
    session.shots.forEach(shot => {
        const canvasX = center + shot.x * center;
        const canvasY = center + shot.y * center;
        ctx.beginPath();
        ctx.arc(canvasX, canvasY, size * 0.02, 0, 2 * Math.PI);
        ctx.fill();
    });

    return canvas.toDataURL('image/png');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Análisis de Rendimiento</CardTitle>
        <CardDescription>Obtén feedback de la IA sobre tu sesión.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Añade notas sobre tu sesión..."
          value={session.notes}
          onChange={(e) => updateNotes(e.target.value)}
          className="min-h-[80px]"
        />
        <Button onClick={handleAnalysis} disabled={isPending} className="w-full">
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <BrainCircuit className="mr-2 h-4 w-4" />
          )}
          Analizar Rendimiento
        </Button>
        {analysis && (
          <div className="space-y-4 pt-4 border-t">
            <div>
              <h4 className="font-semibold mb-2">Resumen del Análisis</h4>
              <p className="text-sm text-muted-foreground">{analysis.analysisSummary}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Recomendaciones</h4>
              <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AnalysisPanel;
