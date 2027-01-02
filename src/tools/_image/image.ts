import { trackTool } from '../../lib/tool-events';

const formats = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' } as const;
type Format = keyof typeof formats;

async function detectFormat(file: File): Promise<Format | undefined> {
  const header = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (header.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (header.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
  if (header.startsWith('RIFF') && header.slice(8) === 'WEBP') return 'image/webp';
}

function validSize(w: number, h: number) {
  return Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0 &&
    Math.max(w, h) <= 8192 && w * h <= 16_000_000;
}

function describe(mime: Format, w: number, h: number, bytes: number) {
  const size = bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(2)} KiB` : `${(bytes / 1048576).toFixed(2)} MiB`;
  return `${mime.slice(6).toUpperCase()} · ${w} × ${h} px · ${size}`;
}

function release(image: HTMLImageElement) {
  if (image.src) URL.revokeObjectURL(image.src);
  image.removeAttribute('src');
}

export function setupImageTool(root: HTMLElement) {
  const text = (zh: string, en: string) => root.lang === 'en' ? en : zh;
  const get = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#img-${id}`)!;
  const file = get<HTMLInputElement>('file');
  const drop = get<HTMLButtonElement>('drop');
  const clear = get<HTMLButtonElement>('clear');
  const format = get<HTMLSelectElement>('format');
  const run = get<HTMLButtonElement>('run');
  const original = get<HTMLImageElement>('original');
  const preview = get<HTMLImageElement>('preview');
  const download = get<HTMLAnchorElement>('download');
  const status = get('status');
  const error = get('error');
  const info = get('info');
  const dimensions = root.dataset.action === 'resize' ? {
    width: get<HTMLInputElement>('width'), height: get<HTMLInputElement>('height'), lock: get<HTMLInputElement>('lock'),
  } : null;
  const sizeError = text('宽高须为 1 至 8192 的整数，总像素不能超过 1600 万。', 'Use whole numbers from 1 to 8,192 px and at most 16 million pixels in total.');
  let busy = false;
  let ready = false;

  function setBusy(value: boolean) {
    busy = value;
    for (const control of [file, drop, clear, format]) control.disabled = value;
    run.disabled = value || !ready;
    if (dimensions) for (const input of Object.values(dimensions)) input.disabled = run.disabled;
  }

  function invalidate() {
    release(preview);
    download.removeAttribute('href');
    download.removeAttribute('download');
    download.hidden = get('result').hidden = true;
    status.textContent = error.textContent = '';
  }

  function reset() {
    invalidate();
    release(original);
    ready = false;
    info.textContent = '';
    original.hidden = clear.hidden = info.hidden = get('replace').hidden = true;
    get('empty').hidden = false;
    if (dimensions) {
      dimensions.width.value = dimensions.height.value = '';
      dimensions.lock.checked = true;
    }
    setBusy(false);
  }

  async function load(files: FileList) {
    if (busy) return;
    reset();
    if (files.length !== 1) {
      error.textContent = text('请一次选择一张图片。', 'Choose one image at a time.');
      return;
    }
    const image = files[0];
    if (image.size > 20 * 1024 ** 2) {
      error.textContent = text('请选择不超过 20 MiB 的图片。', 'Choose an image no larger than 20 MiB.');
      return;
    }
    setBusy(true);
    status.textContent = text('正在读取图片…', 'Reading image…');
    try {
      const mime = await detectFormat(image);
      if (!mime) {
        error.textContent = text('请选择有效的 PNG、JPEG 或 WebP 图片。', 'Choose a valid PNG, JPEG or WebP image.');
        return;
      }
      original.src = URL.createObjectURL(image.slice(0, image.size, mime));
      await original.decode();
      const { naturalWidth: w, naturalHeight: h } = original;
      if (!validSize(w, h)) {
        error.textContent = sizeError;
        return;
      }
      if (dimensions) {
        dimensions.width.value = String(w);
        dimensions.height.value = String(h);
        format.value = mime;
      } else {
        format.value = mime === 'image/png' ? 'image/webp' : 'image/png';
      }
      info.textContent = `${text('原图', 'Original')} ${describe(mime, w, h, image.size)}`;
      original.hidden = clear.hidden = info.hidden = get('replace').hidden = false;
      get('empty').hidden = true;
      ready = true;
    } catch {
      error.textContent = text('图片损坏或浏览器无法读取，请更换图片。', 'This image is damaged or unreadable. Choose another image.');
    } finally {
      if (!ready) release(original);
      status.textContent = '';
      setBusy(false);
    }
  }

  drop.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    if (file.files?.length) void load(file.files);
    file.value = '';
  });
  drop.addEventListener('dragover', event => { event.preventDefault(); drop.classList.add('drag'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('drag');
    if (event.dataTransfer) void load(event.dataTransfer.files);
  });
  clear.addEventListener('click', () => { reset(); drop.focus(); });
  format.addEventListener('change', invalidate);

  if (dimensions) {
    const { width, height, lock } = dimensions;
    let last = width;
    function sync(input: HTMLInputElement) {
      invalidate();
      last = input;
      if (lock.checked) {
        const other = input === width ? height : width;
        const { naturalWidth: w, naturalHeight: h } = original;
        const value = input.valueAsNumber;
        const scaled = input === width ? value * h / w : value * w / h;
        other.value = input.validity.valid ? String(Math.max(1, Math.round(scaled))) : '';
      }
      if (!validSize(width.valueAsNumber, height.valueAsNumber)) error.textContent = sizeError;
    }
    for (const input of [width, height]) input.addEventListener('input', () => sync(input));
    lock.addEventListener('change', () => sync(last));
  }

  run.addEventListener('click', async () => {
    if (busy || !ready) return;
    invalidate();
    const w = dimensions ? dimensions.width.valueAsNumber : original.naturalWidth;
    const h = dimensions ? dimensions.height.valueAsNumber : original.naturalHeight;
    if (!validSize(w, h)) {
      error.textContent = sizeError;
      return;
    }
    const mime = format.value as Format;
    setBusy(true);
    status.textContent = text('正在处理…', 'Processing…');
    const canvas = document.createElement('canvas');
    try {
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error();
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(original, 0, 0, w, h);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, mime, 0.92));
      if (!blob?.size) throw new Error();
      if (blob.type !== mime) {
        status.textContent = '';
        error.textContent = text('此浏览器不支持所选输出格式，请更换格式。', 'Your browser cannot encode this format. Choose another format.');
        return;
      }
      canvas.width = canvas.height = 0;
      preview.src = URL.createObjectURL(blob);
      await preview.decode();
      if (preview.naturalWidth !== w || preview.naturalHeight !== h) throw new Error();
      status.textContent = describe(mime, w, h, blob.size);
      download.href = preview.src;
      download.download = `${dimensions ? `resized-${w}x${h}` : 'converted'}.${formats[mime]}`;
      get('result').hidden = download.hidden = false;
    } catch {
      invalidate();
      error.textContent = text('处理失败，请缩小图片或更换格式重试。', 'Processing failed. Try a smaller image or another format.');
      return;
    } finally {
      canvas.width = canvas.height = 0;
      setBusy(false);
    }
    trackTool('tool_use', dimensions ? 'resize' : 'convert');
  });
  download.addEventListener('click', event => {
    if (!event.defaultPrevented && !download.hidden && download.href) trackTool('tool_export', 'download');
  });
}
