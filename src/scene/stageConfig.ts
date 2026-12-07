export type WeddingStageId = 'intro' | 'couple' | 'families' | 'location' | 'invitation';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface StageDefinition {
  id: WeddingStageId;
  stepLabel: string | null;
  navLabel: string;
  camera: CameraPose;
}

export const WEDDING_STAGES: StageDefinition[] = [
  {
    id: 'intro',
    stepLabel: null,
    navLabel: 'Home',
    camera: {
      position: [0, 2.1, 22.5],
      target: [0, 1.8, 0],
      fov: 42,
    },
  },
  {
    id: 'couple',
    stepLabel: '1/4',
    navLabel: 'Couple & Countdown',
    camera: {
      position: [-1.4, 3.3, 17.5],
      target: [-0.8, 2.9, 0],
      fov: 40,
    },
  },
  {
    id: 'families',
    stepLabel: '2/4',
    navLabel: 'Families',
    camera: {
      position: [-5.4, 2.7, 15.2],
      target: [-3.8, 2.0, -1],
      fov: 40,
    },
  },
  {
    id: 'location',
    stepLabel: '3/4',
    navLabel: 'Location & Link',
    camera: {
      position: [5.6, 3.0, 13.8],
      target: [5.2, 2.1, -2.5],
      fov: 38,
    },
  },
  {
    id: 'invitation',
    stepLabel: '4/4',
    navLabel: 'Invitation Card',
    camera: {
      position: [0.4, 4.9, 16.0],
      target: [0.2, 4.2, -2],
      fov: 42,
    },
  },
];

export function getStageIndex(id: WeddingStageId): number {
  const idx = WEDDING_STAGES.findIndex((s) => s.id === id);
  return idx >= 0 ? idx : 0;
}

export function getAdjacentStage(
  currentId: WeddingStageId,
  direction: 1 | -1
): WeddingStageId {
  const idx = getStageIndex(currentId);
  const next = Math.max(0, Math.min(WEDDING_STAGES.length - 1, idx + direction));
  return WEDDING_STAGES[next].id;
}

export function getStageByQueryParam(paramValue: string | null): WeddingStageId {
  if (!paramValue) return 'intro';
  const match = WEDDING_STAGES.find((s) => s.id === paramValue.toLowerCase());
  return match ? match.id : 'intro';
}
