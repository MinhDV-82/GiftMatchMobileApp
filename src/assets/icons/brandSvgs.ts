const EMBLEM_CORE =
  '<path d="M126 86C110 58 80 60 85 78C88 88 109 90 126 86Z" fill="#F2B544"/>' +
  '<path d="M130 86C146 58 176 60 171 78C168 88 147 90 130 86Z" fill="#F2B544"/>' +
  '<path d="M95 75C101 70 110 73 116 80" stroke="#FFE49E" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M161 75C155 70 146 73 140 80" stroke="#FFE49E" stroke-width="4" stroke-linecap="round"/>' +
  '<circle cx="128" cy="84" r="12" fill="#E0A12C"/>' +
  '<circle cx="126" cy="81" r="4" fill="#FFE49E"/>' +
  '<rect x="64" y="108" width="128" height="86" rx="24" fill="#EF6B5B"/>' +
  '<path d="M64 170H192V174C192 185.046 183.046 194 172 194H84C72.954 194 64 185.046 64 174V170Z" fill="#DC5646"/>' +
  '<rect x="54" y="84" width="148" height="34" rx="15" fill="#FF9486"/>' +
  '<rect x="66" y="92" width="38" height="6" rx="3" fill="#FFC1B8"/>' +
  '<rect x="116" y="84" width="24" height="110" rx="6" fill="#F2B544"/>' +
  '<rect x="120" y="86" width="6" height="106" rx="3" fill="#FFE49E"/>' +
  '<circle cx="94" cy="146" r="9.5" fill="#23272D"/>' +
  '<circle cx="91" cy="142.5" r="3.2" fill="#FFFFFF"/>' +
  '<circle cx="162" cy="146" r="9.5" fill="#23272D"/>' +
  '<circle cx="159" cy="142.5" r="3.2" fill="#FFFFFF"/>' +
  '<ellipse cx="81" cy="158" rx="9" ry="5.5" fill="#FFB2A6"/>' +
  '<ellipse cx="175" cy="158" rx="9" ry="5.5" fill="#FFB2A6"/>' +
  '<path d="M117 156Q128 168 139 156" stroke="#23272D" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
  '<path d="M188 56L192 67L203 71L192 75L188 86L184 75L173 71L184 67Z" fill="#F2B544"/>' +
  '<path d="M68 62L70.5 68.5L77 71L70.5 73.5L68 80L65.5 73.5L59 71L65.5 68.5Z" fill="#FF9486"/>';

export const brandLogoMarkSvg =
  '<svg width="96" height="96" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">' +
  '<rect x="4" y="4" width="248" height="248" rx="68" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="6"/>' +
  '<circle cx="128" cy="128" r="94" fill="#FFEAE5"/>' +
  EMBLEM_CORE +
  '</svg>';

export const avatarSvgs = {
  gigi:
    '<svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="44" cy="44" r="42.5" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="3"/>' +
    '<circle cx="44" cy="44" r="33" fill="#FFEAE5"/>' +
    '<g transform="scale(0.34375)">' +
    EMBLEM_CORE +
    '</g></svg>',
  guest:
    '<svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><clipPath id="clipGuest"><circle cx="44" cy="44" r="41"/></clipPath></defs>' +
    '<circle cx="44" cy="44" r="42.5" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="3"/>' +
    '<g clip-path="url(#clipGuest)">' +
    '<circle cx="44" cy="34" r="15" fill="#FF9486"/>' +
    '<path d="M18 78C18 62.536 29.64 52 44 52C58.36 52 70 62.536 70 78V86H18V78Z" fill="#EF6B5B"/>' +
    '<path d="M36 54Q44 62 52 54" stroke="#FFEAE5" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '</g>' +
    '<path d="M67 19L69 24.5L74.5 26.5L69 28.5L67 34L65 28.5L59.5 26.5L65 24.5Z" fill="#F2B544"/>' +
    '</svg>',
  female:
    '<svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><clipPath id="clipFem"><circle cx="44" cy="44" r="41"/></clipPath></defs>' +
    '<circle cx="44" cy="44" r="42.5" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="3"/>' +
    '<g clip-path="url(#clipFem)">' +
    '<path d="M24 38C24 23 33 16 44 16C55 16 64 23 64 38V52C64 56 60 58 56 58H32C28 58 24 56 24 52V38Z" fill="#23272D"/>' +
    '<path d="M19 80C19 64 30 56 44 56C58 56 69 64 69 80V88H19V80Z" fill="#EF6B5B"/>' +
    '<rect x="39" y="48" width="10" height="11" rx="5" fill="#F5C0B5"/>' +
    '<circle cx="44" cy="37" r="14.5" fill="#FFD6CE"/>' +
    '<path d="M29 33C31 23 39 20 46 21C53 22 57 26 59 33C54 29 48 27 41 28C35 28.5 31 31 29 33Z" fill="#23272D"/>' +
    '<circle cx="38.5" cy="38.5" r="2.1" fill="#23272D"/>' +
    '<circle cx="49.5" cy="38.5" r="2.1" fill="#23272D"/>' +
    '<ellipse cx="34.5" cy="42.5" rx="2.8" ry="1.6" fill="#FF9486"/>' +
    '<ellipse cx="53.5" cy="42.5" rx="2.8" ry="1.6" fill="#FF9486"/>' +
    '<path d="M40.5 44.5Q44 47.5 47.5 44.5" stroke="#23272D" stroke-width="2" stroke-linecap="round" fill="none"/>' +
    '<rect x="53" y="25" width="7" height="3.5" rx="1.75" fill="#F2B544"/>' +
    '<path d="M35 58L44 65L53 58" stroke="#FCF9F2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
    '</g></svg>',
  male:
    '<svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><clipPath id="clipMale"><circle cx="44" cy="44" r="41"/></clipPath></defs>' +
    '<circle cx="44" cy="44" r="42.5" fill="#F5EFE6" stroke="#E4DDD3" stroke-width="3"/>' +
    '<g clip-path="url(#clipMale)">' +
    '<path d="M18 80C18 64 29.5 55 44 55C58.5 55 70 64 70 80V88H18V80Z" fill="#DC5646"/>' +
    '<rect x="39" y="48" width="10" height="11" rx="5" fill="#F5C0B5"/>' +
    '<circle cx="44" cy="37" r="14.5" fill="#FFD6CE"/>' +
    '<path d="M29 35C29 22 36 17 45 17C54 17 59 22 59 35C56 29 51 27 44 27C37 27 32 29 29 35Z" fill="#23272D"/>' +
    '<circle cx="38.5" cy="38.5" r="2.1" fill="#23272D"/>' +
    '<circle cx="49.5" cy="38.5" r="2.1" fill="#23272D"/>' +
    '<path d="M40.5 44.5Q44 47.5 47.5 44.5" stroke="#23272D" stroke-width="2" stroke-linecap="round" fill="none"/>' +
    '<path d="M36 56L44 66L52 56" stroke="#FCF9F2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
    '<circle cx="55" cy="68" r="3" fill="#F2B544"/>' +
    '</g></svg>',
  partner:
    '<svg width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="44" cy="44" r="42.5" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="3"/>' +
    '<circle cx="44" cy="44" r="33" fill="#FFEAE5"/>' +
    '<path d="M40 60C40 60 22 48.5 22 35.5C22 29 27 24.5 33 24.5C36.8 24.5 39 26.8 40 29C41 26.8 43.2 24.5 47 24.5C53 24.5 58 29 58 35.5C58 48.5 40 60 40 60Z" fill="#EF6B5B"/>' +
    '<path d="M51 64C51 64 38 56 38 46.5C38 41.8 41.6 38.5 46 38.5C48.7 38.5 50.3 40.2 51 41.8C51.7 40.2 53.3 38.5 56 38.5C60.4 38.5 64 41.8 64 46.5C64 56 51 64 51 64Z" fill="#FF9486" stroke="#FFFFFF" stroke-width="2.5"/>' +
    '<path d="M51 46.5L52.6 50.4L56.8 50.8L53.6 53.6L54.6 57.6L51 55.5L47.4 57.6L48.4 53.6L45.2 50.8L49.4 50.4Z" fill="#F2B544"/>' +
    '</svg>',
} as const;

export type AvatarPreset = keyof typeof avatarSvgs;
