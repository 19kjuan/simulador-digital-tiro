"use client";

import { useState, useEffect } from 'react';

export const useBreathingSimulation = () => {
  const [breathingControl, setBreathingControl] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = Date.now() / 3000; // Slow oscillation
      const fluctuation = (Math.sin(time) + 1) / 2; // Value between 0 and 1
      const score = 85 + fluctuation * 15; // Map to a score between 85-100
      setBreathingControl(score);
    }, 100); // Update every 100ms

    return () => clearInterval(interval);
  }, []);

  return breathingControl;
};
