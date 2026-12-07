import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WEDDING_STAGES, WeddingStageId } from '../scene/stageConfig';

interface BottomChapterBarProps {
  activeStage: WeddingStageId;
  onSelectStage: (id: WeddingStageId) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function BottomChapterBar({
  activeStage,
  onSelectStage,
  onPrev,
  onNext,
}: BottomChapterBarProps) {
  const currentIdx = WEDDING_STAGES.findIndex((s) => s.id === activeStage);
  const canPrev = currentIdx > 0;
  const canNext = currentIdx < WEDDING_STAGES.length - 1;

  return (
    <nav
      aria-label="Wedding journey chapters"
      className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] sm:bottom-5 z-30 flex justify-center pointer-events-none print:hidden"
    >
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#dfd5c3] bg-[#fbf8f3]/92 px-3 py-1.5 shadow-sm">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Previous chapter"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4c4944] transition-colors hover:bg-[#efe6d6] disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2">
          {WEDDING_STAGES.map((stage, idx) => {
            const isActive = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage(stage.id)}
                aria-label={`Go to ${stage.navLabel}`}
                aria-current={isActive ? 'step' : undefined}
                className="flex h-7 items-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] rounded-full cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-7 bg-[#6a5b45]'
                      : idx < currentIdx
                      ? 'w-2 bg-[#b48f4c]/70 hover:bg-[#8f723b]'
                      : 'w-2 bg-[#d8cebc] hover:bg-[#b8ab95]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next chapter"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4c4944] transition-colors hover:bg-[#efe6d6] disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
