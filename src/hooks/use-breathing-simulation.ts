"use client";

import { useState, useEffect } from 'react';

export const useBreathingSimulation = () => {
  const [breathingControl, setBreathingControl] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = Date.now() / 4000; // Slower, more natural oscillation
      const shortTermFluctuation = (Math.sin(time) + Math.sin(time * 2.1) + Math.sin(time * 3.3)) / 3;
      const longTermDrift = (Math.cos(time / 5) + 1) / 2; // Drifts over a longer period
      
      const combinedFluctuation = (shortTermFluctuation * 0.6 + longTermDrift * 0.4);

      // Map to a score between 70-100. Lower base, more fluctuation
      const score = 70 + combinedFluctuation * 30; 
      setBreathingControl(score);
    }, 50); // Update more frequently for smoother sway

    return () => clearInterval(interval);
  }, []);

  return breathingControl;
};
