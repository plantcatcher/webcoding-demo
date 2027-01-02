export function parseStamp(value: string, seconds: boolean) {
  const match = /^([+-]?)(\d+)(?:\.(\d{1,3}))?$/.exec(value.trim());
  if (!match || (!seconds && match[3])) return null;
  // Assemble milliseconds as digits to avoid floating-point rounding for fractional seconds.
  const suffix = seconds ? (match[3] ?? '').padEnd(3, '0') : '';
  const date = new Date(Number(match[1] + match[2] + suffix));
  return Number.isFinite(date.getTime()) ? date : null;
}

export function stampText(date: Date, seconds: boolean) {
  const ms = date.getTime();
  if (!seconds) return String(ms);
  const digits = String(Math.abs(ms)).padStart(4, '0');
  return (ms < 0 ? '-' : '') + digits.slice(0, -3) + ('.' + digits.slice(-3)).replace(/\.?0+$/, '');
}

export function dateText(date: Date, utc: boolean) {
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  if (!(year >= 0 && year <= 9999)) return null;
  if (utc) return date.toISOString().slice(0, -1).replace('T', ' ');
  // Historical time zone offsets can include seconds, so read local fields directly.
  const pad = (n: number, size = 2) => String(n).padStart(size, '0');
  return `${pad(year, 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

export function parseDate(value: string, utc: boolean) {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(value.trim());
  if (!match) return null;
  const canonical = `${match[1]} ${match[2] ?? '00:00'}:${match[3] ?? '00'}.${(match[4] ?? '').padEnd(3, '0')}`;
  const date = new Date(canonical.replace(' ', 'T') + (utc ? 'Z' : ''));
  return dateText(date, utc) === canonical ? date : null;
}
