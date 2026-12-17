// HUD icons. Artifacts and tools are pixel sprites generated alongside the world
// art (tools/art), so the pack shows exactly what was found in the field. The
// puzzle emblems stay as crisp vector carvings.

const SPRITES = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/ui/*.png', { eager: true, import: 'default' })).map(([path, url]) => [
    path.split('/').pop().replace('.png', ''),
    url
  ])
);

const ICON_MAP = {
  sun: `
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none">
      <circle cx="24" cy="24" r="9" fill="#e4b54f"/>
      <path d="M24 5V11M24 37V43M5 24H11M37 24H43M10.5 10.5L15 15M33 33L37.5 37.5M37.5 10.5L33 15M15 33L10.5 37.5" stroke="#f5d584" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,

  river: `
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none">
      <path d="M6 17C12 11 18 23 24 17C30 11 36 23 42 17" stroke="#6ec7cf" stroke-width="3" stroke-linecap="round"/>
      <path d="M6 27C12 21 18 33 24 27C30 21 36 33 42 27" stroke="#6ec7cf" stroke-width="3" stroke-linecap="round"/>
      <path d="M10 36C15 32 21 39 27 35C32 32 36 37 40 35" stroke="#a6e3e8" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

  lotus: `
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none">
      <path d="M24 10C29 18 29 26 24 34C19 26 19 18 24 10Z" fill="#f3c4c6"/>
      <path d="M24 34C15 30 10 22 10 16C17 17 22 24 24 34Z" fill="#e69da4"/>
      <path d="M24 34C33 30 38 22 38 16C31 17 26 24 24 34Z" fill="#e69da4"/>
      <path d="M11 35H37" stroke="#75a46c" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

  wheel: `
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none">
      <circle cx="24" cy="24" r="15" stroke="#d6ad6d" stroke-width="2.6"/>
      <circle cx="24" cy="24" r="4" fill="#d6ad6d"/>
      <path d="M24 9V39M9 24H39M13.4 13.4L34.6 34.6M34.6 13.4L13.4 34.6" stroke="#d6ad6d" stroke-width="2"/>
    </svg>`,

  moon: `
    <svg viewBox="0 0 48 48" width="34" height="34" fill="none">
      <path d="M31 10C22.5 11.5 17 18.5 18 26.5C19 34 25.5 39 33 38C25.5 41 16 36.5 13 28.5C10 20 15 10.5 24 9.5C26.5 9.2 28.8 9.4 31 10Z" fill="#d7dff4"/>
    </svg>`
};

/** Returns markup for an icon key: a vector emblem, an artifact sprite or a UI sprite. */
export function getIcon(key) {
  if (ICON_MAP[key]) return ICON_MAP[key];
  const url = SPRITES[`icon_${key}`] || SPRITES[key] || SPRITES.emblem;
  return `<img class="px-icon" src="${url}" alt="" draggable="false" />`;
}
