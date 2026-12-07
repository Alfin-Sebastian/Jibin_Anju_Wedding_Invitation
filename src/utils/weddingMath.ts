export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalSeconds: number;
}

export interface CalendarInviteInput {
  title: string;
  startIso: string;
  durationHours: number;
  location: string;
  description: string;
}

export function getCountdownParts(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      totalSeconds: 0,
    };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      totalSeconds: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    totalSeconds,
  };
}

export function formatCountdownUnit(value: number): string {
  const safe = Math.max(0, Math.floor(value));
  return safe < 10 ? `0${safe}` : String(safe);
}

export function buildGoogleMapsUrl(venueName: string, fullAddress: string): string {
  const query = [venueName.trim(), fullAddress.trim()].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatIcsUtcTimestamp(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
  return (
    `${d.getUTCFullYear()}` +
    `${pad(d.getUTCMonth() + 1)}` +
    `${pad(d.getUTCDate())}T` +
    `${pad(d.getUTCHours())}` +
    `${pad(d.getUTCMinutes())}` +
    `${pad(d.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function formatInvitationCalendarIcs(input: CalendarInviteInput): string {
  const startMs = Date.parse(input.startIso);
  if (Number.isNaN(startMs)) {
    throw new Error(`Invalid ISO start date: ${input.startIso}`);
  }
  const endMs = startMs + Math.max(1, input.durationHours) * 3600 * 1000;
  const dtStart = formatIcsUtcTimestamp(startMs);
  const dtEnd = formatIcsUtcTimestamp(endMs);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JibinAndAnju//HolyMatrimony//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:jibin-anju-matrimony-${dtStart}@changanassery`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(input.title)}`,
    `LOCATION:${escapeIcsText(input.location)}`,
    `DESCRIPTION:${escapeIcsText(input.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function buildInvitationShareUrl(origin: string, sectionHash: string = '#invitation'): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalizedHash = sectionHash.startsWith('#') ? sectionHash : `#${sectionHash}`;
  return `${cleanOrigin}/${normalizedHash}`;
}
