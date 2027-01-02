import qrcode from 'qrcode-generator';

export type Level = 'L' | 'M' | 'Q' | 'H';

export function wifi(ssid: string, security: string, password: string, hidden: boolean) {
  const escape = (s: string) => s.replace(/[\\;,:"]/g, '\\$&');
  return `WIFI:T:${security};S:${escape(ssid)};` +
    (security === 'nopass' ? '' : `P:${escape(password)};`) + (hidden ? 'H:true;' : '') + ';';
}

export function contact(name: string, phone: string, email: string, org: string) {
  const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, '\\$&');
  return ['BEGIN:VCARD', 'VERSION:3.0', `N:${escape(name)};;;;`, `FN:${escape(name)}`,
    phone && `TEL:${escape(phone)}`, email && `EMAIL:${escape(email)}`, org && `ORG:${escape(org)}`, 'END:VCARD']
    .filter(Boolean).join('\r\n') + '\r\n';
}

export function encode(value: string, level: Level) {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > 2953) throw new RangeError();
  const qr = qrcode(0, level);
  // Byte mode takes the low byte of each JS code unit. Avoid changing the shared factory.
  qr.addData(String.fromCharCode(...bytes), 'Byte');
  qr.make();
  const count = qr.getModuleCount();
  const runs: number[][] = [];
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count;) {
      if (!qr.isDark(y, x)) { x++; continue; }
      const start = x;
      while (x < count && qr.isDark(y, x)) x++;
      runs.push([start, y, x - start]);
    }
  }
  return { count, runs };
}

export function render(canvas: HTMLCanvasElement, matrix: ReturnType<typeof encode>, size: number,
  ink: string, paper: string, logo?: HTMLCanvasElement) {
  if (![ink, paper].every(c => /^#[a-f\d]{6}$/i.test(c)) || !Number.isSafeInteger(size)) throw new Error();
  const { count, runs } = matrix;
  // Integer pixels per module, with at least four blank modules on every side.
  const unit = Math.floor(size / (count + 8));
  if (unit < 1) throw new RangeError();
  const offset = Math.floor((size - count * unit) / 2);
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = ink;
  let path = '';
  for (const [x, y, length] of runs) {
    const left = offset + x * unit, top = offset + y * unit, width = length * unit;
    ctx.fillRect(left, top, width, unit);
    path += `M${left} ${top}h${width}v${unit}h-${width}Z`;
  }
  let image = '';
  if (logo) {
    const side = Math.round(count * unit * .16), start = Math.floor((size - side) / 2);
    ctx.drawImage(logo, start, start, side, side);
    image = `<image x="${start}" y="${start}" width="${side}" height="${side}" href="${logo.toDataURL('image/png')}"/>`;
  }
  // Only validated colors, numeric geometry and re-encoded PNG pixels reach SVG.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="100%" height="100%" fill="${paper}"/><path fill="${ink}" shape-rendering="crispEdges" d="${path}"/>${image}</svg>`;
}
