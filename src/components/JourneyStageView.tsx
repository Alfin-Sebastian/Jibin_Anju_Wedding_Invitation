import { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  MailOpen,
  MapPin,
  Printer,
  Share2,
} from 'lucide-react';
import { WeddingDetails } from '../data/weddingData';
import { WeddingStageId } from '../scene/stageConfig';
import {
  buildGoogleMapsUrl,
  buildInvitationShareUrl,
  formatCountdownUnit,
  formatInvitationCalendarIcs,
  getCountdownParts,
} from '../utils/weddingMath';

interface JourneyStageViewProps {
  wedding: WeddingDetails;
  activeStage: WeddingStageId;
  isCardOpen: boolean;
  onSetCardOpen: (open: boolean) => void;
  onSelectStage: (stage: WeddingStageId) => void;
}

export function JourneyStageView({
  wedding,
  activeStage,
  isCardOpen,
  onSetCardOpen,
  onSelectStage,
}: JourneyStageViewProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [savedCalendar, setSavedCalendar] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [activeStage]);

  const { couple, families, date, location, invitation, assets } = wedding;
  const fullAddress = `${location.streetAddress}, ${location.cityRegionCountry}`;
  const mapsUrl = buildGoogleMapsUrl(location.mapQuery, location.cityRegionCountry);
  const countdown = getCountdownParts(date.iso, nowMs);

  const handleSaveCalendar = () => {
    const ics = formatInvitationCalendarIcs({
      title: `${couple.partnerOneFull} & ${couple.partnerTwoFull} — ${couple.ceremonyTitle}`,
      startIso: date.iso,
      durationHours: date.durationHours,
      location: `${location.venueName}, ${fullAddress}`,
      description: `${invitation.salutation}, ${invitation.formalLine} ${couple.partnerOneFull} & ${couple.partnerTwoFull}. ${location.receptionNote}.`,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jibin-and-anju-holy-matrimony.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSavedCalendar(true);
    window.setTimeout(() => setSavedCalendar(false), 2600);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${location.venueName}, ${fullAddress}`);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleCopyShareLink = async () => {
    const url =
      typeof window !== 'undefined'
        ? buildInvitationShareUrl(window.location.origin, '#invitation')
        : '#invitation';
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
    setCopiedInvite(true);
    window.setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <main
      id="stage-scroll-container"
      ref={mainRef}
      className="fixed inset-x-0 top-[4.25rem] bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:top-20 sm:bottom-20 z-10 pointer-events-auto flex flex-col px-4 py-2 sm:px-10 sm:py-3 overflow-y-auto touch-pan-y overscroll-y-contain print:static print:overflow-visible print:p-0"
    >
      {/* Stage 0: Intro — mirrors "A Journey of Wonder" + "Find the perfect gift" */}
      {activeStage === 'intro' && (
        <div
          key="stage-intro"
          className="ui-reveal mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-between py-4 sm:py-8 text-center"
        >
          <div className="mt-6 sm:mt-10 pointer-events-auto">
            <div className="inline-flex items-baseline justify-center gap-2 sm:gap-3">
              <span className="font-serif italic text-base sm:text-xl text-[#5a564f]">
                {couple.ceremonyTitle} of
              </span>
              <h1 className="font-serif text-5xl sm:text-7xl font-normal tracking-tight text-[#4c4944] leading-[0.95]">
                {couple.partnerOneFirst}
              </h1>
            </div>
            <div className="mt-0.5 sm:mt-1 flex items-baseline justify-center gap-3">
              <span className="font-serif italic text-2xl sm:text-4xl text-[#9a783b]">
                &amp;
              </span>
              <span className="font-serif text-5xl sm:text-7xl font-normal tracking-tight text-[#4c4944] leading-[0.95]">
                {couple.partnerTwoFirst}
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm tracking-wide text-[#5e5a53]">
              <span>{date.displayDate}</span>
              <span className="mx-2 text-[#b48f4c]" aria-hidden="true">
                ·
              </span>
              <span>{location.cityRegionCountry}</span>
            </p>
          </div>

          <div className="pointer-events-auto mb-3 sm:mb-4 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectStage('couple')}
              className="rounded-full border border-[#d6c8ad] bg-[#fbf8f3]/92 px-7 py-2.5 text-sm font-medium text-[#3c3a36] shadow-sm transition-all duration-200 hover:border-[#b48f4c] hover:bg-[#f2e9d8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] whitespace-nowrap cursor-pointer"
            >
              Begin Our Journey
            </button>
            <p className="text-xs font-medium text-[#3c3a36]">
              Turn on the sound for a more immersive experience.
            </p>
          </div>
        </div>
      )}

      {/* Stage 1/4: Couple's Names & Live Countdown — mirrors 1/4 sky typography + underlined links */}
      {activeStage === 'couple' && (
        <div
          key="stage-couple"
          className="ui-reveal mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-between py-2 sm:py-6 text-center"
        >
          <div className="pointer-events-auto mt-1 sm:mt-3">
            <p className="text-xs font-medium tracking-[0.2em] text-[#6c675f]">1/4</p>
            <h1 className="mt-1.5 font-serif text-3xl sm:text-5xl font-normal text-[#3c3a36] text-balance">
              {couple.partnerOneFull}{' '}
              <span className="font-serif italic text-[#9a783b]">&amp;</span>{' '}
              {couple.partnerTwoFull}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#5e5a53]">
              <span>{couple.ceremonyTitle}</span>
              <span className="mx-2 text-[#b48f4c]" aria-hidden="true">
                ·
              </span>
              <span>{date.displayDate}</span>
              <span className="mx-2 text-[#b48f4c]" aria-hidden="true">
                ·
              </span>
              <span>{date.displayTime}</span>
            </p>

            {/* Live Tabular Countdown */}
            <div
              aria-label="Wedding countdown timer"
              data-testid="countdown-grid"
              className="mx-auto mt-5 sm:mt-7 grid max-w-xl grid-cols-4 gap-2.5 sm:gap-4"
            >
              {[
                { label: 'Days', value: String(countdown.days) },
                { label: 'Hours', value: formatCountdownUnit(countdown.hours) },
                { label: 'Minutes', value: formatCountdownUnit(countdown.minutes) },
                { label: 'Seconds', value: formatCountdownUnit(countdown.seconds) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[#dfd5c3] bg-[#fbf8f3]/92 px-2 py-3 sm:px-4 sm:py-4"
                >
                  <div className="font-serif text-2xl sm:text-4xl font-normal text-[#3c3a36] tabular-nums">
                    {item.value}
                  </div>
                  <div className="mt-1 text-[10px] sm:text-xs tracking-[0.16em] uppercase text-[#7a7369]">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reference-style centered vertical editorial links */}
          <div className="pointer-events-auto mb-5 sm:mb-6 flex flex-col items-center gap-2 rounded-2xl border border-[#e4ddd0]/70 bg-[#fbf8f3]/88 px-6 py-3">
            <button
              type="button"
              onClick={() => onSelectStage('families')}
              className="font-serif text-xl sm:text-2xl text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c]/80 transition-colors hover:text-[#8f723b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] rounded-sm cursor-pointer"
            >
              Our Families
            </button>
            <button
              type="button"
              onClick={() => onSelectStage('location')}
              className="font-serif text-xl sm:text-2xl text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c]/80 transition-colors hover:text-[#8f723b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] rounded-sm cursor-pointer"
            >
              Wedding Location &amp; Link
            </button>
            <button
              type="button"
              onClick={() => {
                onSetCardOpen(true);
                onSelectStage('invitation');
              }}
              className="font-serif text-xl sm:text-2xl text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c]/80 transition-colors hover:text-[#8f723b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48f4c] rounded-sm cursor-pointer"
            >
              Open Invitation Card
            </button>
            <button
              type="button"
              onClick={handleSaveCalendar}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#6c675f] hover:text-[#3c3a36] transition-colors cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#9a783b]" aria-hidden="true" />
              <span>{savedCalendar ? 'Calendar Saved' : 'Save Date (.ics)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Stage 2/4: Families */}
      {activeStage === 'families' && (
        <div
          key="stage-families"
          className="ui-reveal mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-between py-2 sm:py-5 text-center"
        >
          <div className="pointer-events-auto mt-1">
            <p className="text-xs font-medium tracking-[0.2em] text-[#6c675f]">2/4</p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-normal text-[#3c3a36] text-balance">
              {families.blessingHeadline}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-[#5e5a53]">
              {families.blessingVerse}
            </p>
          </div>

          <div className="pointer-events-auto my-2.5 sm:my-3 grid w-full grid-cols-1 items-center gap-3.5 border border-[#dfd5c3] bg-[#fbf8f3]/92 p-4 sm:grid-cols-3 sm:gap-6 sm:p-8">
            <article className="text-center sm:text-right">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7a7369]">
                {families.houses[0].roleLabel}
              </p>
              <h3 className="mt-1.5 sm:mt-2 font-serif text-2xl sm:text-3xl text-[#3c3a36]">
                {families.houses[0].memberName}
              </h3>
              <p className="mt-1.5 font-serif italic text-sm sm:text-base text-[#4c4944]">
                {families.houses[0].lineageNote}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#7a7369]">{families.houses[0].hometown}</p>
            </article>

            <div className="relative mx-auto flex h-24 w-24 sm:h-40 sm:w-40 items-center justify-center">
              <img
                src={assets.botanicalCrest}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover mix-blend-multiply opacity-90"
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-base sm:text-2xl tracking-[0.1em] text-[#3c3a36]">
                  {couple.monogram}
                </span>
              </div>
            </div>

            <article className="text-center sm:text-left">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7a7369]">
                {families.houses[1].roleLabel}
              </p>
              <h3 className="mt-1.5 sm:mt-2 font-serif text-2xl sm:text-3xl text-[#3c3a36]">
                {families.houses[1].memberName}
              </h3>
              <p className="mt-1.5 font-serif italic text-sm sm:text-base text-[#4c4944]">
                {families.houses[1].lineageNote}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#7a7369]">{families.houses[1].hometown}</p>
            </article>
          </div>

          <div className="pointer-events-auto mt-1 mb-2 sm:mb-6 flex flex-wrap items-center justify-center gap-5 rounded-full border border-[#e4ddd0]/80 bg-[#fbf8f3]/92 px-6 py-2">
            <button
              type="button"
              onClick={() => onSelectStage('couple')}
              className="font-serif text-lg sm:text-xl text-[#6c675f] underline underline-offset-4 decoration-[#c8b89a] hover:text-[#3c3a36] cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => onSelectStage('location')}
              className="font-serif text-xl sm:text-2xl text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c] hover:text-[#8f723b] cursor-pointer"
            >
              Proceed to Wedding Location
            </button>
          </div>
        </div>
      )}

      {/* Stage 3/4: Wedding Location & Link */}
      {activeStage === 'location' && (
        <div
          key="stage-location"
          className="ui-reveal mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-between py-2 sm:py-5 text-center"
        >
          <div className="pointer-events-auto mt-1">
            <p className="text-xs font-medium tracking-[0.2em] text-[#6c675f]">3/4</p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-normal text-[#3c3a36] text-balance">
              {location.venueName}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5e5a53]">
              {location.venueSubtitle}
            </p>
          </div>

          <div className="pointer-events-auto my-2.5 sm:my-3 grid w-full grid-cols-1 items-stretch gap-3.5 sm:gap-5 border border-[#dfd5c3] bg-[#fbf8f3]/94 p-3.5 sm:grid-cols-12 sm:p-6 text-left">
            <div className="sm:col-span-5 overflow-hidden border border-[#e4ddd0] bg-[#fbf8f3]">
              <img
                src={assets.churchPhoto}
                alt="Watercolor architectural illustration of St. Xavier’s Forane Church in Thrickodithanam"
                referrerPolicy="no-referrer"
                className="h-44 sm:h-full w-full object-contain sm:object-cover object-center"
              />
            </div>

            <div className="sm:col-span-7 flex flex-col justify-between gap-4">
              <dl className="divide-y divide-[#e4ddd0] border-y border-[#e4ddd0] text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="tracking-[0.14em] uppercase text-[#7a7369]">Address</dt>
                  <dd className="text-right text-[#3c3a36]">
                    <div>{location.streetAddress}</div>
                    <div className="text-[#5e5a53]">{location.cityRegionCountry}</div>
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="tracking-[0.14em] uppercase text-[#7a7369]">Ceremony</dt>
                  <dd className="text-right text-[#3c3a36]">
                    {couple.ceremonyTitle} · {date.displayDate} · {date.displayTime}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="tracking-[0.14em] uppercase text-[#7a7369]">Reception</dt>
                  <dd className="text-right text-[#5e5a53]">
                    {location.receptionNote}
                  </dd>
                </div>
              </dl>

              <p className="text-xs sm:text-sm text-[#6c675f]">{location.directionsNote}</p>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#3c3a36] bg-[#3c3a36] px-4 py-2 text-xs sm:text-sm font-medium text-[#fbf8f3] transition-colors hover:bg-[#2a2825] whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#d9bd8a]" aria-hidden="true" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c8b89a] bg-[#fbf8f3] px-3.5 py-2 text-xs font-medium text-[#3c3a36] hover:border-[#b48f4c] hover:bg-[#efe6d6] whitespace-nowrap cursor-pointer"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#6d7c4f]" aria-hidden="true" />
                      <span>Address Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#8f723b]" aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ded5c5] bg-transparent px-3.5 py-2 text-xs font-medium text-[#5a564f] hover:border-[#b48f4c] hover:text-[#3c3a36] whitespace-nowrap cursor-pointer"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#6d7c4f]" aria-hidden="true" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5 text-[#8f723b]" aria-hidden="true" />
                      <span>Copy Wedding Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto mb-5 sm:mb-6 flex flex-wrap items-center justify-center gap-5 rounded-full border border-[#e4ddd0]/80 bg-[#fbf8f3]/92 px-6 py-2">
            <button
              type="button"
              onClick={() => onSelectStage('families')}
              className="font-serif text-lg sm:text-xl text-[#6c675f] underline underline-offset-4 decoration-[#c8b89a] hover:text-[#3c3a36] cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => onSelectStage('invitation')}
              className="font-serif text-xl sm:text-2xl text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c] hover:text-[#8f723b] cursor-pointer"
            >
              Proceed to Invitation Card
            </button>
          </div>
        </div>
      )}

      {/* Stage 4/4: Formal Keepsake Invitation Card */}
      {activeStage === 'invitation' && (
        <div
          key="stage-invitation"
          className="ui-reveal mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-between py-1 sm:py-3 text-center print:h-auto"
        >
          <div className="pointer-events-auto mt-1 print:hidden">
            <p className="text-xs font-medium tracking-[0.2em] text-[#6c675f]">4/4</p>
            <h2 className="mt-0.5 font-serif text-2xl sm:text-3xl font-normal text-[#3c3a36]">
              Formal Wedding Invitation Card
            </h2>
          </div>

          <div className="pointer-events-auto my-2 w-full max-w-xl">
            {!isCardOpen ? (
              <div className="border border-[#d8cebc] bg-[#fbf8f3]/95 p-6 sm:p-10 shadow-sm">
                <div className="border border-[#e9e1d2] px-5 py-8 sm:py-10">
                  <p className="text-[11px] tracking-[0.24em] uppercase text-[#7a7369]">
                    A Celebration of Marriage
                  </p>
                  <p className="mt-3 font-serif text-3xl sm:text-4xl text-[#3c3a36]">
                    {couple.partnerOneFirst} &amp; {couple.partnerTwoFirst}
                  </p>
                  <p className="mt-1.5 text-xs tracking-[0.18em] uppercase text-[#8f723b]">
                    {date.displayDate}
                  </p>

                  <div className="my-6 flex items-center justify-center">
                    <div className="h-px w-14 bg-[#ded5c5]" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => onSetCardOpen(true)}
                      aria-label="Break wax seal and open invitation card"
                      className="mx-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#a88240] bg-[#c5a15d] font-serif text-base tracking-wider text-[#fbf8f3] shadow-sm transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3c3a36] cursor-pointer"
                    >
                      {couple.monogram}
                    </button>
                    <div className="h-px w-14 bg-[#ded5c5]" aria-hidden="true" />
                  </div>

                  <button
                    type="button"
                    onClick={() => onSetCardOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#3c3a36] bg-[#3c3a36] px-5 py-2 text-xs sm:text-sm font-medium text-[#fbf8f3] transition-colors hover:bg-[#2a2825] cursor-pointer"
                  >
                    <MailOpen className="h-4 w-4 text-[#d9bd8a]" aria-hidden="true" />
                    <span>Unfold Invitation Card</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <article
                  id="printable-invitation-card"
                  data-testid="invitation-card-open"
                  className="mx-auto inline-block overflow-hidden border border-[#d6cbb7] bg-[#fbf8f3]/98 p-2.5 sm:p-3.5 shadow-sm print:border-0 print:p-0"
                >
                  <img
                    src={assets.invitationCardImage}
                    alt={`Wedding invitation card for ${couple.partnerOneFull} and ${couple.partnerTwoFull} at ${location.venueName}`}
                    referrerPolicy="no-referrer"
                    className="mx-auto block max-h-[48dvh] sm:max-h-[56dvh] w-auto max-w-full object-contain print:max-h-[92vh]"
                  />
                </article>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#3c3a36] bg-[#3c3a36] px-4 py-2 text-xs font-medium text-[#fbf8f3] hover:bg-[#2a2825] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#d9bd8a]" aria-hidden="true" />
                    <span>Print Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c8b89a] bg-[#fbf8f3] px-3.5 py-2 text-xs font-medium text-[#3c3a36] hover:border-[#b48f4c] cursor-pointer"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#6d7c4f]" aria-hidden="true" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5 text-[#8f723b]" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c8b89a] bg-[#fbf8f3] px-3.5 py-2 text-xs font-medium text-[#3c3a36] hover:border-[#b48f4c]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#8f723b]" aria-hidden="true" />
                    <span>Open Map</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onSetCardOpen(false)}
                    className="rounded-full border border-[#ded5c5] bg-[#fbf8f3]/90 px-3.5 py-2 text-xs font-medium text-[#5a564f] hover:border-[#b48f4c] cursor-pointer"
                  >
                    Fold Envelope
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pointer-events-auto mt-2 mb-2 flex items-center justify-center gap-5 rounded-full border border-[#e4ddd0]/80 bg-[#fbf8f3]/92 px-6 py-2 print:hidden">
            <button
              type="button"
              onClick={() => onSelectStage('location')}
              className="font-serif text-lg text-[#6c675f] underline underline-offset-4 decoration-[#c8b89a] hover:text-[#3c3a36] cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => onSelectStage('intro')}
              className="font-serif text-lg text-[#3c3a36] underline underline-offset-4 decoration-[#b48f4c] hover:text-[#8f723b] cursor-pointer"
            >
              Replay Journey
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
