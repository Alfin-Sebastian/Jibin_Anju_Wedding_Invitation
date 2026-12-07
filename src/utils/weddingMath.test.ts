import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsUrl,
  buildInvitationShareUrl,
  formatCountdownUnit,
  formatInvitationCalendarIcs,
  getCountdownParts,
} from './weddingMath';

test('getCountdownParts calculates exact days, hours, minutes, and seconds', () => {
  const target = '2027-09-18T16:30:00Z';
  const twoDaysFiveHours =
    Date.parse(target) - (2 * 86400 + 5 * 3600 + 14 * 60 + 9) * 1000;
  const parts = getCountdownParts(target, twoDaysFiveHours);

  assert.equal(parts.isPast, false);
  assert.equal(parts.days, 2);
  assert.equal(parts.hours, 5);
  assert.equal(parts.minutes, 14);
  assert.equal(parts.seconds, 9);
});

test('getCountdownParts clamps to zero when target date has passed', () => {
  const target = '2026-01-01T00:00:00Z';
  const later = Date.parse('2026-02-01T00:00:00Z');
  const parts = getCountdownParts(target, later);

  assert.equal(parts.isPast, true);
  assert.equal(parts.days, 0);
  assert.equal(parts.hours, 0);
  assert.equal(parts.minutes, 0);
  assert.equal(parts.seconds, 0);
  assert.equal(parts.totalSeconds, 0);
});

test('formatCountdownUnit pads single digits cleanly', () => {
  assert.equal(formatCountdownUnit(0), '00');
  assert.equal(formatCountdownUnit(7), '07');
  assert.equal(formatCountdownUnit(42), '42');
  assert.equal(formatCountdownUnit(285), '285');
});

test('buildGoogleMapsUrl encodes venue and address properly', () => {
  const url = buildGoogleMapsUrl(
    'St. Xavier’s Forane Church, Thrickodithanam',
    'Changanassery, Kerala'
  );
  assert.ok(url.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(url.includes('Thrickodithanam'));
  assert.ok(url.includes('Kerala'));
});

test('formatInvitationCalendarIcs outputs valid RFC 5545 calendar event', () => {
  const ics = formatInvitationCalendarIcs({
    title: 'Jibin Philip & Anju Rosmin Jose — Holy Matrimony',
    startIso: '2027-01-14T05:30:00Z',
    durationHours: 4,
    location: 'St. Xavier’s Forane Church, Thrickodithanam, Changanassery, Kerala',
    description: 'Holy Matrimony followed by reception at the Church Parish Hall',
  });

  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270114T053000Z'));
  assert.ok(ics.includes('DTEND:20270114T093000Z'));
  assert.ok(ics.includes('SUMMARY:Jibin Philip & Anju Rosmin Jose — Holy Matrimony'));
  assert.ok(ics.includes('Thrickodithanam\\, Changanassery\\, Kerala'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('buildInvitationShareUrl normalizes trailing slashes and hash', () => {
  assert.equal(
    buildInvitationShareUrl('https://example.com/', 'invitation'),
    'https://example.com/#invitation'
  );
  assert.equal(
    buildInvitationShareUrl('https://example.com', '#invitation'),
    'https://example.com/#invitation'
  );
});
