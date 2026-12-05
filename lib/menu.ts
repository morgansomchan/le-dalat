/**
 * The menu, as data.
 *
 * Real text in the page, never baked into an image (CLAUDE.md): a dish name a
 * crawler cannot read is a dish a guest cannot search for. Prices are plain
 * numbers in baht so they can be formatted once, consistently.
 *
 * Transcribed from the printed menu the house uses. Where the menu prints two
 * prices side by side for one line — a choice of filling, a second size — the
 * price is the pair, in the order the card prints it. Nothing here is invented:
 * a dish with no price on the card has none here either.
 */

export interface Dish {
  name: string;
  /** One line. What it is, not how it makes you feel. */
  description?: string;
  /**
   * Baht. A pair when the card prints two prices for the one line, in the
   * card's order. Omit for market price, and say so in `note`.
   */
  price?: number | [number, number];
  note?: string;
  /** Marks the dishes the house is known for. */
  signature?: boolean;
}

export interface MenuSection {
  title: string;
  /** Optional line under the section heading. */
  blurb?: string;
  dishes: Dish[];
}

export const MENU: MenuSection[] = [
  {
    title: "Appetizer",
    dishes: [
      {
        name: "Cua dong",
        description: "Fried baby crabs served with spicy sauce",
        price: 330,
      },
      {
        name: "Cha gio",
        description: "Spring rolls filled with panache of pork and mushroom",
        price: 270,
      },
      {
        name: "Cha gio tom",
        description: "Spring rolls with whole prawn filling",
        price: 330,
      },
      {
        name: "Hue flute",
        description:
          "House specialty “flute” with mélange of crabmeat and herbs",
        price: 560,
        signature: true,
      },
      {
        name: "Bi cuon",
        description: "Summer rolls with pork filling",
        price: 230,
      },
      {
        name: "Goi cuon",
        description: "Summer rolls with prawn, pork & herbs filling",
        price: 320,
      },
      {
        name: "Cua cuon",
        description: "Crab meat summer rolls",
        price: 350,
      },
      {
        name: "Cha gio cua",
        description:
          "Imperial spring rolls with crab meat, vermicelli and mushroom filling",
        price: 550,
      },
      {
        name: "Cha lua & Nem chua",
        description: "Plate of Cochinchine cold cuts",
        price: 350,
      },
      {
        name: "Bo / thit heo la lot",
        description:
          "Brochettes of beef or pork rolled in wild betel leaves",
        price: 260,
      },
      {
        name: "Banh cuon / tom",
        description:
          "Steamed flat dumplings filled with pork and shredded mushroom",
        price: [280, 350],
      },
      {
        name: "Banh xeo / hai san",
        description: "Galette Saigonese style or with seafood",
        price: [350, 420],
      },
      {
        name: "Banh khot",
        description: "Crunchy rice cakes topped with shrimp",
        price: 320,
      },
      {
        name: "Banh beo",
        description: "Rice cakes topped with minced prawn and yellow bean paste",
        price: 320,
      },
      {
        name: "Combo",
        description: "Combination of Le Dalat signature appetizers",
        price: 620,
      },
      {
        name: "Muc nhoi thit nuong",
        description: "Stuffed squid with peppered pork and glass noodles",
        price: 480,
      },
      {
        name: "Mum tai",
        description:
          "Pickled fish from Mekong delta served with an array of herbs",
        price: 350,
      },
    ],
  },
  {
    title: "Salad & Vegetables",
    blurb:
      "The lotus, chicken, fish, mushroom, olive, banana flower and pomelo salads are served with prawn crackers.",
    dishes: [
      {
        name: "Goi sen",
        description: "Young lotus stem salad with an array of prawns & pork",
        price: 340,
      },
      {
        name: "Goi ga",
        description:
          "Shredded chicken salad with a blend of traditional herbs",
        price: 320,
      },
      {
        name: "Goi ca",
        description:
          "Thinly-sliced raw fish salad with a concoction of fresh lemon juice and savoury herbs",
        price: 400,
      },
      {
        name: "Goi num",
        description: "Panache of wild mushrooms salad",
        price: 340,
      },
      {
        name: "Goi coc",
        description:
          "Primitive Vietnamese olive in tangy salad dressing (seasonal)",
        price: 350,
      },
      {
        name: "Goi bap chuoi",
        description: "Banana flower bud salad",
        price: 330,
      },
      {
        name: "Goi buoi",
        description:
          "Vietnamese pomelo salad mixed with prawns in unique dressing",
        price: 350,
      },
      {
        name: "Goi tom song",
        description: "Grilled prawn salad cooked in spicy lemon juice",
        price: 1100,
      },
      {
        name: "Goi tom nuong",
        description: "Charcoal-grilled prawns mixed with lemon chili sauce",
        price: 1100,
      },
      {
        name: "Bo tai chanh",
        description: "Beef salad in spicy aromatic sauce",
        price: 350,
      },
      {
        name: "Goi cha lua",
        description: "Spicy Vietnamese sausage salad",
        price: 350,
      },
      {
        name: "Goi dua chuot va bap cai",
        description: "Hoa Ly's refreshing cucumber and cabbage salad",
        price: 320,
      },
      {
        name: "Rau xao",
        description: "Variety of stir-fried vegetables",
        price: 320,
      },
      {
        name: "Verdure",
        description: "Platter of various greens",
        price: 150,
      },
      {
        name: "Do chua",
        description: "Assortment of pickles",
        price: 100,
      },
    ],
  },
  {
    title: "Noodles, Soup & Rice",
    dishes: [
      {
        name: "Pho bo / Wagyu “Imperial”",
        description:
          "Northern Vietnamese beef or Wagyu beef noodle soup with tripe. Meat balls add 50.",
        price: [380, 520],
      },
      {
        name: "Pho ga",
        description: "Hand-shredded chicken noodle soup",
        price: 290,
      },
      {
        name: "Hu tieu",
        description:
          "Vietnamese noodle soup with pork slices, liver & intestine",
        price: 270,
      },
      {
        name: "Mi Cholon",
        description: "Egg noodle soup with pork slices and mini-prawn pancake",
        price: 270,
      },
      {
        name: "Mi Saigon",
        description: "Mi Cholon with pork wontons",
        price: 300,
      },
      {
        name: "Bun cha / Kurobuta",
        description:
          "Charcoal grilled pork or Kurobuta pork served with rice noodles and fresh vegetables",
        price: [360, 520],
      },
      {
        name: "Bun than",
        description:
          "Vermicelli soup with shredded chicken, chopped omelette and dried shrimp",
        price: 250,
      },
      {
        name: "Bun rieu",
        description: "Vietnamese bouillabaisse with crabmeat and prawns",
        price: 340,
      },
      {
        name: "Bun ca",
        description:
          "Rice vermicelli soup with fried Spanish mackerel and Vietnamese sausage",
        price: 320,
      },
      {
        name: "Mang tay nau cua",
        description: "Annamese crab soup with white asparagus",
        price: 350,
      },
      {
        name: "Canh chua / tom",
        description:
          "Fisherman's sweet and sour soup with fish, or with fish & prawn",
        price: [400, 520],
      },
      {
        name: "Bo bun",
        description:
          "Lemongrass-seared beef served with rice vermicelli and Vietnamese greens",
        price: 290,
      },
      {
        name: "Cha gio bun",
        description: "Rice vermicelli served with fried spring rolls and herbs",
        price: 280,
      },
      {
        name: "Bi bun",
        description:
          "Rice vermicelli served with shredded pork and mixed greens",
        price: 280,
      },
      {
        name: "Mieng xao cua",
        description: "Glass noodles sauteed with crab meat and shiitake mushroom",
        price: 490,
      },
      {
        name: "Mi xao so",
        description: "Egg noodles with sautéed clams in pepper sauce",
        price: 300,
      },
      {
        name: "Pho bo kho",
        description: "Vermicelli with braised beef in aromatic Five-Spice broth",
        price: 300,
      },
      {
        name: "Pho cha lua",
        description: "Rice noodle soup with Vietnamese sausage",
        price: 290,
      },
      {
        name: "Bun bo Hue",
        description: "Hue-style spicy beef & pork knuckle vermicelli soup",
        price: 320,
      },
      {
        name: "Com rang",
        description: "Fried rice with Vietnamese lap xuong sausage and pork",
        price: [300, 490],
      },
      {
        name: "Com rang cua",
        description: "Fried rice with crab meat and sprinkled carrot",
        price: [400, 650],
      },
      {
        name: "Com rang trung tom",
        description: "Fried rice in shrimp roe with prawns",
        price: 620,
      },
    ],
  },
  {
    title: "Hot Pot & Grill",
    blurb:
      "Beef, pork and / or prawn. The first price is one choice or any two; the second is all prawn or all three.",
    dishes: [
      {
        name: "Bo nhung dam",
        description: "Saigonese hot pot at the table",
        price: [900, 1200],
      },
      {
        name: "Charbonnade",
        description:
          "Signature barbecue on a copper grill with the house special sauce",
        price: [1800, 2300],
        signature: true,
      },
    ],
  },
  {
    title: "Fish & Shellfish",
    dishes: [
      {
        name: "Chao tom",
        description: "Shrimp brochette on sugarcane",
        price: 580,
      },
      {
        name: "Chao tom chua",
        description: "Crab and prawn croquette served on whole pineapple",
        price: 1350,
      },
      {
        name: "Cha ca",
        description: "Fresh water fish on a sizzling hot plate - specialty of Hanoi",
        price: 590,
      },
      {
        name: "Ca hap",
        description:
          "Steamed carp in soya sauce topped with scallions and ginger",
        price: 980,
      },
      {
        name: "My tho carp",
        description: "Le Dalat signature fried carp standing on bamboo skewers",
        price: 980,
        signature: true,
      },
      {
        name: "Ca kho to",
        description:
          "Caramelized catfish in clay pot flavoured with freshly-grounded cayenne pepper",
        price: 360,
      },
      {
        name: "Luong sa ot",
        description: "Minced eel sauteed in lemongrass",
        price: 380,
      },
      {
        name: "Cua rang muoi",
        description: "Wok-seared crab sauteed in rock salt",
        price: 2400,
      },
      {
        name: "Cua rang me",
        description: "Pan-fried crab in sweet & sour tamarind sauce",
        price: 2400,
      },
      {
        name: "Tom xao sa ot",
        description: "Pan-fried river prawns in lemongrass",
        price: [800, 1350],
      },
      {
        name: "Tom xao trung tom",
        description:
          "King prawn sauteed in shrimp roe served with Vietnamese vermicelli",
        price: 1900,
      },
      {
        name: "Tom rang muoi",
        description: "Wok-seared king prawn in rock salt",
        price: 1900,
      },
      {
        name: "Tom rang me",
        description: "King prawn seared in sweet & sour tamarind sauce",
        price: 1900,
      },
      {
        name: "Banh hoi tom nuong",
        description:
          "Chargrilled king prawn served with Vietnamese fresh vermicelli",
        price: 1950,
      },
      {
        name: "Mi tom hum",
        description:
          "Seared lobster in house special sauce on a bed of egg noodles",
        note: "Market price",
      },
    ],
  },
  {
    title: "Pork, Beef & Lamb",
    dishes: [
      {
        name: "Nem nuong",
        description: "Chargrilled hand-rolled pork balls on skewers",
        price: 390,
      },
      {
        name: "Thit heo nuong da",
        description:
          "Marinated pork chop or Kurobuta grilled over sizzling Mekong River rock",
        price: [490, 680],
      },
      {
        name: "Banh hoi thit quay",
        description:
          "Glazed roast pork served with Vietnamese fresh vermicelli",
        price: 460,
      },
      {
        name: "Suon nuong sa ot",
        description: "Broiled lemongrass-marinated spareribs",
        price: 450,
      },
      {
        name: "Banh hoi thit nuong",
        description:
          "Grilled beef in lemongrass, or pork, with Vietnamese or rice vermicelli",
        price: 420,
      },
      {
        name: "Suon ram",
        description: "Caramelized pork spareribs",
        price: 350,
      },
      {
        name: "Cari cuu",
        description: "Vietnamese lamb curry served with baguette and rice",
        price: 690,
      },
      {
        name: "Thit bo / Thit heo xao sa",
        description:
          "Minced beef or pork stir-fried in lemongrass with hand-cut rice noodles",
        price: 380,
      },
      {
        name: "Thit kho",
        description: "Traditional braised pork in coconut juice",
        price: 350,
      },
      {
        name: "Bo kho",
        description: "“Indochine” beef stew served with baguette",
        price: 580,
      },
    ],
  },
  {
    title: "Chicken & Pigeon",
    dishes: [
      {
        name: "Ga nep",
        description: "Chicken brochette accompanied by deep-fried sticky rice",
        price: 300,
      },
      {
        name: "Canh ga",
        description: "Fried chicken wings",
        price: 250,
      },
      {
        name: "Ga sa ot",
        description: "Chicken sautéed in crushed lemongrass",
        price: 330,
      },
      {
        name: "Ga xao gung",
        description: "Free-range chicken sautéed in ginger strips",
        price: 330,
      },
      {
        name: "Ga roti",
        description:
          "“Indochine” roast chicken au jus with French fries and shredded morning glory salad",
        price: 450,
      },
      {
        name: "Cari ga / vit",
        description:
          "Vietnamese chicken or duck curry coupled with baguette and rice",
        price: [490, 540],
      },
      {
        name: "Bo cau quay",
        description: "Roast pigeon marinated in Five Spices",
        price: 1300,
      },
    ],
  },
  {
    title: "Dessert",
    dishes: [
      {
        name: "Banana flambé",
        description: "Banana flambé in dark rum topped with icing and honey drops",
        price: 290,
      },
      {
        name: "Che bot quay",
        description:
          "Annamese dessert with an assortment of seaweed, white mushroom and ginkgo nuts in coconut milk",
        price: 240,
      },
      {
        name: "Che khoai mon",
        description: "Annamese dessert of taro paste and ginkgo nuts",
        price: 200,
      },
      {
        name: "Sam sa",
        description: "Homemade Vietnamese herb jelly",
        price: 250,
      },
      {
        name: "Thach sa",
        description: "Madame Hoa's favorite lemongrass jelly",
        price: 180,
      },
      {
        name: "Flan",
        description: "Grandma's creme caramel custard",
        price: 260,
      },
      {
        name: "Banh flan trai bo",
        description: "Avocado custard",
        price: 240,
      },
      {
        name: "Banh flan ca phe sua da",
        description: "Vietnamese coffee custard",
        price: 240,
      },
      {
        name: "Che buoi",
        description: "Pomelo sweet soup",
        price: 200,
      },
      {
        name: "Sago & cantaloupe or mango",
        description:
          "Cantaloupe scoops or mango cubes and sago waltzing in coconut milk",
        price: 180,
      },
      { name: "Banana split", price: 250 },
      { name: "Affogato", price: 180 },
      {
        name: "Trai cay tron",
        description: "Mixed fruits",
        price: [280, 450],
      },
      {
        name: "Khem",
        description: "Ice cream",
        price: 140,
      },
    ],
  },
];

/** A note under the menu — allergies, service charge, set menus. */
export const MENU_FOOTNOTE: string | null =
  "Prices in Thai baht. Dishes marked with two prices are priced by choice or by size — the house will talk you through it. Please tell us about allergies when you book.";

export function formatPrice(baht: number | [number, number]): string {
  if (Array.isArray(baht)) {
    return `${formatPrice(baht[0])} / ${formatPrice(baht[1])}`;
  }
  return `${baht.toLocaleString("en-US")}`;
}

export const menuIsPublished = (): boolean =>
  MENU.some((s) => s.dishes.length > 0);
