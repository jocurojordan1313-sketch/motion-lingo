// Media slots. Every place a demo will play is a labeled square:
//   <div class="slot" data-term="hitstop"></div>
// When media.json has a file for that term, the square becomes a looping video.
// Sound terms use data-kind="audio": the square shows a speaker until media.json has
// an audio file, then it becomes a tap-to-play sound button with a waveform.
// To add videos later, only media.json changes: no page or component edits.

export interface MediaEntry {
  /** An animated svg, an mp4/webm URL, an image/gif, or an audio file (mp3/wav/m4a/ogg). */
  src: string;
  /** Optional sound to go with a video demo (adds a small speaker button). */
  audio?: string;
  /** Optional still: shown before a video loads, and in place of a vector loop when motion is turned off. */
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

const isAudio = (src: string) => /\.(mp3|wav|m4a|aac|ogg|oga|flac)(\?|$)/i.test(src);
const isImage = (src: string) => /\.(svg|gif|png|jpe?g|webp|avif)(\?|$)/i.test(src);

/** Fill one slot: a video when the manifest has one, otherwise the labeled square. */
export function fillSlot(el: HTMLElement, media: MediaManifest, opts: SlotOptions = {}): void {
  const id = el.dataset.term ?? '';
  const entry = media[id];
  const name = el.dataset.label || opts.label?.(id) || id;
  const audioKind = el.dataset.kind === 'audio' || (!!entry && isAudio(entry.src));
  el.classList.add('slot');
  el.classList.toggle('slot--audio', audioKind);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', entry?.alt || `${name} example`);
  if (entry && isAudio(entry.src)) {
    el.classList.remove('has-video');
    el.classList.add('has-audio');
    el.removeAttribute('role');
    el.innerHTML = '';
    el.append(soundButton(entry.src, name, 'big'));
  } else if (entry) {
    el.classList.add('has-video');
    el.innerHTML = '';
    if (isImage(entry.src)) {
      const img = document.createElement('img');
      // Vector loops move by themselves, so people who turn motion off get the still.
      const calm = entry.poster && matchMedia('(prefers-reduced-motion: reduce)').matches;
      img.src = calm ? entry.poster! : entry.src; img.alt = ''; img.loading = 'lazy';
      el.append(img);
      if (entry.audio) el.append(soundButton(entry.audio, name, 'mini'));
    } else {
      const v = document.createElement('video');
      Object.assign(v, { src: entry.src, loop: true, muted: true, autoplay: true, playsInline: true, preload: 'metadata' });
      if (entry.poster) v.poster = entry.poster;
      v.setAttribute('muted', '');
      el.append(v);
      if (entry.audio) el.append(soundButton(entry.audio, name, 'mini'));
    }
  } else {
    el.classList.remove('has-video', 'has-audio');
    el.innerHTML = `${audioKind ? WAVE : ''}<span class="slot__play" aria-hidden="true"></span><span class="slot__label"></span>${opts.note === '' ? '' : '<span class="slot__note"></span>'}`;
    el.querySelector('.slot__label')!.textContent = name;
    const note = el.querySelector('.slot__note');
    if (note) note.textContent = audioKind ? 'example sound' : (opts.note ?? 'example video');
  }
}

const WAVE = '<span class="slot__wave" aria-hidden="true">' + '<i></i>'.repeat(9) + '</span>';
let playing: HTMLAudioElement | null = null;

/** A tap-to-play sound. Audio never autoplays; one sound plays at a time. */
function soundButton(src: string, name: string, size: 'big' | 'mini'): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = size === 'big' ? 'slot__sound' : 'slot__sound slot__sound--mini';
  b.setAttribute('aria-label', `Play ${name} sound`);
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = size === 'big' ? `${WAVE}<span class="slot__label"></span><span class="slot__note">tap to play</span>` : '<span aria-hidden="true">♪</span>';
  const label = b.querySelector('.slot__label');
  if (label) label.textContent = name;
  const a = new Audio();
  a.preload = 'none';
  a.src = src;
  const set = (on: boolean) => { b.setAttribute('aria-pressed', String(on)); b.closest('.slot')?.classList.toggle('is-playing', on); };
  a.addEventListener('ended', () => set(false));
  a.addEventListener('pause', () => set(false));
  a.addEventListener('play', () => set(true));
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    if (!a.paused) { a.pause(); a.currentTime = 0; return; }
    if (playing && playing !== a) { playing.pause(); playing.currentTime = 0; }
    playing = a;
    a.play().catch(() => set(false));
  });
  return b;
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
export const slotHTML = (termId: string, label: string, size: '' | 'sm' = '', kind: 'video' | 'audio' = 'video') =>
  `<div class="slot${size ? ' slot--' + size : ''}" data-term="${termId}" data-label="${label.replace(/"/g, '&quot;')}"${kind === 'audio' ? ' data-kind="audio"' : ''}></div>`;
