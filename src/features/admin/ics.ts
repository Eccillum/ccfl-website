import type { CalEvent } from './calendar';

// Builds an .ics file Apple Calendar (and Google/Outlook) can import. Times are Pacific, like the league calendar.

const TZ = 'America/Los_Angeles';
const VTIMEZONE = [
  'BEGIN:VTIMEZONE', `TZID:${TZ}`,
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0800', 'TZOFFSETTO:-0700', 'TZNAME:PDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0700', 'TZOFFSETTO:-0800', 'TZNAME:PST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
  'END:VTIMEZONE',
];

/** "11:59 pm", "9:00 am", "noon" to hours and minutes; anything else is treated as no time. */
export function parseTime(t?: string): { h: number; m: number } | null {
  if (!t) return null;
  if (/noon/i.test(t)) return { h: 12, m: 0 };
  const x = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(t);
  if (!x) return null;
  let h = Number(x[1]) % 12;
  if (x[3].toLowerCase() === 'pm') h += 12;
  return { h, m: Number(x[2] ?? 0) };
}

const p2 = (n: number) => String(n).padStart(2, '0');
const compact = (d: string) => d.replace(/-/g, '');
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (line: string) => line.replace(/(.{70})(?=.)/g, '$1\r\n ');
const addDays = (d: string, n: number) => { const [y, m, day] = d.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, day + n)); return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-${p2(t.getUTCDate())}`; };
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

function vevent(ev: CalEvent): string[] {
  const time = parseTime(ev.time);
  const desc = [ev.who !== 'All' ? `Who: ${ev.who}` : '', ev.time && (!time || ev.endDate) ? `Time: ${ev.time}` : '', ev.note ?? ''].filter(Boolean).join('\n');
  const lines = ['BEGIN:VEVENT', `UID:${ev.id}@ccfl.football`, `DTSTAMP:${stamp()}`, `SUMMARY:${esc(`CCFL: ${ev.title}`)}`];
  const alarm = (trigger: string, text: string) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(text)}`, `TRIGGER:${trigger}`, 'END:VALARM'];
  if (time && !ev.endDate) {
    const start = `${compact(ev.date)}T${p2(time.h)}${p2(time.m)}00`;
    const endMin = time.h * 60 + time.m + 30;
    const endDate = endMin >= 1440 ? addDays(ev.date, 1) : ev.date;
    const end = `${compact(endDate)}T${p2(Math.floor((endMin % 1440) / 60))}${p2(endMin % 60)}00`;
    lines.push(`DTSTART;TZID=${TZ}:${start}`, `DTEND;TZID=${TZ}:${end}`);
    lines.push(...alarm('-P1D', `Tomorrow: ${ev.title}`), ...alarm('-PT2H', `In 2 hours: ${ev.title}`));
  } else {
    lines.push(`DTSTART;VALUE=DATE:${compact(ev.date)}`, `DTEND;VALUE=DATE:${compact(addDays(ev.endDate || ev.date, 1))}`);
    lines.push(...alarm('-PT15H', `Tomorrow: ${ev.title}`), ...alarm('PT9H', `Today: ${ev.title}`));
  }
  if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
  lines.push('END:VEVENT');
  return lines;
}

export function buildIcs(events: CalEvent[]): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CCFL//Commissioner Calendar//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:CCFL Commissioner', ...VTIMEZONE, ...events.flatMap(vevent), 'END:VCALENDAR'];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadIcs(events: CalEvent[], name: string) {
  const url = URL.createObjectURL(new Blob([buildIcs(events)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
