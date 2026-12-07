import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomChapterBar } from './components/BottomChapterBar';
import { JourneyStageView } from './components/JourneyStageView';
import { PreloaderScreen } from './components/PreloaderScreen';
import { TopBarHUD } from './components/TopBarHUD';
import { WeddingCanvas } from './components/WeddingCanvas';
import { WEDDING_DATA } from './data/weddingData';
import {
  getAdjacentStage,
  getStageByQueryParam,
  WeddingStageId,
} from './scene/stageConfig';
import { ambientAudio } from './utils/ambientAudio';
import { evaluateWheelNavigation } from './utils/scrollNavigation';

function getInitialFlags(): { skipPreloader: boolean; initialStage: WeddingStageId } {
  if (typeof window === 'undefined') {
    return { skipPreloader: false, initialStage: 'intro' };
  }
  const params = new URLSearchParams(window.location.search);
  const hashStage = window.location.hash.replace(/^#\/?/, '');
  return {
    skipPreloader: params.get('autostart') === '1',
    initialStage: getStageByQueryParam(params.get('stage') ?? (hashStage || null)),
  };
}

export default function App() {
  const initial = useRef(getInitialFlags());
  const [preloaderDone, setPreloaderDone] = useState<boolean>(initial.current.skipPreloader);
  const [activeStage, setActiveStage] = useState<WeddingStageId>(initial.current.initialStage);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const wheelLockRef = useRef<number>(0);
  const lastInnerScrollRef = useRef<number>(0);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const playing = ambientAudio.toggle();
    setIsAudioPlaying(playing);
  }, []);

  const handleSelectStage = useCallback((stage: WeddingStageId) => {
    setActiveStage(stage);
  }, []);

  const handleStep = useCallback((direction: 1 | -1) => {
    setActiveStage((prev) => getAdjacentStage(prev, direction));
  }, []);

  // Keyboard & wheel navigation between animated camera chapters
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        setActiveStage((prev) => getAdjacentStage(prev, 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setActiveStage((prev) => getAdjacentStage(prev, -1));
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      const container = document.getElementById('stage-scroll-container');
      const isCoarsePointer =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches;

      const decision = evaluateWheelNavigation({
        deltaY: e.deltaY,
        nowMs: now,
        lastStepMs: wheelLockRef.current,
        lastInnerScrollMs: lastInnerScrollRef.current,
        isCoarsePointer,
        scrollState: container
          ? {
              scrollTop: container.scrollTop,
              scrollHeight: container.scrollHeight,
              clientHeight: container.clientHeight,
            }
          : { scrollTop: 0, scrollHeight: 0, clientHeight: 0 },
      });

      if (decision.action === 'inner-scroll') {
        lastInnerScrollRef.current = now;
        return;
      }

      if (decision.action === 'step') {
        wheelLockRef.current = now;
        setActiveStage((prev) => getAdjacentStage(prev, decision.direction));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const coupleHeading = `${WEDDING_DATA.couple.partnerOneFirst} & ${WEDDING_DATA.couple.partnerTwoFirst}`;

  return (
    <div
      data-stage={activeStage}
      className="relative h-dvh w-full overflow-hidden bg-[#fbf8f3] text-[#3c3a36]"
    >
      {!preloaderDone && (
        <PreloaderScreen
          coupleLine={coupleHeading}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* Full-screen animated 3D watercolor painted-paper diorama */}
      <WeddingCanvas activeStage={activeStage} />

      {/* Minimal floating HUD mirroring reference top toolbar */}
      <TopBarHUD
        coupleHeading={coupleHeading}
        isAudioPlaying={isAudioPlaying}
        onToggleAudio={handleToggleAudio}
        onGoHome={() => handleSelectStage('intro')}
      />

      {/* Interactive 4-chapter wedding journey overlaid cleanly over the 3D scene */}
      <JourneyStageView
        wedding={WEDDING_DATA}
        activeStage={activeStage}
        isCardOpen={isCardOpen}
        onSetCardOpen={setIsCardOpen}
        onSelectStage={handleSelectStage}
      />

      {/* Bottom chapter progress indicator */}
      <BottomChapterBar
        activeStage={activeStage}
        onSelectStage={handleSelectStage}
        onPrev={() => handleStep(-1)}
        onNext={() => handleStep(1)}
      />
    </div>
  );
}
