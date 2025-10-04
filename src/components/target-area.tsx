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
  <svg
    id="target-svg"
    viewBox="0 0 200 200"
    {...props}
  >
    <defs>
      <radialGradient id="targetGradient">
        <stop offset="0%" stopColor="hsl(var(--primary-foreground))" />
        <stop offset="100%" stopColor="hsl(var(--primary))" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="100" fill="hsl(var(--muted))" />
    <circle cx="100" cy="100" r="80" fill="hsl(var(--secondary))" />
    <circle cx="100" cy="100" r="60" fill="hsl(var(--muted))" />
    <circle cx="100" cy="100" r="40" fill="hsl(var(--secondary))" />
    <circle cx="100" cy="100" r="20" fill="hsl(var(--accent))" />
    <path d="M100 0 L 100 200 M 0 100 L 200 100" stroke="hsla(var(--muted-foreground), 0.3)" strokeWidth="1" />
  </svg>
);

const Crosshair: FC<{ position: { x: number; y: number } }> = ({ position }) => (
    <div
      className="absolute pointer-events-none transition-transform duration-100"
      style={{
        left: '50%',
        top: '50%',
        transform: `translate(-50%, -50%) translate(${position.x}px, ${position.y}px)`,
      }}
    >
      <div className="w-8 h-px bg-red-500"></div>
      <div className="w-px h-8 bg-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
    </div>
  );

const TargetArea: FC<TargetAreaProps> = ({ addShot, shots, breathingControl }) => {
  const [practiceState, setPracticeState] = useState<PracticeState>('idle');
  const [stimulusTime, setStimulusTime] = useState<number>(0);
  const [lastReactionTime, setLastReactionTime] = useState<number | null>(null);
  const [crosshairPos, setCrosshairPos] = useState({ x: 0, y: 0 });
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
            const swayMagnitude = (100 - breathingControl) / 100 * (rect.width * 0.05);
            const time = performance.now();
            const swayX = Math.sin(time / 700) * swayMagnitude;
            const swayY = Math.cos(time / 900) * swayMagnitude;

            setCrosshairPos(prev => ({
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
        setCrosshairPos({ x: 0, y: 0 });
    }

    return () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
}, [practiceState, breathingControl]);


  const startPractice = () => {
    setPracticeState('waiting');
    setLastReactionTime(null);
    const waitTime = Math.random() * 3000 + 1000; // 1-4 seconds
    timerRef.current = setTimeout(() => {
      setPracticeState('ready');
      setStimulusTime(performance.now());
    }, waitTime);
  };

  const handleShot = () => {
    if (practiceState !== 'ready' || !targetRef.current) return;

    const reactionTime = performance.now() - stimulusTime;
    setLastReactionTime(reactionTime);

    const rect = targetRef.current.getBoundingClientRect();
    const targetRadius = rect.width / 2;
    
    const x = crosshairPos.x;
    const y = crosshairPos.y;

    const distanceFromCenter = Math.sqrt(x * x + y * y);
    const accuracy = Math.max(0, 100 * (1 - distanceFromCenter / targetRadius));

    addShot({
      x: x / targetRadius,
      y: y / targetRadius,
      distanceFromCenter,
      reactionTime,
      accuracy,
    });
    
    // Recoil
    const recoilX = (Math.random() - 0.5) * 20;
    const recoilY = -Math.random() * 40 - 10;
    setCrosshairPos(prev => ({ x: prev.x + recoilX, y: prev.y + recoilY }));
    
    setPracticeState('cooldown');
    timerRef.current = setTimeout(() => {
      setPracticeState('idle');
    }, 2000);
  };

  const renderStateContent = () => {
    switch (practiceState) {
      case 'waiting':
        return <div className="text-center"><Timer className="mx-auto h-12 w-12 animate-pulse text-accent" /><p className="mt-4 text-lg">Get ready...</p></div>;
      case 'ready':
        return (
          <>
            <Target />
            <Crosshair position={crosshairPos} />
          </>
        );
      case 'cooldown':
        return <div className="text-center"><p className="text-2xl font-bold">{lastReactionTime?.toFixed(0)} ms</p><p className="text-muted-foreground">Reaction Time</p></div>;
      case 'idle':
      default:
        return <div className="text-center"><TargetIcon className="mx-auto h-12 w-12 text-muted-foreground" /><p className="mt-4 text-lg">Click "Start" to begin</p></div>;
    }
  }

  return (
    <Card className="flex flex-col h-full">
      <CardContent className="p-4 flex-grow flex flex-col items-center justify-center gap-4">
        <div 
          ref={targetRef}
          onClick={handleShot}
          className="relative aspect-square w-full max-w-[400px] lg:max-w-[500px] flex items-center justify-center cursor-none rounded-full overflow-hidden"
          style={{ 
            backgroundColor: practiceState === 'waiting' ? 'hsl(var(--background))' : 'transparent',
            transition: 'background-color 0.3s ease'
          }}
        >
          {renderStateContent()}
          {practiceState !== 'ready' && practiceState !== 'waiting' && <Target className="opacity-10 pointer-events-none" />}
          {practiceState !== 'ready' && shots.map((shot) => (
            <div
              key={shot.id}
              className="absolute w-2 h-2 bg-red-500 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 opacity-50"
              style={{
                left: `calc(50% + ${shot.x * 50}%)`,
                top: `calc(50% + ${shot.y * 50}%)`,
              }}
            />
          ))}
        </div>
        <Button onClick={startPractice} disabled={practiceState === 'waiting' || practiceState === 'ready'} size="lg">
          <Zap className="mr-2 h-4 w-4" /> Start
        </Button>
      </CardContent>
    </Card>
  );
};

export default TargetArea;
