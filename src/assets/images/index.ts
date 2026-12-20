export const appImages = {
  gigiHeroFlipped: require('./gigi-hero-flipped.png'),
  gigiHero: require('./gigi-hero.png'),
  onbSlide1: require('./onb-slide1.png'),
  onbSlide2: require('./onb-slide2.png'),
  onbSlide3: require('./onb-slide3.png'),
  prodHerbalTea: require('./prod-herbal-tea-set.jpg'),
  prodSilkScarf: require('./prod-silk-scarf-box.jpg'),
  prodCeramicCandle: require('./prod-ceramic-candle.jpg'),
  prodLeatherJournal: require('./prod-leather-journal-pen.jpg'),
  prodCedarDiffuser: require('./prod-cedar-diffuser.jpg'),
  brandLogoMark: require('./brand-logo-mark.png'),
  brandLogoHorizontal: require('./brand-logo-horizontal.png'),
  avatarGigi: require('./avatar-gigi.png'),
  avatarGuest: require('./avatar-guest.png'),
  avatarFemale: require('./avatar-female.png'),
  avatarMale: require('./avatar-male.png'),
  avatarPartner: require('./avatar-partner.png'),
} as const;

export type AppImageKey = keyof typeof appImages;
