/**
 * Smiledetailing (Минск) — Luxury Atelier Edition Config
 * Каждая из 6 услуг и каждый блок страницы использует 100% уникальную фотографию (0 повторов).
 */
window.STUDIO_CONFIG = {
  brand: "SMILEDETAILING",
  city: "Минск",
  address: "г. Минск, 2-й Брестский пер., 43",
  metro: "ст. м. «Неморшанский сад» / «Петровщина»",
  hours: "Ежедневно, 10:00–20:00",
  masterName: "Михаил",
  phoneDisplay: "+375 (44) 576-23-44",
  phoneRaw: "+375445762344",
  telegramHandle: "smiledetailing",
  viberPhone: "375445762344",
  instagramHandle: "smiledetailing",
  instagramUrl: "https://www.instagram.com/smiledetailing/",
  yandexMapsUrl:
    "https://yandex.by/maps/?text=Smiledetailing%20%D0%9C%D0%B8%D0%BD%D1%81%D0%BA%202-%D0%B9%20%D0%91%D1%80%D0%B5%D1%81%D1%82%D1%81%D0%BA%D0%B8%D0%B9%2043",
  twoGisUrl: "https://2gis.by/minsk/search/Smiledetailing",

  carClasses: [
    { id: "sedan", label: "Седан / купе", short: "Седан", multiplier: 1.0 },
    { id: "crossover", label: "Кроссовер +15%", short: "Кроссовер", multiplier: 1.15 },
    { id: "suv", label: "Внедорожник +30%", short: "Внедорожник", multiplier: 1.3 },
  ],

  filmTypes: [
    { id: "hybrid", label: "Гибрид 180 мкм", microns: 180, finishClass: "finish-gloss", multiplier: 0.74 },
    { id: "tpu", label: "Полиуретан TPU 200 мкм", microns: 200, finishClass: "finish-wet", multiplier: 1.0 },
    { id: "satin", label: "Матовый сатин PPF", microns: 200, finishClass: "finish-satin", multiplier: 1.15 },
  ],

  // 6 услуг — у каждой СВОЯ уникальная фотография
  services: [
    {
      id: "ppf",
      title: "Бронирование плёнкой PPF",
      shortLabel: "Бронирование PPF",
      summary: "Прозрачный полиуретан 200 мкм с самовосстановлением от сколов, гравия и пескоструя. Подворот краёв внутрь панелей.",
      duration: "1–3 дня",
      basePrice: 520,
      days: 1.5,
      verified: false,
      image: "./assets/svc-ppf.jpg",
      imageAlt: "Мокрая установка прозрачной полиуретановой плёнки PPF на капот и фару",
      isPpfLink: true,
    },
    {
      id: "polishing",
      title: "Полировка кузова",
      shortLabel: "Полировка кузова",
      summary: "Многоэтапная абразивная и косметическая коррекция с замером толщины ЛКП. Глубокий зеркальный глянец без голограмм.",
      duration: "1–2 дня",
      basePrice: 600,
      days: 1.5,
      verified: true,
      image: "./assets/svc-polish.jpg",
      imageAlt: "Глубокий зеркальный глянец окрашенного кузова после абразивной полировки",
    },
    {
      id: "interior",
      title: "Химчистка салона",
      shortLabel: "Химчистка салона",
      summary: "Детальная чистка потолка, кожи, сидений, ковролина и багажника. Финишная матовая консервация без жирного блеска.",
      duration: "1 день",
      basePrice: 450,
      days: 1.0,
      verified: true,
      image: "./assets/svc-interior.jpg",
      imageAlt: "Чистый матовый кожаный салон автомобиля после комплексной химчистки",
    },
    {
      id: "ceramic",
      title: "Керамика и кварц 9H",
      shortLabel: "Керамика 9H",
      summary: "Гидрофобный защитный барьер от зимних реагентов, соли и ультрафиолета. Вода и грязь скатываются крупными каплями.",
      duration: "1 день",
      basePrice: 480,
      days: 0.75,
      verified: false,
      image: "./assets/svc-ceramic.jpg",
      imageAlt: "Плотные гидрофобные капли воды на тёмном лаке с керамическим покрытием 9H",
    },
    {
      id: "headlight-polish",
      title: "Полировка и броня оптики",
      shortLabel: "Полировка фар",
      summary: "Восстановление заводской прозрачности матричной и линзовой оптики с возможностью защиты полиуретаном.",
      duration: "2–3 часа",
      basePrice: 90,
      days: 0.25,
      verified: false,
      image: "./assets/svc-optics.jpg",
      imageAlt: "Кристально прозрачная матричная LED-фара после полировки и защиты",
    },
    {
      id: "engine-wheels",
      title: "Диски и подкапотное пространство",
      shortLabel: "Диски + подкапотка",
      summary: "Безопасная диэлектрическая мойка мотора с консервацией и глубокая очистка кованых дисков и суппортов от битума.",
      duration: "3–4 часа",
      basePrice: 130,
      days: 0.25,
      verified: false,
      image: "./assets/svc-wheels.jpg",
      imageAlt: "Идеально чистый кованый диск и тормозной суппорт после глубокой детейлинг-очистки",
    },
  ],

  // Откалиброванные точки на config-car-34.jpg (без наложений)
  hotspots: [
    { id: "front-bumper", label: "Передний бампер", shortTag: "Бампер", basePrice: 520, days: 0.5, weight: 16, x: 24, y: 72, side: "left" },
    { id: "headlights", label: "Оптика (фары, пара)", shortTag: "Фары", basePrice: 150, days: 0.25, weight: 6, x: 40, y: 55, side: "left" },
    { id: "hood", label: "Капот полностью", shortTag: "Капот", basePrice: 580, days: 0.5, weight: 18, x: 34, y: 42, side: "left" },
    { id: "front-fenders", label: "Передние крылья (2 шт.)", shortTag: "Крылья", basePrice: 440, days: 0.5, weight: 12, x: 51, y: 55, side: "right" },
    { id: "mirrors-pillars", label: "Зеркала и стойки", shortTag: "Зеркала", basePrice: 220, days: 0.25, weight: 8, x: 64, y: 39, side: "right" },
    { id: "roof", label: "Крыша полностью", shortTag: "Крыша", basePrice: 560, days: 0.5, weight: 14, x: 55, y: 26, side: "right" },
    { id: "doors-handles", label: "Двери и зоны под ручками", shortTag: "Двери", basePrice: 980, days: 1.0, weight: 16, x: 69, y: 51, side: "right" },
    { id: "rear-trunk", label: "Задние крылья и багажник", shortTag: "Задняя часть", basePrice: 920, days: 1.0, weight: 10, x: 82, y: 44, side: "right" },
  ],

  fullBodyDiscount: 0.12,

  presets: [
    {
      id: "risk-zone",
      label: "Зона риска",
      zones: ["front-bumper", "headlights", "hood", "front-fenders", "mirrors-pillars"],
      services: [],
    },
    {
      id: "full-ppf",
      label: "Весь кузов PPF (−12%)",
      zones: ["front-bumper", "headlights", "hood", "front-fenders", "mirrors-pillars", "roof", "doors-handles", "rear-trunk"],
      services: [],
    },
    {
      id: "gloss-protect",
      label: "Полировка + Керамика",
      zones: ["headlights"],
      services: ["polishing", "ceramic"],
    },
    {
      id: "clean-cabin",
      label: "Химчистка + Диски",
      zones: [],
      services: ["interior", "engine-wheels"],
    },
  ],
};
