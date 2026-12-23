export const appImages = {
  gigiHeroFlipped: require('./gigi-hero-flipped.png'),
  onbSlide1: require('./onb-slide1.png'),
  onbSlide2: require('./onb-slide2.png'),
  onbSlide3: require('./onb-slide3.png'),
  prodHerbalTea: require('./prod-herbal-tea-set.jpg'),
  prodSilkScarf: require('./prod-silk-scarf-box.jpg'),
  prodCeramicCandle: require('./prod-ceramic-candle.jpg'),
  prodLeatherJournal: require('./prod-leather-journal-pen.jpg'),
  prodCedarDiffuser: require('./prod-cedar-diffuser.jpg'),
  avatarGigi: require('./avatar-gigi.png'),
  avatarGuest: require('./avatar-guest.png'),
  themeChristmas: require('./themes/theme-christmas.jpg'),
  themeTet: require('./themes/theme-tet.jpg'),
  themeMidAutumn: require('./themes/theme-mid-autumn.jpg'),
  themeTeachersDay: require('./themes/theme-teachers-day.jpg'),
  themeWomensDay: require('./themes/theme-womens-day.jpg'),
} as const;

export type AppImageKey = keyof typeof appImages;
