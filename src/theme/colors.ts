export const colors = {
  canvas: '#FCF9F2',
  surface: '#FFFFFF',
  surfaceSubtle: '#FAF8F4',
  surfaceMuted: '#F5EFE6',
  primary: '#EF6B5B',
  primaryPressed: '#D95D4C',
  primarySoft: '#FFF5F3',
  primaryDisabled: '#EFEAE0',
  successSoft: '#EDF7F1',
  warningSoft: '#FEF3C7',
  errorSoft: '#FCE8E2',
  infoSoft: '#E8F6FE',

  textPrimary: '#23272D',
  textSecondary: '#5F6670',
  textMuted: '#8C919C',
  textOnPrimary: '#FFFFFF',
  textBrand: '#B83B2D',
  textSuccess: '#15803D',
  textWarning: '#92400E',
  textError: '#C23E24',
  textInfo: '#0369A1',

  borderSubtle: '#ECE6DA',
  borderControl: '#DFD7CA',
  borderPrimary: '#EF6B5B',
  borderBrandSoft: '#F2D8D2',
  borderBrandDash: '#F2C7BF',
  borderError: '#C23E24',
  borderSuccess: '#CFE3D7',
  borderWarning: '#D99B26',
  borderInfo: '#0369A1',

  iconPrimary: '#23272D',
  iconSecondary: '#5F6670',
  iconBrand: '#EF6B5B',
  iconOnBrand: '#FFFFFF',

  socialGoogleBorder: '#DFD7CA',
  modalScrim: 'rgba(35, 39, 45, 0.45)',
} as const;

export type ColorToken = keyof typeof colors;
