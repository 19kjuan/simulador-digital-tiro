"use client";

import { useCallback } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useBreathingSimulation } from '@/hooks/use-breathing-simulation';
import type { Session, Shot } from '@/lib/types';
import TargetArea from './target-area';
import MetricsPanel from './metrics-panel';
import AnalysisPanel from './analysis-panel';
import { Separator } from './ui/separator';
import { Target } from 'lucide-react';

const initialSession: Session = {
  shots: [],
  notes: '',
};

export default function Dashboard() {
  const [session, setSession] = useLocalStorage<Session>('shooting-session', initialSession);
  const breathingControl = useBreathingSimulation();

  const addShot = useCallback((newShot: Omit<Shot, 'id' | 'timestamp'>) => {
    setSession(prev => ({
      ...prev,
      shots: [
        ...prev.shots,
        {
          ...newShot,
          id: (prev.shots[prev.shots.length - 1]?.id || 0) + 1,
          timestamp: Date.now(),
        },
      ],
    }));
  }, [setSession]);

  const resetSession = useCallback(() => {
    setSession(initialSession);
  }, [setSession]);
  
  const updateNotes = useCallback((notes: string) => {
    setSession(prev => ({ ...prev, notes }));
  }, [setSession]);

  return (
    <div>
      <header className="p-4 border-b">
        <div className="container mx-auto flex items-center gap-2">
            <Target className="text-primary" />
            <h1 className="text-2xl font-bold">Polígono de Tiro Digital TargetPro</h1>
        </div>
      </header>
      <div className="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2">
          <TargetArea addShot={addShot} shots={session.shots} breathingControl={breathingControl} />
        </div>
        <div className="space-y-6">
          <MetricsPanel session={session} breathingControl={breathingControl} resetSession={resetSession} />
          <AnalysisPanel session={session} breathingControl={breathingControl} updateNotes={updateNotes} />
        </div>
      </div>
    </div>
  );
}
