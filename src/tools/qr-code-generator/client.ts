import { contact, encode, render, wifi, type Level } from './qr';
import type { trackTool } from '../../lib/tool-events';

class InputError extends Error {}

function luminance(hex: string) {
  return [.2126, .7152, .0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  }, 0);
}

async function readLogo(file: File) {
  if (file.size > 5 * 1024 * 1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error();
  const bitmap = await createImageBitmap(file);
  try {
    const logo = document.createElement('canvas');
    logo.width = logo.height = 320;
    const ctx = logo.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 320, 320);
    const scale = 272 / Math.max(bitmap.width, bitmap.height);
    const w = bitmap.width * scale, h = bitmap.height * scale;
    ctx.drawImage(bitmap, (320 - w) / 2, (320 - h) / 2, w, h);
    return logo;
  } finally { bitmap.close(); }
}

export function setup(root: HTMLElement, track: typeof trackTool) {
  const t = (zh: string, en: string) => root.dataset.lang === 'en' ? en : zh;
  const get = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#qr-' + id)!;
  const input = (id: string) => get<HTMLInputElement>(id);
  const value = (id: string) => get<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(id).value;
  const canvas = get<HTMLCanvasElement>('canvas'), status = get('status');
  const png = get<HTMLButtonElement>('png'), svg = get<HTMLButtonElement>('svg');
  const level = get<HTMLSelectElement>('level'), file = input('logo');
  let kind = 'text', source = '', loading = false, used = false;
  let logo: HTMLCanvasElement | undefined, previousLevel = level.value;
  let frame = 0, revision = 0, logoRequest = 0;

  function payload() {
    if (kind === 'text') return value('text').trim() ? value('text') : '';
    if (kind === 'url') {
      const url = value('url').trim();
      if (!url) return '';
      if (!/^https?:\/\/[^/\s]/i.test(url) || /[\s\\]/.test(url) || !URL.canParse(url))
        throw new InputError(t('请输入完整的 HTTP 或 HTTPS 网址。','Enter a full HTTP or HTTPS URL.'));
      return url;
    }
    if (kind === 'wifi') {
      if (!value('ssid')) return '';
      if (value('security') !== 'nopass' && !value('pass')) throw new InputError(t('请输入 WiFi 密码。','Enter the WiFi password.'));
      return wifi(value('ssid'), value('security'), value('pass'), input('hidden').checked);
    }
    const name = value('name').trim();
    if (!name) throw new InputError(t('请输入联系人姓名。','Enter a contact name.'));
    if (!input('email').validity.valid) throw new InputError(t('请检查电子邮箱。','Check the email address.'));
    return contact(name, value('phone').trim(), value('email').trim(), value('org').trim());
  }

  function update() {
    revision++;
    cancelAnimationFrame(frame);
    source = '';
    used = false;
    png.disabled = svg.disabled = true;
    canvas.hidden = true;
    canvas.width = 0;
    get('empty').hidden = false;
    get('pass-row').hidden = value('security') === 'nopass';
    status.textContent = loading ? t('正在读取 Logo…','Reading logo…') : '';
    if (loading) return;
    frame = requestAnimationFrame(() => {
      try {
        const data = payload();
        if (!data) return;
        const ink = value('ink'), paper = value('paper'), size = Number(value('size'));
        if ((luminance(paper) + .05) / (luminance(ink) + .05) < 4.5)
          throw new InputError(t('请加深前景色或调亮背景色。','Choose a darker foreground or a lighter background.'));
        const matrix = encode(data, level.value as Level);
        source = render(canvas, matrix, size, ink, paper, logo);
        status.textContent = `${size} × ${size} px · ${level.value}`;
        get('empty').hidden = true;
        canvas.hidden = png.disabled = svg.disabled = false;
      } catch (error) {
        status.textContent = error instanceof InputError ? error.message :
          t('无法生成，请缩短内容或降低纠错等级。','Cannot generate code. Shorten the content or lower error correction.');
      }
    });
  }

  root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(button => button.addEventListener('click', () => {
    if (kind === button.dataset.kind) return;
    kind = button.dataset.kind!;
    root.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    root.querySelectorAll<HTMLElement>('[data-panel]').forEach(panel => panel.hidden = panel.dataset.panel !== kind);
    update();
  }));
  root.addEventListener('input', event => {
    if (event.target === file) return;
    if (event.target === get('security') && value('security') === 'nopass') input('pass').value = '';
    update();
  });

  function resetLogo() {
    logoRequest++;
    file.value = '';
    get('logo').removeAttribute('aria-busy');
    loading = false;
    if (logo) level.value = previousLevel;
    logo = undefined;
    level.disabled = false;
    get('remove').hidden = true;
    get('logo-error').textContent = '';
    update();
  }
  get('remove').addEventListener('click', resetLogo);
  file.addEventListener('change', async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    logoRequest++;
    get('logo-error').textContent = '';
    file.setAttribute('aria-busy', 'true');
    const request = logoRequest;
    loading = true;
    get('remove').hidden = false;
    update();
    try {
      const result = await readLogo(selected);
      if (request !== logoRequest) return;
      if (!logo) previousLevel = level.value;
      logo = result;
      file.removeAttribute('aria-busy');
      level.value = 'H';
      level.disabled = true;
      loading = false;
      update();
    } catch {
      if (request !== logoRequest) return;
      resetLogo();
      get('logo-error').textContent = t('未添加 Logo，请选择有效的 5 MB 以内图片。','Logo skipped. Choose a valid image up to 5 MB.');
    }
  });
  function clear() {
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-panel] input, textarea').forEach(field => {
      if (field instanceof HTMLInputElement && field.type === 'checkbox') field.checked = false;
      else field.value = '';
    });
    resetLogo();
  }
  get('clear').addEventListener('click', clear);
  window.addEventListener('pagehide', clear);

  function download(format: 'png' | 'svg') {
    if (!source) return;
    const current = revision;
    const save = (blob: Blob | null) => {
      if (current !== revision) return;
      if (!blob?.size) {
        status.textContent = t('导出失败，请重试。','Export failed. Try again.');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `qr-code.${format}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      status.textContent = t('已发起下载','Download started') + ` · ${format.toUpperCase()}`;
      // Live edits are silent. Count a result only on its first successful download trigger.
      if (!used) { used = true; track('tool_use', 'generate'); }
      track('tool_export', `download_${format}`);
    };
    if (format === 'png') canvas.toBlob(save, 'image/png');
    else save(new Blob([source], {type: 'image/svg+xml'}));
  }
  png.addEventListener('click', () => download('png'));
  svg.addEventListener('click', () => download('svg'));
}
