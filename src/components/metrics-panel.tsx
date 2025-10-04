"use client";

import type { FC } from 'react';
import type { Session } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Gauge, Clock, HeartPulse, Target } from 'lucide-react';

interface MetricsPanelProps {
  session: Session;
  breathingControl: number;
  resetSession: () => void;
}

const StatCard: FC<{ icon: React.ReactNode; title: string; value: string; unit?: string }> = ({ icon, title, value, unit }) => (
  <Card className="bg-background/50">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground">{unit}</p>
    </CardContent>
  </Card>
);

const MetricsPanel: FC<MetricsPanelProps> = ({ session, breathingControl, resetSession }) => {
  const { shots } = session;

  const avgAccuracy = shots.length > 0 ? shots.reduce((acc, shot) => acc + shot.accuracy, 0) / shots.length : 0;
  const avgHoldTime = shots.length > 0 ? shots.reduce((acc, shot) => acc + shot.reactionTime, 0) / shots.length : 0;

  return (
    <div className="space-y-4 h-full flex flex-col">
      <Card>
        <CardHeader>
          <CardTitle>Métricas en Vivo</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <StatCard icon={<Target className="h-4 w-4 text-muted-foreground" />} title="Flechas" value={String(shots.length)} />
          <StatCard icon={<HeartPulse className="h-4 w-4 text-muted-foreground" />} title="Respiración" value={breathingControl.toFixed(1)} unit="Puntuación" />
          <StatCard icon={<Gauge className="h-4 w-4 text-muted-foreground" />} title="Precisión Prom." value={avgAccuracy.toFixed(1)} unit="%" />
          <StatCard icon={<Clock className="h-4 w-4 text-muted-foreground" />} title="Mant. Prom." value={avgHoldTime.toFixed(0)} unit="ms" />
        </CardContent>
      </Card>
      
      <Card className="flex-grow flex flex-col">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Historial de Tiros</CardTitle>
          <Button variant="ghost" size="icon" onClick={resetSession}>
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Reiniciar Sesión</span>
          </Button>
        </CardHeader>
        <CardContent className="flex-grow relative">
          <ScrollArea className="absolute inset-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">#</TableHead>
                  <TableHead>Precisión</TableHead>
                  <TableHead className="text-right">Mant.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shots.length > 0 ? (
                  shots.map((shot) => (
                    <TableRow key={shot.id}>
                      <TableCell>{shot.id}</TableCell>
                      <TableCell>{shot.accuracy.toFixed(1)}%</TableCell>
                      <TableCell className="text-right">{shot.reactionTime.toFixed(0)} ms</TableCell>
                    </TableRow>
                  )).reverse()
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">Aún no hay disparos.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default MetricsPanel;
