"use client";

import type { FC, SVGProps } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import type { Shot } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Target as TargetIcon, Timer, Zap } from 'lucide-react';

interface TargetAreaProps {
  addShot: (shot: Omit<Shot, 'id' | 'timestamp'>) => void;
  shots: Shot[];
  breathingControl: number;
}

type PracticeState = 'idle' | 'waiting' | 'ready' | 'cooldown';

const Target: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg id="target-svg" viewBox="0 0 200 200" {...props}>
    <circle cx="100" cy="100" r="100" fill="#FFFFFF" />
    <circle cx="100" cy="100" r="80" fill="#000000" />
    <circle cx="100" cy="100" r="60" fill="#0077C8" />
    <circle cx="100" cy="100" r="40" fill="#EE334E" />
    <circle cx="100" cy="100" r="20" fill="#FFC72C" />
    <path
      d="M100 0 L 100 200 M 0 100 L 200 100"
      stroke="hsla(var(--muted-foreground), 0.1)"
      strokeWidth="1"
    />
  </svg>
);

const ArcherySight: FC<{ position: { x: number; y: number } }> = ({ position }) => (
    <div
      className="absolute pointer-events-none transition-transform duration-100"
      style={{
        left: '50%',
        top: '50%',
        transform: `translate(-50%, -50%) translate(${position.x}px, ${position.y}px)`,
      }}
    >
      <div className="w-2 h-2 bg-red-500 rounded-full border-2 border-white opacity-80"></div>
    </div>
  );

const TargetArea: FC<TargetAreaProps> = ({ addShot, shots, breathingControl }) => {
  const [practiceState, setPracticeState] = useState<PracticeState>('idle');
  const [stimulusTime, setStimulusTime] = useState<number>(0);
  const [holdStartTime, setHoldStartTime] = useState<number>(0);
  const [lastHoldTime, setLastHoldTime] = useState<number | null>(null);
  const [sightPos, setSightPos] = useState({ x: 0, y: 0 });
  const targetRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout>();
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  useEffect(() => {
    const updateSway = () => {
        if (practiceState === 'ready' && targetRef.current) {
            const rect = targetRef.current.getBoundingClientRect();
            const holdDuration = (performance.now() - holdStartTime) / 1000; // in seconds
            const fatigueFactor = 1 + holdDuration / 5; // sway increases the longer you hold
            
            const swayMagnitude = (100 - breathingControl) / 100 * (rect.width * 0.03) * fatigueFactor;
            const time = performance.now();
            const swayX = Math.sin(time / 600) * swayMagnitude;
            const swayY = Math.cos(time / 800) * swayMagnitude;

            setSightPos(prev => ({
                x: prev.x * 0.9 + swayX,
                y: prev.y * 0.9 + swayY
            }));
        }
        animationFrameRef.current = requestAnimationFrame(updateSway);
    };

    if (practiceState === 'ready') {
        animationFrameRef.current = requestAnimationFrame(updateSway);
    } else {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setSightPos({ x: 0, y: 0 });
    }

    return () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
}, [practiceState, breathingControl, holdStartTime]);


  const startPractice = () => {
    setPracticeState('waiting');
    setLastHoldTime(null);
    const waitTime = Math.random() * 2000 + 1000; // 1-3 seconds
    timerRef.current = setTimeout(() => {
      setPracticeState('ready');
      setStimulusTime(performance.now());
    }, waitTime);
  };

  const handleAim = (e: React.MouseEvent) => {
    if (practiceState !== 'ready' || e.button !== 0) return;
    setHoldStartTime(performance.now());
  };

  const handleShot = () => {
    if (practiceState !== 'ready' || !targetRef.current || holdStartTime === 0) return;

    const holdTime = performance.now() - holdStartTime;
    setLastHoldTime(holdTime);

    const rect = targetRef.current.getBoundingClientRect();
    const targetRadius = rect.width / 2;
    
    const x = sightPos.x;
    const y = sightPos.y;

    const distanceFromCenter = Math.sqrt(x * x + y * y);
    const accuracy = Math.max(0, 100 * (1 - distanceFromCenter / targetRadius));

    // For archery, reaction time is less relevant, hold time is more important.
    // We will repurpose the 'reactionTime' field to store hold time.
    addShot({
      x: x / targetRadius,
      y: y / targetRadius,
      distanceFromCenter,
      reactionTime: holdTime, 
      accuracy,
    });
    
    setHoldStartTime(0);
    setPracticeState('cooldown');
    timerRef.current = setTimeout(() => {
      setPracticeState('idle');
    }, 1500);
  };

  const renderStateContent = () => {
    switch (practiceState) {
      case 'waiting':
        return <div className="text-center"><Timer className="mx-auto h-12 w-12 animate-pulse text-accent" /><p className="mt-4 text-lg">Prepárate para apuntar...</p></div>;
      case 'ready':
        return (
          <>
            <Target />
            <ArcherySight position={sightPos} />
            <div className="absolute bottom-4 text-center text-white bg-black/50 px-2 py-1 rounded-md">
                <p className="font-mono">Mantén presionado y suelta para disparar</p>
            </div>
          </>
        );
      case 'cooldown':
        return <div className="text-center"><p className="text-2xl font-bold">{lastHoldTime?.toFixed(0)} ms</p><p className="text-muted-foreground">Tiempo de Mantenimiento</p></div>;
      case 'idle':
      default:
        return <div className="text-center"><TargetIcon className="mx-auto h-12 w-12 text-muted-foreground" /><p className="mt-4 text-lg">Haz clic en "Empezar" para comenzar</p></div>;
    }
  }

  return (
    <Card className="flex flex-col h-full">
      <CardContent className="p-4 flex-grow flex flex-col items-center justify-center gap-4">
        <div 
          ref={targetRef}
          onMouseDown={handleAim}
          onMouseUp={handleShot}
          onMouseLeave={() => practiceState === 'ready' && setHoldStartTime(0)}
          className="relative aspect-square w-full max-w-[400px] lg:max-w-[500px] flex items-center justify-center cursor-none rounded-full overflow-hidden"
          style={{ 
            backgroundColor: practiceState === 'waiting' ? 'hsl(var(--background))' : 'transparent',
            transition: 'background-color 0.3s ease'
          }}
        >
          {renderStateContent()}
          {practiceState !== 'ready' && shots.map((shot) => (
            <div
              key={shot.id}
              className="absolute w-2 h-2 bg-yellow-400 border border-black rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 opacity-75"
              style={{
                left: `calc(50% + ${shot.x * 50}%)`,
                top: `calc(50% + ${shot.y * 50}%)`,
              }}
            />
          ))}
        </div>
        <Button onClick={startPractice} disabled={practiceState === 'waiting' || practiceState === 'ready'} size="lg">
          <Zap className="mr-2 h-4 w-4" /> Empezar
        </Button>
      </CardContent>
    </Card>
  );
};

export default TargetArea;
