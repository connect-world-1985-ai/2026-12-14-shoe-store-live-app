export type Colour = { name: string; hex: string };
export type Category = "running" | "casual" | "boots" | "formal" | "kids";
export type Audience = "women" | "men" | "unisex" | "kids";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  audience: Audience;
  priceCents: number;
  description: string;
  details: string;
  image: string;
  colours: Colour[];
  sizes: string[];
  featured: boolean;
};

const road = ["6", "7", "8", "9", "10", "11", "12", "13"];
const pump = ["5", "6", "7", "8", "9", "10", "11"];
const kids = ["10", "11", "12", "13", "1", "2", "3"];

function shoe(
  slug: string,
  fields: Omit<Product, "id" | "slug" | "image"> & { image?: string },
): Product {
  return {
    id: slug,
    slug,
    image: fields.image ?? `/images/products/${slug}.webp`,
    ...fields,
  };
}

export const CATEGORY_LABEL: Record<Category, string> = {
  running: "Running",
  casual: "Casual",
  boots: "Boots",
  formal: "Formal",
  kids: "Kids",
};

export const AUDIENCE_LABEL: Record<Audience, string> = {
  women: "Women",
  men: "Men",
  unisex: "Unisex",
  kids: "Kids",
};

export const catalog: Product[] = [
  shoe("halden-pace", {
    name: "Halden Pace",
    category: "running",
    audience: "unisex",
    priceCents: 12800,
    featured: true,
    description:
      "A daily road shoe in fog mesh, with a moss heel you can actually find in a locker row. Light enough for intervals, cushioned enough for the long way home.",
    details: "Engineered mesh upper, foam midsole, road outsole. The photograph shows Fog. Runs true to size.",
    colours: [
      { name: "Fog", hex: "#c5c8c2" },
      { name: "Ink", hex: "#23262b" },
    ],
    sizes: road,
  }),
  shoe("vesper-tempo", {
    name: "Vesper Tempo",
    category: "running",
    audience: "women",
    priceCents: 14800,
    featured: false,
    description:
      "A midnight knit that pulls on, with one ice-blue line in the sole. For mornings when the pace is the point and the laces would only slow you down.",
    details: "Knit upper, pull-on collar, ice-blue midsole line. The photograph shows Midnight.",
    colours: [
      { name: "Midnight", hex: "#1b2433" },
      { name: "Ice", hex: "#d5e4ea" },
    ],
    sizes: road,
  }),
  shoe("lark-trail", {
    name: "Lark Trail",
    category: "running",
    audience: "men",
    priceCents: 13800,
    featured: false,
    description:
      "Moss mesh, a sand mudguard, and a lug that holds a damp path without looking like expedition gear.",
    details: "Mesh upper, sand rubber mudguard, gum lug sole. The photograph shows Moss.",
    colours: [
      { name: "Moss", hex: "#4d5c3a" },
      { name: "Sand", hex: "#cbb892" },
    ],
    sizes: road,
  }),
  shoe("cinder-glide", {
    name: "Cinder Glide",
    category: "running",
    audience: "women",
    priceCents: 11800,
    featured: false,
    description:
      "Chalk mesh and a clay heel. The foam is the story: easy, tall, and quiet on pavement.",
    details: "Mesh upper, clay heel counter, tall foam midsole. The photograph shows Chalk.",
    colours: [
      { name: "Chalk", hex: "#f2f0ea" },
      { name: "Clay", hex: "#c4897a" },
    ],
    sizes: road,
  }),
  shoe("northline-dash", {
    name: "Northline Dash",
    category: "running",
    audience: "unisex",
    priceCents: 15800,
    featured: false,
    description:
      "A black leather slip-on with a copper vamp and a low white sole. Less a racing flat than a fast shoe you can wear to lunch.",
    details: "Smooth leather upper, copper vamp piece, low white sole. The photograph shows Ink.",
    colours: [
      { name: "Ink", hex: "#1a1a1a" },
      { name: "Copper", hex: "#9a623c" },
    ],
    sizes: road,
  }),
  shoe("quill-court", {
    name: "Quill Court",
    category: "casual",
    audience: "women",
    priceCents: 14200,
    featured: true,
    description:
      "Ivory leather and a tennis-court shape, with no badge on the quarter. The shoe you wear when the rest of the outfit is already talking.",
    details: "Leather upper, tonal stitching, cream cupsole. The photograph shows Ivory.",
    colours: [
      { name: "Ivory", hex: "#f3efe6" },
      { name: "Stone", hex: "#b7b1a6" },
    ],
    sizes: road,
  }),
  shoe("bramble-day", {
    name: "Bramble Day",
    category: "casual",
    audience: "men",
    priceCents: 13200,
    featured: false,
    description:
      "Taupe suede, an off-white sole, and a profile low enough to sit under a turned-up hem.",
    details: "Suede upper, off-white rubber sole. The photograph shows Taupe.",
    colours: [
      { name: "Taupe", hex: "#a89884" },
      { name: "Cocoa", hex: "#6b4f3a" },
    ],
    sizes: road,
  }),
  shoe("marlow-slip", {
    name: "Marlow Slip",
    category: "casual",
    audience: "unisex",
    priceCents: 8800,
    featured: false,
    description:
      "Oat canvas and a vulcanized foxing. On and off without a free hand.",
    details: "Canvas upper, elastic side gores, natural rubber foxing. The photograph shows Oat.",
    colours: [
      { name: "Oat", hex: "#e6d7bf" },
      { name: "Navy", hex: "#243044" },
    ],
    sizes: road,
  }),
  shoe("pebble-walk", {
    name: "Pebble Walk",
    category: "casual",
    audience: "women",
    priceCents: 15400,
    featured: true,
    description:
      "Stone tumbled leather on a sculpted sole. A little weight, and quite a lot of presence.",
    details: "Tumbled leather upper, sculpted bone sole. The photograph shows Stone.",
    colours: [
      { name: "Stone", hex: "#9a958c" },
      { name: "Bone", hex: "#e7e0d4" },
    ],
    sizes: road,
  }),
  shoe("harbor-low", {
    name: "Harbor Low",
    category: "casual",
    audience: "men",
    priceCents: 9800,
    featured: false,
    description:
      "Navy canvas, white laces, a gum sole. The court shoe that never needed a logo.",
    details: "Cotton canvas upper, gum rubber sole. The photograph shows Navy.",
    colours: [
      { name: "Navy", hex: "#1e2a44" },
      { name: "Ecru", hex: "#efe6d6" },
    ],
    sizes: road,
  }),
  shoe("lumen-knit", {
    name: "Lumen Knit",
    category: "casual",
    audience: "women",
    priceCents: 11000,
    featured: false,
    description:
      "A cream knit that pulls on like a sock. The sole is thin and the colour is one note.",
    details: "Knit upper, matching thin sole, no laces. The photograph shows Cream.",
    colours: [
      { name: "Cream", hex: "#f4efe4" },
      { name: "Blush", hex: "#e7cfc6" },
    ],
    sizes: road,
  }),
  shoe("ridge-chelsea", {
    name: "Ridge Chelsea",
    category: "boots",
    audience: "men",
    priceCents: 19800,
    featured: true,
    description:
      "Chestnut leather, elastic gussets, a stacked heel. The boot you can get on while the kettle boils.",
    details: "Polished leather upper, elastic side panels, stacked heel. The photograph shows Chestnut.",
    colours: [
      { name: "Chestnut", hex: "#6b3e29" },
      { name: "Black", hex: "#1c1c1c" },
    ],
    sizes: road,
  }),
  shoe("hearth-field", {
    name: "Hearth Field",
    category: "boots",
    audience: "men",
    priceCents: 21000,
    featured: false,
    description:
      "Umber leather, six eyelets, a commando sole. For wet pavements and weekend trains.",
    details: "Oiled leather upper, six-eyelet lacing, commando sole. The photograph shows Umber.",
    colours: [
      { name: "Umber", hex: "#5a3a28" },
      { name: "Olive", hex: "#3e4634" },
    ],
    sizes: road,
  }),
  shoe("sable-hiker", {
    name: "Sable Hiker",
    category: "boots",
    audience: "unisex",
    priceCents: 18800,
    featured: false,
    description:
      "Olive nubuck and a padded collar. A walking boot that still fits under a coat.",
    details: "Nubuck upper, padded collar, lugged sole, rust stitching. The photograph shows Olive.",
    colours: [
      { name: "Olive", hex: "#3f4a34" },
      { name: "Rust", hex: "#8a4b32" },
    ],
    sizes: road,
  }),
  shoe("frost-moc", {
    name: "Frost Moc",
    category: "boots",
    audience: "women",
    priceCents: 17600,
    featured: false,
    description:
      "Cocoa suede and a cream shearling collar. A cold-morning boot with a soft mouth.",
    details: "Suede upper, shearling collar, crepe sole. The photograph shows Cocoa.",
    colours: [
      { name: "Cocoa", hex: "#6a4636" },
      { name: "Cream", hex: "#f0e6d8" },
    ],
    sizes: road,
  }),
  shoe("iron-last", {
    name: "Iron Last",
    category: "boots",
    audience: "men",
    priceCents: 16800,
    featured: false,
    description:
      "Matte black, a cap toe, dark hardware. The stern one.",
    details: "Matte leather upper, cap toe, dark eyelets, black lug sole. The photograph shows Black.",
    colours: [
      { name: "Black", hex: "#161616" },
      { name: "Graphite", hex: "#3a3a3a" },
    ],
    sizes: road,
  }),
  shoe("atelier-oxford", {
    name: "Atelier Oxford",
    category: "formal",
    audience: "men",
    priceCents: 22000,
    featured: true,
    description:
      "A black wholecut with a closed lace and a leather sole. For rooms with good lighting.",
    details: "Calf leather upper, closed lacing, leather sole. The photograph shows Black.",
    colours: [
      { name: "Black", hex: "#141414" },
      { name: "Oxblood", hex: "#5c1f24" },
    ],
    sizes: road,
  }),
  shoe("vesper-loafer", {
    name: "Vesper Loafer",
    category: "formal",
    audience: "women",
    priceCents: 19000,
    featured: false,
    description:
      "Burgundy, a low vamp, and no metal bit. Polished, then walked in.",
    details: "Leather upper, leather sole, unornamented vamp. The photograph shows Burgundy.",
    colours: [
      { name: "Burgundy", hex: "#6e2430" },
      { name: "Black", hex: "#1a1a1a" },
    ],
    sizes: pump,
  }),
  shoe("quill-monk", {
    name: "Quill Monk",
    category: "formal",
    audience: "men",
    priceCents: 20500,
    featured: false,
    description:
      "Dark brown calf and a single matte buckle. One strap, and no extra ideas.",
    details: "Calf leather upper, single monk strap, leather sole. The photograph shows Brown.",
    colours: [
      { name: "Brown", hex: "#3f2a22" },
      { name: "Black", hex: "#1a1a1a" },
    ],
    sizes: road,
  }),
  shoe("evening-pump", {
    name: "Evening Pump",
    category: "formal",
    audience: "women",
    priceCents: 18000,
    featured: false,
    description:
      "A black pointed pump on a kitten heel. Smooth calf, and nothing added.",
    details: "Calf leather upper, pointed toe, kitten heel. The photograph shows Black.",
    colours: [
      { name: "Black", hex: "#141414" },
      { name: "Nude", hex: "#c9a892" },
    ],
    sizes: pump,
  }),
  shoe("little-lark", {
    name: "Little Lark",
    category: "kids",
    audience: "kids",
    priceCents: 6400,
    featured: true,
    description:
      "A sky-blue runner on a small last. Light, rounded, and easy to get onto a moving child.",
    details: "Mesh upper, white sole, rounded toe, child last. The photograph shows Sky. Sizes are US kids.",
    colours: [
      { name: "Sky", hex: "#7eb6e0" },
      { name: "Coral", hex: "#e78978" },
    ],
    sizes: kids,
  }),
  shoe("pocket-court", {
    name: "Pocket Court",
    category: "kids",
    audience: "kids",
    priceCents: 5800,
    featured: false,
    description:
      "Coral leather, a white sole, and a court shape scaled down. For playgrounds that turn into lunch.",
    details: "Leather upper, white sole, child last. The photograph shows Coral. Sizes are US kids.",
    colours: [
      { name: "Coral", hex: "#e07a6a" },
      { name: "White", hex: "#f7f4ef" },
    ],
    sizes: kids,
  }),
  shoe("button-boot", {
    name: "Button Boot",
    category: "kids",
    audience: "kids",
    priceCents: 7200,
    featured: false,
    description:
      "A tan chelsea with a rounded toe. The elastic does the work.",
    details: "Leather upper, elastic gusset, child last. The photograph shows Tan. Sizes are US kids.",
    colours: [
      { name: "Tan", hex: "#c49a6c" },
      { name: "Navy", hex: "#243044" },
    ],
    sizes: kids,
  }),
  shoe("picnic-slip", {
    name: "Picnic Slip",
    category: "kids",
    audience: "kids",
    priceCents: 4800,
    featured: false,
    description:
      "Sunflower canvas and a white toe cap. The bright pair.",
    details: "Canvas upper, white rubber toe cap, child last. The photograph shows Sunflower. Sizes are US kids.",
    colours: [
      { name: "Sunflower", hex: "#e2b431" },
      { name: "Seafoam", hex: "#b7d3c6" },
    ],
    sizes: kids,
  }),
];

export function categoryImage(category: Category) {
  return `/images/categories/${category}.webp`;
}
