// Custom SVG icon library so all UI elements use clean vector illustrations (no emojis)

const ICON_MAP = {
  emblem: `
    <svg viewBox="0 0 64 64" width="44" height="44" fill="none">
      <circle cx="32" cy="32" r="24" stroke="#e4b54f" stroke-width="2.2"/>
      <circle cx="32" cy="32" r="14" stroke="#d49e42" stroke-width="1.6" stroke-dasharray="3 3"/>
      <path d="M32 6V14M32 50V58M6 32H14M50 32H58M14 14L20 20M44 44L50 50M50 14L44 20M20 44L14 50" stroke="#e4b54f" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="32" r="6" fill="#e4b54f"/>
    </svg>`,

  pottery_sherd: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <path d="M16 20C24 14 40 14 48 22L44 48C34 52 24 49 18 40L16 20Z" fill="#b44a32" stroke="#f0c79e" stroke-width="2"/>
      <path d="M19 27C28 24 37 25 46 29" stroke="#f4d6b5" stroke-width="2" stroke-linecap="round"/>
      <path d="M20 35C28 33 36 34 44 37" stroke="#f4d6b5" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round"/>
    </svg>`,

  damaged_map: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <path d="M12 16L27 12L39 17L52 13V47L39 51L26 46L12 50V16Z" fill="#e6cfa3" stroke="#7d562d" stroke-width="2"/>
      <path d="M27 12V46M39 17V51" stroke="#b38958" stroke-width="1.5" stroke-dasharray="3 2"/>
      <path d="M18 33C24 27 32 35 45 25" stroke="#8e3d2b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="44" cy="25" r="3.5" stroke="#8e3d2b" stroke-width="2"/>
    </svg>`,

  steatite_seal: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <rect x="12" y="12" width="40" height="40" rx="5" fill="#ebe3cf" stroke="#8c7555" stroke-width="2.2"/>
      <path d="M18 20H46" stroke="#6f5a3f" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M22 40C22 33 27 30 34 30C39 30 42 33 42 37V42H38V38H26V42H22V40Z" fill="#6f5a3f"/>
      <path d="M40 31L45 26M37 30L39 25" stroke="#6f5a3f" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

  yaksha_statue: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <rect x="18" y="48" width="28" height="8" rx="2" fill="#a87c4f" stroke="#e4c69a" stroke-width="1.6"/>
      <path d="M22 48L24 28C24 23 40 23 40 28L42 48H22Z" fill="#c99c6b" stroke="#f0d5b0" stroke-width="1.8"/>
      <circle cx="32" cy="18" r="7" fill="#c99c6b" stroke="#f0d5b0" stroke-width="1.8"/>
      <path d="M26 32C30 35 34 35 38 32" stroke="#6d4927" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

  lotus_medallion: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <circle cx="32" cy="32" r="22" fill="#c99a5b" stroke="#f3d69b" stroke-width="2"/>
      <path d="M32 14C36 21 36 27 32 32C28 27 28 21 32 14Z" fill="#f6e3ba"/>
      <path d="M32 50C36 43 36 37 32 32C28 37 28 43 32 50Z" fill="#f6e3ba"/>
      <path d="M14 32C21 28 27 28 32 32C27 36 21 36 14 32Z" fill="#f6e3ba"/>
      <path d="M50 32C43 28 37 28 32 32C37 36 43 36 50 32Z" fill="#f6e3ba"/>
      <circle cx="32" cy="32" r="5" fill="#e4b54f" stroke="#6d471d" stroke-width="1.5"/>
    </svg>`,

  stepwell_shrine: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <rect x="10" y="14" width="44" height="38" rx="4" fill="#9a7248" stroke="#e4c89b" stroke-width="2"/>
      <rect x="16" y="20" width="32" height="26" fill="#7c5935"/>
      <rect x="21" y="25" width="22" height="16" fill="#3f7d82"/>
      <path d="M23 32C27 30 31 34 35 32C38 30 40 31 41 32" stroke="#aee3e6" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

  pillar_inscription: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <rect x="24" y="10" width="16" height="38" rx="3" fill="#c99d68" stroke="#f4dab0" stroke-width="2"/>
      <rect x="18" y="48" width="28" height="7" rx="2" fill="#9a7043" stroke="#f4dab0" stroke-width="1.6"/>
      <path d="M28 19H36M28 26H35M28 33H36M28 40H33" stroke="#5b3a1c" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

  surya_astrolabe: `
    <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
      <circle cx="32" cy="34" r="19" fill="#c98836" stroke="#fae09e" stroke-width="2.4"/>
      <circle cx="32" cy="34" r="12" stroke="#4f2d0f" stroke-width="1.8"/>
      <circle cx="32" cy="11" r="4" stroke="#fae09e" stroke-width="2"/>
      <path d="M32 17V51M15 34H49M20 22L44 46M44 22L20 46" stroke="#fae09e" stroke-width="1.6"/>
      <circle cx="32" cy="34" r="4" fill="#fae09e"/>
    </svg>`,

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

export function getIconSvg(key) {
  return ICON_MAP[key] || ICON_MAP.emblem;
}
