const PATHS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  sound: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  menu: '<path d="M4 7.5h16M4 12h16M9 16.5h11"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  forward: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M16 6v12L7 12z"/>',
  replay: '<path d="M5 12a7 7 0 1 0 2.3-5.2"/><path d="M7.5 3v4h4"/>',
  external: '<path d="M10 5H5v14h14v-5M14 5h5v5M19 5l-8 8"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
} as const;

export type IconName = keyof typeof PATHS;

export const icon = (name: IconName, cls = ''): string =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

export const logo = (): string =>
  `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="logo__arch" d="M6 29V14.5a10 10 0 0 1 20 0V29"/><path class="logo__star" d="M16 8.5l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`;
