// Shows where in the VOD a clip was made, so the moment can be found again
// when the editor can't load the clip (for example, after Twitch detects
// copyrighted audio).

import { LOG } from './config';
import type { ClipSource } from './types';
import { findVod } from './vod';

const BADGE_ID = 'lowband-vod-link';

const parts = (seconds: number): [number, number, number] => {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
};

const clock = (seconds: number): string => {
  const [h, m, s] = parts(seconds);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

interface VodLink {
  label: string;
  url: string | null;
}

// For live clips offsetSeconds is broadcast time. The VOD starts within a few
// seconds of the broadcast, which is close enough for a link.
const resolve = async (src: ClipSource): Promise<VodLink> => {
  const [h, m, s] = parts(src.offsetSeconds);
  try {
    const { vodID } = await findVod(src);
    return {
      label: `Clip point in VOD: ${clock(src.offsetSeconds)}`,
      url: `https://www.twitch.tv/videos/${vodID}?t=${h}h${m}m${s}s`,
    };
  } catch (e) {
    return {
      label: `Clip point: ${clock(src.offsetSeconds)} into the stream (no VOD found: ${(e as Error).message})`,
      url: null,
    };
  }
};

const render = (link: VodLink): void => {
  let el = document.getElementById(BADGE_ID) as HTMLAnchorElement | null;
  if (!el) {
    el = document.createElement('a');
    el.id = BADGE_ID;
    el.target = '_blank';
    el.rel = 'noopener';
    el.title = 'Added by Twitch Low-Bandwidth Clip Editor';
    Object.assign(el.style, {
      position: 'fixed',
      left: '12px',
      bottom: '12px',
      zIndex: '9999',
      padding: '6px 10px',
      borderRadius: '4px',
      background: '#18181b',
      color: '#efeff1',
      font: '13px/1.4 sans-serif',
      textDecoration: 'none',
      opacity: '0.9',
    });
    document.body.append(el);
  }
  el.textContent = link.label;
  if (link.url) el.href = link.url;
  else el.removeAttribute('href');
};

let current = '';

// Shows a link to the clip point on clips.twitch.tv; the in-player popup is
// left alone.
export const showVodLink = (src: ClipSource): void => {
  if (location.hostname !== 'clips.twitch.tv') return;
  const key = `${src.vodID}|${src.broadcastID}|${src.offsetSeconds}`;
  if (key === current) return;
  current = key;
  void resolve(src).then((link) => {
    if (key !== current) return;
    console.info(LOG, link.label, link.url ?? '');
    if (document.body) render(link);
    else document.addEventListener('DOMContentLoaded', () => render(link), { once: true });
  });
};
