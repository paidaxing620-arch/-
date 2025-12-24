
export enum AppMode {
  TREE = 'TREE',
  SCATTER = 'SCATTER',
  FOCUS = 'FOCUS'
}

export interface HandData {
  landmarks: any[];
  gesture: 'FIST' | 'OPEN' | 'PINCH' | 'NONE';
  position: { x: number; y: number };
}

export type ParticleType = 'BOX' | 'SPHERE' | 'CANDY' | 'PHOTO';

export interface ParticleState {
  id: number;
  type: ParticleType;
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  targetRotation: { x: number; y: number; z: number };
  scale: number;
  targetScale: number;
  velocity: { x: number; y: number; z: number };
  mesh?: any;
}
