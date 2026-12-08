// Shared restaurant content, used by server and client components.
// The Onyx is a fictional venue for this demo: replace names, prices and contacts before launch.

export const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const restaurant = {
  name: "The Onyx",
  floor: "Level 61",
  floors: "Levels 60–62",
  mapHref: "https://maps.google.com/?q=Charoen+Krung+Road+Bang+Rak+Bangkok",
  lift: "Take the express lift from the Riverfront Tower lobby to Level 61.",
  parking: "Free valet parking for 3 hours",
  tagline: "Dinner, sixty-one floors above the river.",
  address: ["Riverfront Tower, Level 61", "1032 Charoen Krung Road, Bang Rak", "Bangkok 10500"],
  phone: "+66 2 061 6161",
  phoneHref: "tel:+6620616161",
  email: "reservations@onyx.example",
  line: "@onyxbkk",
  hours: [
    { label: "Dinner buffet", time: "17:30 – 22:30, daily" },
    { label: "Tasting menu", time: "18:00 – 23:00, Wed – Sun" },
    { label: "Sky Bar", time: "17:00 – 01:00, daily" },
  ],
  dressCode:
    "Smart casual. Please no sleeveless shirts for men, sportswear, shorts or flip-flops on Level 61.",
};

// ——— Experiences: what you come for ———

export type ExperienceId = "buffet" | "tasting" | "bar";

export type Experience = {
  id: ExperienceId;
  name: string;
  short: string;
  description: string;
  image: string;
  imageAlt: string;
  duration: string;
  durationMinutes: number;
  times: string[];
  /** Days of week (0 = Sunday) the experience runs. */
  days: number[];
  /** Price per adult in THB, net. `weekend` applies Fri–Sun when set. */
  price: { adult: number; weekend?: number; child?: number; label: string };
};

export const buffetChildPrice = 1450;
export const MAX_GUESTS = 14;

export const experiences: Experience[] = [
  {
    id: "buffet",
    name: "Sunset dinner buffet",
    short: "Dinner buffet",
    description:
      "Seven live stations: seafood on ice, the carving board, a Thai kitchen, pasta, cheese and a dessert room. Fridays to Sundays add Boston lobster and Fine de Claire oysters.",
    image: unsplash("1615141982883-c7ad0e69fd62"),
    imageAlt: "Red snapper, crab legs, scallops and prawns laid out on crushed ice",
    duration: "2½ hours at your table",
    durationMinutes: 150,
    times: ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"],
    days: [0, 1, 2, 3, 4, 5, 6],
    price: { adult: 2890, weekend: 3490, child: buffetChildPrice, label: "per adult, net" },
  },
  {
    id: "tasting",
    name: "Chef's tasting menu",
    short: "Tasting menu",
    description:
      "Eight courses from Chef Laila Okafor, built around Thai produce and French technique. Served at the glass dining room or the chef's table, with an optional wine pairing.",
    image: unsplash("1432139555190-58524dae6a55"),
    imageAlt: "Seared pork loin with roasted potato and charred broccolini on a white plate",
    duration: "About 3 hours",
    durationMinutes: 180,
    times: ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"],
    days: [0, 3, 4, 5, 6],
    price: { adult: 5900, child: 1900, label: "per guest, net" },
  },
  {
    id: "bar",
    name: "Sky Bar & small plates",
    short: "Sky Bar",
    description:
      "Cocktails, champagne by the glass and small plates on the open-air deck. The best seats for sunset go first, so book from 17:30.",
    image: unsplash("1572116469696-31de0f17cc34"),
    imageAlt: "A long backlit bar with shelves of bottles under warm hanging bulbs",
    duration: "Table held for 2 hours",
    durationMinutes: 120,
    times: ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
    days: [0, 1, 2, 3, 4, 5, 6],
    price: { adult: 0, label: "No minimum spend" },
  },
];

/** Slots that catch the sunset over the river (Bangkok sunset is about 17:50 – 18:20 year-round). */
export const sunsetTimes = ["17:30", "18:00"];

// ——— Seating areas ———

export type ZoneId = "indoor" | "outdoor" | "rooftop" | "vip";

export type Zone = {
  id: ZoneId;
  name: string;
  short: string;
  description: string;
  image: string;
  party: [number, number];
  tables: number;
  serves: ExperienceId[];
  note?: string;
  minimumSpend?: number;
  depositRate?: number;
};

export const privateRoomMinimum = 35_000;

export const zones: Zone[] = [
  {
    id: "indoor",
    name: "Glass dining room",
    short: "Indoor",
    description:
      "Floor-to-ceiling windows on three sides, air-conditioned, with the open kitchen in the middle. The calmest choice on hot or rainy nights.",
    image: unsplash("1578474846511-04ba529f0b88"),
    party: [1, 8],
    tables: 14,
    serves: ["buffet", "tasting"],
  },
  {
    id: "outdoor",
    name: "Riverside terrace",
    short: "Outdoor",
    description:
      "Open-air tables along the glass balustrade, facing the Chao Phraya, with fans and heat lamps.",
    image: unsplash("1559339352-11d035aa65de"),
    party: [2, 6],
    tables: 9,
    serves: ["buffet", "tasting"],
    note: "Rain plan: we’ll move your party to the glass dining room.",
  },
  {
    id: "rooftop",
    name: "Sky Deck",
    short: "Rooftop",
    description:
      "The top deck, one floor above the dining room, with lounge seating and a 360° view of the city. Drinks and small plates only.",
    image: unsplash("1583417319070-4a69db38a482"),
    party: [2, 8],
    tables: 10,
    serves: ["bar"],
    note: "Guests 18+ only",
  },
  {
    id: "vip",
    name: "The Orchid private room",
    short: "Private room",
    description:
      "A private room for up to 14 with its own host, river view and sound system. Choose the buffet or the tasting menu.",
    image: unsplash("1550966871-3ed3cdb5ed0c"),
    party: [6, 14],
    tables: 1,
    serves: ["buffet", "tasting"],
    minimumSpend: privateRoomMinimum,
    depositRate: 0.3,
  },
];

// ——— Booking options ———

export const allergens = [
  { id: "shellfish", label: "Shellfish" },
  { id: "fish", label: "Fish" },
  { id: "nuts", label: "Nuts & peanuts" },
  { id: "gluten", label: "Gluten" },
  { id: "dairy", label: "Dairy" },
  { id: "egg", label: "Egg" },
  { id: "soy", label: "Soy" },
  { id: "pork", label: "Pork" },
] as const;

export type AllergenId = (typeof allergens)[number]["id"];

export const occasions = [
  { id: "birthday", label: "Birthday", hint: "We'll bring a candle on a dessert plate with a message of your choice. Add it to the note." },
  { id: "anniversary", label: "Anniversary", hint: "We'll seat you as close to the river view as we can and pour two glasses of champagne." },
  { id: "proposal", label: "Proposal", hint: "Our events team will call you the day before to plan the moment, flowers and photos." },
  { id: "business", label: "Business dinner", hint: "We'll seat you away from the music and bring the bill to the host only." },
  { id: "celebration", label: "Other celebration", hint: "Tell us what you're celebrating in the note." },
] as const;

// ——— Menu ———

export type MenuItem = {
  name: string;
  description: string;
  price?: number;
  image?: string;
  allergens: AllergenId[];
  signature?: boolean;
  vegetarian?: boolean;
  spicy?: boolean;
  weekendOnly?: boolean;
};

export type MenuSection = {
  id: string;
  experience: ExperienceId;
  name: string;
  note?: string;
  items: MenuItem[];
};

export const menu: MenuSection[] = [
  {
    id: "seafood",
    experience: "buffet",
    name: "Seafood on ice",
    note: "Restocked every 20 minutes until 22:00.",
    items: [
      {
        name: "Boston lobster",
        description: "Poached and chilled, split to order, with lemon and Marie Rose sauce.",
        image: unsplash("1615141982883-c7ad0e69fd62"),
        allergens: ["shellfish", "egg"],
        signature: true,
        weekendOnly: true,
      },
      {
        name: "Chilled tiger prawns",
        description: "Poached in court-bouillon and served on ice with lime and nam jim seafood sauce.",
        image: unsplash("1559737558-2f5a35f4523b"),
        allergens: ["shellfish", "fish"],
        spicy: true,
      },
      {
        name: "Salmon & tuna sashimi",
        description: "Norwegian salmon and yellowfin tuna, sliced at the station with fresh wasabi.",
        image: unsplash("1599084993091-1cb5c0721cc6"),
        allergens: ["fish", "soy"],
      },
    ],
  },
  {
    id: "carving",
    experience: "buffet",
    name: "Carving board & hot kitchen",
    items: [
      {
        name: "Australian wagyu striploin",
        description: "Roasted whole, carved at medium-rare, with red wine jus and horseradish cream.",
        image: unsplash("1558030006-450675393462"),
        allergens: ["dairy"],
        signature: true,
      },
      {
        name: "Smoked pork ribs",
        description: "Twelve hours over applewood, glazed with tamarind and palm sugar.",
        image: unsplash("1544025162-d76694265947"),
        allergens: ["pork", "soy"],
      },
      {
        name: "Seafood paella",
        description: "Cooked in a metre-wide pan at the station, with mussels, squid and saffron.",
        image: unsplash("1534080564583-6be75777b70a"),
        allergens: ["shellfish", "fish"],
      },
      {
        name: "Penne arrabbiata",
        description: "Made to order at the pasta station with San Marzano tomato and chilli.",
        image: unsplash("1621996346565-e3dbc646d9a9"),
        allergens: ["gluten"],
        vegetarian: true,
        spicy: true,
      },
    ],
  },
  {
    id: "thai",
    experience: "buffet",
    name: "Thai kitchen",
    items: [
      {
        name: "Choo chee goong",
        description: "Tiger prawns in a thick red curry with kaffir lime, served with jasmine rice.",
        image: unsplash("1559847844-5315695dadae"),
        allergens: ["shellfish", "fish"],
        spicy: true,
      },
      {
        name: "Garden salad bar",
        description: "Twenty seasonal vegetables, grains and dressings, including som tam pounded to order.",
        image: unsplash("1512621776951-a57141f2eefd"),
        allergens: ["nuts", "fish"],
        vegetarian: true,
      },
    ],
  },
  {
    id: "desserts",
    experience: "buffet",
    name: "Dessert room",
    items: [
      {
        name: "Dark chocolate fondant",
        description: "Baked to order with a molten centre, with Chanthaburi durian ice cream if you dare.",
        image: unsplash("1606313564200-e75d5e30476c"),
        allergens: ["dairy", "egg", "gluten"],
        vegetarian: true,
        signature: true,
      },
      {
        name: "Classic tiramisu",
        description: "Mascarpone, espresso and savoiardi, made each afternoon.",
        image: unsplash("1571877227200-a0d98ea607e9"),
        allergens: ["dairy", "egg", "gluten"],
        vegetarian: true,
      },
      {
        name: "Coconut panna cotta",
        description: "Young coconut cream with Thai strawberries and basil seed.",
        image: unsplash("1488477181946-6428a0291777"),
        allergens: ["dairy"],
        vegetarian: true,
      },
    ],
  },
  {
    id: "tasting",
    experience: "tasting",
    name: "Eight courses",
    note: "Seasonal sample menu for December 2026. Photos are illustrative. Vegetarian version available with 24 hours’ notice.",
    items: [
      {
        name: "Oyster, green mango, finger lime",
        description: "Fine de Claire oyster with a chilled nam pla prik granita.",
        image: "/onyx-menu/oysters.jpg",
        allergens: ["shellfish", "fish"],
      },
      {
        name: "Hokkaido scallop, beurre blanc, kaffir lime",
        description: "Seared scallop with a kaffir-lime butter sauce.",
        image: "/onyx-menu/scallops.jpg",
        allergens: ["shellfish", "dairy"],
      },
      {
        name: "Tomato, burrata, Thai basil",
        description: "Heirloom tomatoes from Khao Yai with basil oil.",
        image: "/onyx-menu/burrata.jpg",
        allergens: ["dairy"],
        vegetarian: true,
      },
      {
        name: "Sea bass, beurre noisette, fermented chilli",
        description: "Line-caught sea bass, crisp skin, brown-butter sauce.",
        image: "/onyx-menu/sea-bass.jpg",
        allergens: ["fish", "dairy"],
      },
      {
        name: "Duroc pork loin, burnt apple, broccolini",
        description: "Brined for two days and roasted over charcoal.",
        image: unsplash("1432139555190-58524dae6a55"),
        allergens: ["pork", "dairy"],
        signature: true,
      },
      {
        name: "Wagyu A5, massaman jus, potato",
        description: "Kagoshima wagyu with a reduced massaman curry jus. ฿1,200 supplement.",
        image: unsplash("1558030006-450675393462"),
        allergens: ["nuts", "dairy"],
        signature: true,
      },
      {
        name: "Pre-dessert: lemongrass, yoghurt",
        description: "Lemongrass sorbet on set yoghurt.",
        image: "/onyx-menu/citrus-pre-dessert.jpg",
        allergens: ["dairy"],
        vegetarian: true,
      },
      {
        name: "Strawberry, white chocolate, almond",
        description: "Chiang Mai strawberries, white chocolate crémeux and an almond financier.",
        image: unsplash("1529543544282-ea669407fca3"),
        allergens: ["dairy", "nuts", "egg", "gluten"],
        vegetarian: true,
      },
    ],
  },
  {
    id: "cocktails",
    experience: "bar",
    name: "Cocktails & wine",
    items: [
      {
        name: "Sixty-One Spritz",
        description: "Aperol, watermelon, Thai basil and prosecco.",
        price: 420,
        image: unsplash("1527661591475-527312dd65f5"),
        allergens: [],
        vegetarian: true,
        signature: true,
      },
      {
        name: "Sunset flight",
        description: "Three small cocktails: lemongrass gimlet, mango sour and a rum old fashioned.",
        price: 690,
        image: unsplash("1551024709-8f23befc6f87"),
        allergens: ["egg"],
        vegetarian: true,
      },
      {
        name: "Japanese whisky highball",
        description: "Hibiki Harmony, hand-cut ice and soda.",
        price: 520,
        image: unsplash("1470337458703-46ad1756a187"),
        allergens: [],
        vegetarian: true,
      },
      {
        name: "Champagne by the glass",
        description: "Ruinart Blanc de Blancs, or the bottle at ฿8,900.",
        price: 1150,
        image: "/onyx-menu/champagne-by-the-glass.jpg",
        allergens: [],
        vegetarian: true,
      },
    ],
  },
  {
    id: "bites",
    experience: "bar",
    name: "Small plates",
    items: [
      {
        name: "Wagyu sliders",
        description: "Two brioche sliders with aged cheddar and bacon jam.",
        price: 590,
        image: unsplash("1565299507177-b0ac66763828"),
        allergens: ["gluten", "dairy", "egg", "pork"],
      },
      {
        name: "Sharing board",
        description: "Crispy chicken wings, cheese quesadillas, guacamole and tortilla chips for two to four.",
        price: 990,
        image: unsplash("1600891964599-f61ba0e24092"),
        allergens: ["gluten", "dairy"],
      },
    ],
  },
];

/** A name as it reads mid-sentence: proper names (Sky Bar, Sky Deck, The Orchid) keep their capitals. */
export const inSentence = (name: string) =>
  /^(Sky |The Orchid)/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
/** "View dinner buffet menu", but "View tasting menu" rather than "tasting menu menu". */
export const menuLabel = (name: string) => `View ${inSentence(name)}${/menu$/i.test(name) ? "" : " menu"}`;

export const thb = (n: number) => `฿${n.toLocaleString("en-US")}`;
export const guestLabel = (adults: number, children: number) =>
  `${adults} ${adults === 1 ? "adult" : "adults"}${children ? `, ${children} ${children === 1 ? "child" : "children"}` : ""}`;

export function bookingChangeHours(zone: ZoneId) {
  return zone === "vip" ? 48 : 4;
}

export function bookingPrice(exp: Experience, zone: Zone, date: string | null, adults: number, children: number) {
  if (!exp.price.adult) return null;
  const amount = priceFor(exp, date) * adults + (exp.price.child ?? 0) * children;
  return Math.max(zone.minimumSpend ?? 0, amount);
}

export function priceFor(exp: Experience, isoDate: string | null) {
  if (!isoDate || !exp.price.weekend) return exp.price.adult;
  const day = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  return day === 5 || day === 6 || day === 0 ? exp.price.weekend : exp.price.adult;
}

export function runsOn(exp: Experience, isoDate: string) {
  return exp.days.includes(new Date(`${isoDate}T00:00:00Z`).getUTCDay());
}

// ——— Multi-page site navigation & editorial content ———

export const siteNav = [
  {
    href: "/experiences",
    label: "Dining",
    description: "Sunset buffet, eight-course tasting & Sky Bar",
  },
  {
    href: "/menu",
    label: "Menus",
    description: "Dishes, pairings, prices & dietary filters",
  },
  {
    href: "/spaces",
    label: "Rooms & Rooftop",
    description: "Level 60 salon, Level 61 dining rooms & Level 62 Sky Deck",
  },
  {
    href: "/events",
    label: "Private Events",
    description: "The Orchid suite, floor buyouts & event enquiries",
  },
  {
    href: "/visit",
    label: "Visit",
    description: "Directions, hours, dress code & guest guide",
  },
] as const;

export type FloorAtmosphereItem = {
  id: string;
  floorBadge: string;
  shortTab: string;
  name: string;
  moodLabel: string;
  description: string;
  menus: string;
  capacity: string;
  climate: string;
  image: string;
  imageAlt: string;
  /** Tailwind gradient overlay to tint the backdrop according to the space's atmosphere */
  backdropTint: string;
  /** Radial glow tint for ambient depth */
  ambientGlow: string;
  accentPill: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
};

export const floorAtmospheres: FloorAtmosphereItem[] = [
  {
    id: "rooftop",
    floorBadge: "Level 62 · Open-Air Crown",
    shortTab: "L62 · Sky Deck",
    name: "Sky Deck Rooftop Bar",
    moodLabel: "Twilight Indigo · 360° Breeze",
    description:
      "One flight above the dining room, open to the night sky on all four sides. Low lounge seating, backlit bottle shelves, signature Thai-botanical cocktails and hot small plates until 01:00.",
    menus: "Sky Bar cocktails, champagne & small plates",
    capacity: "Parties of 2–8 · Guests 18+ only",
    climate: "Open-air rooftop breeze · No minimum spend",
    image: unsplash("1583417319070-4a69db38a482", 2200),
    imageAlt: "Bangkok river skyline glowing deep blue and gold from the Level 62 rooftop deck",
    backdropTint: "from-[#071026]/92 via-[#0d1c3d]/72 to-[#070b17]/95",
    ambientGlow: "bg-[#3b66c4]/22",
    accentPill: "border-[#8ab0ff]/35 bg-[#13254c]/75 text-[#c7daff]",
    primaryHref: "/reserve?experience=bar&zone=rooftop&time=17:30",
    primaryLabel: "Book Sky Deck",
    secondaryHref: "/menu?tab=bar",
    secondaryLabel: "See bar list",
  },
  {
    id: "outdoor",
    floorBadge: "Level 61 · River Balustrade",
    shortTab: "L61 · Terrace",
    name: "Riverside Terrace",
    moodLabel: "Golden Hour Amber · Riverfront",
    description:
      "Open-air tables lined right along the western glass balustrade facing the curve of the Chao Phraya. Built for the 17:50 sunset, with an automatic backup table held indoors if rain rolls in.",
    menus: "Sunset dinner buffet or Chef’s tasting menu",
    capacity: "Parties of 2–6 · 9 river-edge tables",
    climate: "Open-air with recessed fans & indoor rain backup",
    image: unsplash("1559339352-11d035aa65de", 2200),
    imageAlt: "Lantern-lit riverside terrace tables overlooking the water at sunset",
    backdropTint: "from-[#23130b]/92 via-[#3b1f10]/65 to-[#100c14]/95",
    ambientGlow: "bg-[#e8a95a]/22",
    accentPill: "border-amber/40 bg-[#3a2110]/75 text-amber",
    primaryHref: "/reserve?experience=buffet&zone=outdoor&time=17:30",
    primaryLabel: "Book sunset terrace",
    secondaryHref: "/spaces#outdoor",
    secondaryLabel: "Terrace details",
  },
  {
    id: "indoor",
    floorBadge: "Level 61 · Main Dining Floor",
    shortTab: "L61 · Glass Room",
    name: "Glass Dining Room",
    moodLabel: "Candlelit Obsidian · Open Kitchen",
    description:
      "Triple-aspect floor-to-ceiling windows frame the river bend while Chef Laila Okafor’s open finishing pass anchors the centre of the room in cooled, acoustic calm.",
    menus: "Sunset dinner buffet or Chef’s tasting menu",
    capacity: "Parties of 1–8 · 14 window & kitchen-view tables",
    climate: "Climate-controlled 22°C · Acoustic ceiling",
    image: unsplash("1578474846511-04ba529f0b88", 2200),
    imageAlt: "Candlelit tables inside a floor-to-ceiling glass dining room above Bangkok",
    backdropTint: "from-[#0c121f]/92 via-[#151e30]/68 to-[#0a0f1a]/95",
    ambientGlow: "bg-champagne/18",
    accentPill: "border-champagne/35 bg-night-2/80 text-champagne",
    primaryHref: "/reserve?experience=tasting&zone=indoor&time=18:30",
    primaryLabel: "Book glass dining room",
    secondaryHref: "/spaces#indoor",
    secondaryLabel: "Room details",
  },
  {
    id: "vip",
    floorBadge: "Level 61 · North Corner Suite",
    shortTab: "L61 · The Orchid",
    name: "The Orchid Private Suite",
    moodLabel: "Emerald & Teak · Private Host",
    description:
      "An enclosed glass-walled corner suite around a single teak table for 6 to 14 guests, complete with independent sound, concealed presentation display and dedicated sommelier service.",
    menus: "Sunset dinner buffet or Chef’s tasting menu",
    capacity: "Parties of 6–14 · Minimum spend ฿35,000 net",
    climate: "Private climate, lighting & audio controls",
    image: unsplash("1550966871-3ed3cdb5ed0c", 2200),
    imageAlt: "Long private teak dining table set with crystal stemware in a corner suite",
    backdropTint: "from-[#0a1817]/92 via-[#122926]/70 to-[#091116]/95",
    ambientGlow: "bg-jade/20",
    accentPill: "border-jade/35 bg-[#0f2623]/80 text-jade",
    primaryHref: "/reserve?zone=vip&adults=8",
    primaryLabel: "Book The Orchid",
    secondaryHref: "/events#enquiry",
    secondaryLabel: "Bespoke setup",
  },
  {
    id: "salon-60",
    floorBadge: "Level 60 · Private Event Floor",
    shortTab: "L60 · River Salon",
    name: "Level 60 River Salon",
    moodLabel: "Warm Bronze · Exclusive Receptions",
    description:
      "An entire private floor below the main restaurant with its own marble bar, cloakroom and wrap-around river glass — built for milestone banquets, weddings and executive dinners.",
    menus: "Custom banquet courses, live stations & open bar tiers",
    capacity: "20–55 seated · Up to 80 standing",
    climate: "Exclusive private lift lobby & AV suite",
    image: unsplash("1519167758481-83f550bb49b3", 2200),
    imageAlt: "Private event salon set with round banquet tables and warm chandeliers",
    backdropTint: "from-[#1f1510]/92 via-[#302017]/68 to-[#0f0d14]/95",
    ambientGlow: "bg-[#d49a6a]/22",
    accentPill: "border-[#e0ad82]/40 bg-[#2b1c14]/80 text-[#ecc39f]",
    primaryHref: "/events#enquiry",
    primaryLabel: "Request event proposal",
    secondaryHref: "/events",
    secondaryLabel: "See all event spaces",
  },
];

export const recommendedSeatings = {
  buffet: { title: "Riverside sunset buffet", time: "17:30", zone: "outdoor" },
  tasting: { title: "Chef’s tasting dinner", time: "18:30", zone: "indoor" },
  bar: { title: "Sunset at the Sky Deck", time: "17:30", zone: "rooftop" },
} satisfies Record<ExperienceId, { title: string; time: string; zone: ZoneId }>;

export const eveningHighlights: Record<
  ExperienceId,
  {
    eyebrow: string;
    schedule: string;
    highlights: string[];
    pairingNote: string;
  }
> = {
  buffet: {
    eyebrow: "Daily · Live kitchens",
    schedule: "17:30 – 22:30 every evening (2½-hour table seating)",
    highlights: [
      "Seven live cooking stations restocked every twenty minutes",
      "Boston lobster & Fine de Claire oysters added Friday to Sunday",
      "A-la-minute chocolate fondant and hand-churned Chanthaburi ice creams",
    ],
    pairingNote: "Free-flow soft drinks included for children; optional champagne & wine packages by the glass or bottle.",
  },
  tasting: {
    eyebrow: "Wed – Sun · Eight courses",
    schedule: "Seatings from 18:00 to 20:30 (allow 3 hours)",
    highlights: [
      "Weekly menu written around twelve Thai farms and small-boat fishermen",
      "Choice of the glass dining room or counter view of the finishing pass",
      "Full vegetarian tasting menu prepared with 24 hours’ notice",
    ],
    pairingNote: "Optional five-glass sommelier wine pairing (฿3,200 net) or house-fermented tea & botanical pairing (฿1,450 net).",
  },
  bar: {
    eyebrow: "Daily · Level 62 open-air",
    schedule: "17:00 – 01:00 every night (no minimum spend)",
    highlights: [
      "360° open-air views over the Chao Phraya bend and Silom skyline",
      "Signature Thai-botanical cocktails, Ruinart by the glass & Japanese highballs",
      "Hot small plates from the Level 61 kitchen served until midnight",
    ],
    pairingNote: "Guests 18+ only. Sunset edge tables (17:00 – 18:00) book out earliest.",
  },
};

export const buffetStations = [
  {
    name: "Seafood on ice",
    cadence: "Restocked every 20 mins",
    detail: "Poached tiger prawns, blue swimmer crab, scallops and — every Friday to Sunday — split Boston lobster and Fine de Claire oysters.",
    image: unsplash("1615141982883-c7ad0e69fd62", 1000),
  },
  {
    name: "Sashimi & raw bar",
    cadence: "Sliced to order",
    detail: "Norwegian salmon, yellowfin tuna and cured local sea bass cut before you with freshly grated wasabi and citrus ponzu.",
    image: unsplash("1599084993091-1cb5c0721cc6", 1000),
  },
  {
    name: "Carving board",
    cadence: "Whole-roasted cuts",
    detail: "Australian wagyu striploin carved medium-rare alongside twelve-hour applewood pork ribs glazed with tamarind and palm sugar.",
    image: unsplash("1558030006-450675393462", 1000),
  },
  {
    name: "Thai kitchen",
    cadence: "Wok & mortar live",
    detail: "Choo chee river prawns, green mango salads pounded to order, charcoal skewers and regional curries over steamed Hom Mali rice.",
    image: unsplash("1559847844-5315695dadae", 1000),
  },
  {
    name: "Pasta & saffron pan",
    cadence: "Pan-tossed a la minute",
    detail: "Hand-cut pasta tossed in San Marzano tomato or truffle butter beside a metre-wide seafood paella pan.",
    image: unsplash("1534080564583-6be75777b70a", 1000),
  },
  {
    name: "Dessert room",
    cadence: "Baked when ordered",
    detail: "Molten dark-chocolate fondant baked to your table number, afternoon-made tiramisu, tropical tarts and artisan cheese.",
    image: unsplash("1606313564200-e75d5e30476c", 1000),
  },
];

export const eveningMoments = [
  {
    time: "17:00",
    title: "Aperitifs on Level 62",
    detail: "The Sky Deck opens first while the river barges still catch full afternoon light.",
  },
  {
    time: "17:50",
    title: "Sunset over the river bend",
    detail: "All year in Bangkok, the sun drops behind the western curve of the Chao Phraya between 17:50 and 18:20.",
  },
  {
    time: "18:30",
    title: "First tasting courses",
    detail: "Candlelight takes over the glass room as Chef Laila’s kitchen begins the eight-course progression.",
  },
  {
    time: "21:30",
    title: "Late highballs above the city",
    detail: "Dinner guests drift upstairs for digestifs and small plates until 01:00.",
  },
];

export const spaceSpecs: Record<
  ZoneId,
  {
    level: string;
    orientation: string;
    climate: string;
    atmosphere: string;
    bestFor: string;
  }
> = {
  indoor: {
    level: "Level 61 · Main floor",
    orientation: "West & south river-facing glass",
    climate: "Climate-controlled (22°C)",
    atmosphere: "Warm candlelight, acoustic ceiling, open finishing kitchen at the centre",
    bestFor: "Tasting dinners, rainy evenings and multi-generational tables",
  },
  outdoor: {
    level: "Level 61 · River edge",
    orientation: "Unobstructed west sunset view",
    climate: "Open-air breeze with recessed fans & automatic rain backup indoors",
    atmosphere: "Lantern-lit two-tops and four-tops right against the glass balustrade",
    bestFor: "17:30 sunset bookings, anniversaries and golden-hour photography",
  },
  rooftop: {
    level: "Level 62 · Upper crown",
    orientation: "360° river & Bangkok skyline",
    climate: "Open-air lounge deck (18+ only)",
    atmosphere: "Low sofas, backlit bar counter and curated downtempo vinyl sets",
    bestFor: "Pre-dinner spritzes, spontaneous date nights and late-night drinks",
  },
  vip: {
    level: "Level 61 · North corner suite",
    orientation: "Private two-wall panorama over Sathorn & the bend",
    climate: "Independent climate, lighting & sound controls",
    atmosphere: "Single long teak table for 6–14 with dedicated sommelier and host",
    bestFor: "Birthdays, family reunions, board dinners and proposals",
  },
};

export const eventVenues = [
  {
    id: "orchid",
    name: "The Orchid Private Room",
    level: "Level 61 · Corner suite",
    seated: "6 – 14 guests",
    standing: "Not applicable (seated dining)",
    minimum: thb(privateRoomMinimum),
    summary:
      "An enclosed glass-walled dining suite with its own dedicated host, concealed screen for presentations and independent music control. Bookable directly online or tailored through our events team.",
    image: unsplash("1550966871-3ed3cdb5ed0c", 1400),
    directReserveHref: "/reserve?zone=vip&adults=8",
  },
  {
    id: "salon-60",
    name: "Level 60 River Salon",
    level: "Level 60 · Private event floor",
    seated: "20 – 55 guests",
    standing: "Up to 80 guests",
    minimum: "฿140,000 net",
    summary:
      "One floor below the main restaurant with its own private bar, cloakroom and wrap-around river windows. Designed for wedding receptions, product launches and company celebrations.",
    image: unsplash("1519167758481-83f550bb49b3", 1400),
  },
  {
    id: "buyout",
    name: "Full Level 61 & Sky Deck Buyout",
    level: "Levels 61 & 62 · Exclusive use",
    seated: "Up to 120 guests",
    standing: "Up to 180 guests",
    minimum: "From ฿420,000 net",
    summary:
      "Take over the glass dining room, riverside terrace and open-air Sky Deck for an entire evening, with custom live stations or a bespoke multi-course menu by Chef Laila Okafor.",
    image: "/onyx-river-dining.webp",
  },
];

export const eventOccasionPackages = [
  {
    title: "Celebrations & milestones",
    detail: "Custom printed menus, floral table styling, a celebration cake from our pastry room and champagne toast on arrival.",
  },
  {
    title: "Corporate & executive hosting",
    detail: "Discreet single-host billing, concealed 4K display, wireless microphones, fast Wi-Fi and pre-selected wine tiers.",
  },
  {
    title: "Proposals & intimate weddings",
    detail: "Sunset terrace corner or private room setup, florist coordination, photographer access before opening and bespoke tasting menu.",
  },
];

export const gettingHere = [
  {
    mode: "BTS Skytrain",
    summary: "Saphan Taksin Station · Exit 3 (6-minute walk)",
    detail: "Walk north along Charoen Krung Road past Wat Yannawa; Riverfront Tower sits on the riverside block with a covered walkway.",
  },
  {
    mode: "River Boat & Hotel Shuttles",
    summary: "Sathorn Pier · Direct boardwalk access",
    detail: "Take the Chao Phraya Express Boat or riverside hotel shuttle to Sathorn Central Pier, then follow the garden path into the tower lobby.",
  },
  {
    mode: "Car & Complimentary Valet",
    summary: "3 hours free valet parking at the main drop-off",
    detail: "Enter from Charoen Krung Soi 38. Present your digital booking confirmation at the Level 61 host desk to validate your valet ticket.",
  },
  {
    mode: "The Express Lift",
    summary: "Ground lobby straight to Level 61 in 48 seconds",
    detail: "Our ground-floor concierge greets guests beside the brass lift bank from 16:45 onwards.",
  },
];

export const goodToKnow = [
  {
    title: "Dress code",
    body: restaurant.dressCode,
  },
  {
    title: "Children & age policy",
    body: `Welcome at the dinner buffet and tasting menu. The buffet is ${thb(buffetChildPrice)} net for ages 4–11 every day, and children under 4 dine free. The Level 62 Sky Deck is 18+ only.`,
  },
  {
    title: "If it rains",
    body: "Every Riverside Terrace reservation has a matching backup table held inside the glass dining room. You never lose your booking to Bangkok weather.",
  },
  {
    title: "Allergies & dietary requests",
    body: "Note allergies when booking and a chef will walk you through the buffet stations. A full vegetarian tasting menu is available with 24 hours’ notice.",
  },
  {
    title: "Arriving late & changes",
    body: "Tables are held for 15 minutes — message us on LINE (@onyxbkk) if traffic holds you up. Standard bookings can be changed online up to 4 hours ahead (48 hours for The Orchid room).",
  },
  {
    title: "Prices, payment & deposits",
    body: "All listed prices are net in THB, inclusive of 7% VAT and 10% service charge. We accept major cards, Thai PromptPay QR and cash. Only The Orchid private room requires a 30% deposit.",
  },
];

export const homeFaqs = [
  {
    question: "What is the dress code for Levels 61 and 62?",
    answer: restaurant.dressCode,
  },
  {
    question: "What happens if it rains while we are booked on the Riverside Terrace?",
    answer:
      "Every Riverside Terrace reservation automatically has a matching backup table held indoors in the Glass Dining Room, so you never lose your evening to Bangkok weather.",
  },
  {
    question: "Are children welcome, and is parking available?",
    answer: `Children are welcome at the sunset buffet (${thb(buffetChildPrice)} net for ages 4–11; under 4 dine free) and the tasting menu. The Level 62 Sky Deck is 18+ only. Guests receive ${restaurant.parking.toLowerCase()} at Riverfront Tower.`,
  },
  {
    question: "Can I change or cancel my reservation online?",
    answer:
      "Yes — use Manage booking in the header anytime to modify your time, party size or notes up to 4 hours before dining (48 hours for The Orchid private suite).",
  },
];
