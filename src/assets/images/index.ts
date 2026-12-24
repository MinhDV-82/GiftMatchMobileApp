export const appImages = {
  prodHerbalTea: require('./prod-herbal-tea-set.jpg'),
  prodSilkScarf: require('./prod-silk-scarf-box.jpg'),
  prodCeramicCandle: require('./prod-ceramic-candle.jpg'),
  prodLeatherJournal: require('./prod-leather-journal-pen.jpg'),
  prodCedarDiffuser: require('./prod-cedar-diffuser.jpg'),
  avatarGuest: require('./avatar-guest.png'),
  themeChristmas: require('./themes/theme-christmas.jpg'),
  themeTet: require('./themes/theme-tet.jpg'),
  themeMidAutumn: require('./themes/theme-mid-autumn.jpg'),
  themeTeachersDay: require('./themes/theme-teachers-day.jpg'),
  themeWomensDay: require('./themes/theme-womens-day.jpg'),
} as const;

export type AppImageKey = keyof typeof appImages;
