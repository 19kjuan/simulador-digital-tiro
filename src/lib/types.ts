export interface Shot {
  id: number;
  x: number;
  y: number;
  distanceFromCenter: number;
  timestamp: number;
  reactionTime: number; // in milliseconds
  accuracy: number; // percentage
}

export interface Session {
  shots: Shot[];
  notes: string;
}
