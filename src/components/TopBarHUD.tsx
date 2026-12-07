import { Check, Home, Share2, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { buildInvitationShareUrl } from '../utils/weddingMath';
import { CrestIcon } from './CrestIcon';

interface TopBarHUDProps {
  coupleHeading: string;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  onGoHome: () => void;
}

export function TopBarHUD({
  coupleHeading,
  isAudioPlaying,
  onToggleAudio,
  onGoHome,
}: TopBarHUDProps) {
  const [copied, setCopied] = useState(false);

  const handleShareLink = async () => {
    const url =
      typeof window !== 'undefined'
        ? buildInvitationShareUrl(window.location.origin, '#invitation')
        : '#invitation';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 pointer-events-none print:hidden">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
        {/* Top-Left: Home + Share Link icons matching reference toolbar */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Return to welcome scene"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4c4944] transition-colors hover:bg-[#efe7d8]/80 hover:text-[#2c2a27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] cursor-pointer"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            aria-label="Copy shareable wedding link"
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-[#4c4944] transition-colors hover:bg-[#efe7d8]/80 hover:text-[#2c2a27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#6d7c4f]" aria-hidden="true" />
                <span>Link Copied</span>
              </>
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Top-Center: Crest & Couple Lockup matching reference center brand */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label={coupleHeading}
          className="pointer-events-auto flex flex-col items-center gap-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] rounded-sm cursor-pointer"
        >
          <CrestIcon className="h-7 w-7 sm:h-8 sm:w-8 text-[#4c4944]" />
          <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.28em] uppercase text-[#4c4944] whitespace-nowrap">
            {coupleHeading}
          </span>
        </button>

        {/* Top-Right: Audio toggle matching reference "Audio" control */}
        <div className="pointer-events-auto flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={isAudioPlaying}
            aria-label={isAudioPlaying ? 'Mute wedding music' : 'Turn on wedding music'}
            className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-xs sm:text-sm font-normal text-[#4c4944] transition-colors hover:bg-[#efe7d8]/80 hover:text-[#2c2a27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] whitespace-nowrap cursor-pointer"
          >
            <span>{isAudioPlaying ? 'Audio On' : 'Audio'}</span>
            {isAudioPlaying ? (
              <Volume2 className="h-4 w-4 text-[#9a783b]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#54565a]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
