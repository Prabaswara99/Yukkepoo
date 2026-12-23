export const FPS = 30;
export const TOTAL_SEC = 42.0;
export const TOTAL_FRAMES = 1260;
export const SEG = {
  hook: { start: 0, end: 8.5 },
  zoom: { start: 8.5, end: 18.0 },
  twist: { start: 18.0, end: 27.5 },
  riset: { start: 27.5, end: 35.5 },
  loopClose: { start: 35.5, end: 41.8 },
} as const;
export const BEATS = {
  hookDrop: 4.5,
  zoomAction: 12.0,
  twistReveal: 21.0,
  risetStat: 30.0,
  loopQuestion: 38.0,
} as const;
export const VO_ENV: readonly number[] = [];
