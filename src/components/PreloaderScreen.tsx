import { useEffect, useState } from 'react';
import { CrestIcon } from './CrestIcon';

interface PreloaderScreenProps {
  coupleLine: string;
  onComplete: () => void;
}

export function PreloaderScreen({ coupleLine, onComplete }: PreloaderScreenProps) {
  const [progress, setProgress] = useState(18);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(72), 220);
    const t2 = window.setTimeout(() => setProgress(100), 580);
    const t3 = window.setTimeout(() => setFading(true), 950);
    const t4 = window.setTimeout(() => onComplete(), 1400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Preparing wedding celebration"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fbf8f3] transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <CrestIcon className="h-12 w-12 text-[#54565a]" />
        <p className="gold-shimmer-text font-serif text-xl sm:text-2xl tracking-[0.28em] uppercase font-medium">
          {coupleLine}
        </p>
        <div
          className="mt-1 h-px w-44 overflow-hidden bg-[#444444]/15"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#444444]/65 transition-transform duration-500 ease-out origin-left"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
