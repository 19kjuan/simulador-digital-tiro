"use client";

import { useState, useEffect } from 'react';

export const useBreathingSimulation = () => {
  const [breathingControl, setBreathingControl] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = Date.now() / 4000; // Oscilación más lenta y natural
      // Combinación de varias ondas sinusoidales para una fluctuación más aleatoria
      const shortTermFluctuation = (Math.sin(time) + Math.sin(time * 2.1) + Math.sin(time * 3.3)) / 3;
      // Una onda de largo plazo para simular cambios lentos en la estabilidad
      const longTermDrift = (Math.cos(time / 5) + 1) / 2; 
      
      const combinedFluctuation = (shortTermFluctuation * 0.7 + longTermDrift * 0.3);

      // Mapea el valor a una puntuación entre 65 y 100.
      const score = 65 + combinedFluctuation * 35; 
      setBreathingControl(score);
    }, 50); // Se actualiza con frecuencia para un movimiento suave

    return () => clearInterval(interval);
  }, []);

  return breathingControl;
};
