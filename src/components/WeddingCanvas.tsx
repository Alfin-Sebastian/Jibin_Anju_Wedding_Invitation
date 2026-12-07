import { useEffect, useRef } from 'react';
import { PaintedPaperWorld } from '../scene/PaintedPaperWorld';
import { WeddingStageId } from '../scene/stageConfig';

interface WeddingCanvasProps {
  activeStage: WeddingStageId;
}

export function WeddingCanvas({ activeStage }: WeddingCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<PaintedPaperWorld | null>(null);
  const initialStageRef = useRef<WeddingStageId>(activeStage);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const world = new PaintedPaperWorld(container, initialStageRef.current);
    worldRef.current = world;

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    worldRef.current?.setStage(activeStage);
  }, [activeStage]);

  return (
    <div
      ref={mountRef}
      data-testid="wedding-3d-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-0 h-dvh w-full overflow-hidden bg-[#fbf8f3] print:hidden"
    />
  );
}
