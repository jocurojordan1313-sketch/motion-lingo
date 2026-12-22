// Video slots. Every place a demo will play is a labeled square:
//   <div class="slot" data-term="hitstop"></div>
// When media.json has a file for that term, the square becomes a looping video.
// To add videos later, only media.json changes: no page or component edits.

export interface MediaEntry {
  /** mp4/webm URL, or an image/gif. */
  src: string;
  /** Optional still shown before the video loads. */
  poster?: string;
  /** Optional alt text; defaults to the term name. */
  alt?: string;
}
export type MediaManifest = Record<string, MediaEntry>;

export interface SlotOptions {
  /** termId -> label shown inside the empty square. */
  label?: (termId: string) => string;
  /** Small note under the label in empty squares. */
  note?: string;
}

const isImage = (src: string) => /\.(gif|png|jpe?g|webp|avif)(\?|$)/i.test(src);

/** Fill one slot: a video when the manifest has one, otherwise the labeled square. */
export function fillSlot(el: HTMLElement, media: MediaManifest, opts: SlotOptions = {}): void {
  const id = el.dataset.term ?? '';
  const entry = media[id];
  const name = el.dataset.label || opts.label?.(id) || id;
  el.classList.add('slot');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', entry?.alt || `${name} example`);
  if (entry) {
    el.classList.add('has-video');
    el.innerHTML = '';
    if (isImage(entry.src)) {
      const img = document.createElement('img');
      img.src = entry.src; img.alt = ''; img.loading = 'lazy';
      el.append(img);
    } else {
      const v = document.createElement('video');
      Object.assign(v, { src: entry.src, loop: true, muted: true, autoplay: true, playsInline: true, preload: 'metadata' });
      if (entry.poster) v.poster = entry.poster;
      v.setAttribute('muted', '');
      el.append(v);
    }
  } else {
    el.classList.remove('has-video');
    el.innerHTML = `<span class="slot__play" aria-hidden="true"></span><span class="slot__label"></span>${opts.note === '' ? '' : '<span class="slot__note"></span>'}`;
    el.querySelector('.slot__label')!.textContent = name;
    const note = el.querySelector('.slot__note');
    if (note) note.textContent = opts.note ?? 'example video';
  }
}

/** Fill every [data-term] slot under root, and keep filling new ones as they appear. */
export function mountSlots(root: ParentNode, media: MediaManifest, opts: SlotOptions = {}): () => void {
  // Pause videos that are off screen, to save battery.
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = (e.target as HTMLElement).querySelector('video');
    if (v) e.isIntersecting ? v.play().catch(() => {}) : v.pause();
  }));
  const fillAll = (n: ParentNode) => n.querySelectorAll<HTMLElement>('.slot[data-term]:not([data-filled])').forEach(el => {
    el.dataset.filled = '';
    fillSlot(el, media, opts);
    if (el.classList.contains('has-video')) io.observe(el);
  });
  fillAll(root);
  const mo = new MutationObserver(() => fillAll(root));
  mo.observe(root as Node, { childList: true, subtree: true });
  return () => { mo.disconnect(); io.disconnect(); };
}

/** Load the manifest; a missing file just means every slot stays a square. */
export async function loadMedia(url: string): Promise<MediaManifest> {
  try {
    const r = await fetch(url);
    return r.ok ? ((await r.json()) as MediaManifest) : {};
  } catch {
    return {};
  }
}

/** HTML for a slot, for code that builds markup as strings. */
export const slotHTML = (termId: string, label: string, size: '' | 'sm' = '') =>
  `<div class="slot${size ? ' slot--' + size : ''}" data-term="${termId}" data-label="${label.replace(/"/g, '&quot;')}"></div>`;
