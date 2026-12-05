// The game's main authored data. Edit freely: no code changes needed.
// Times are in game minutes. [centre, spread] pairs are organic values.

import type { DishEffect } from "./gamedata.js";
import type { Organic } from "./core.js";
import { DISHES_DATA, EQUIPMENT_DATA, INGREDIENTS_DATA, LOCATIONS_DATA } from "./gamedata.gen.js";
import type { ClimateData, Container, DishData, EquipmentPiece, Heat, TemperatureId } from "./gamedata.js";
import { MONTHLY_COLUMNS } from "./newspaper-columns.js";
import { MONTHLY_ALMANAC, MONTHLY_GOSSIP, MONTHLY_SEASONAL_NEWS } from "./newspaper-copy.js";

// ---------------------------------------------------------------------------
// The map. One character per tile. See TILE_LEGEND below.
export const MAP: string[] = [
  "######################o###########",
  "#B~~dd~w#::#,,SS,R,O,,,,,,,,,PPPP#",
  "#B~~~~~~#::#,,,,,,,,,,,,,,,,,,,,,#",
  "#~~~~~~~#::#,,,,,,,,,,,,,,,,,,,,,#",
  "o~~~~~~~D::#,,,,,,,,KKj,,,,,,,,,,#",
  "#~~~~~~~#::#,,,,,,,,,,,,,,,,,,,,,#",
  "#~~~~~~~#::#W,,,,,,,,,,,,,,,,,,,,#",
  "#########::#nDnnnnhnnnZnHnDnAnYnV#",
  "#..........#_____________________#",
  "#..........#_==k===k===k=g==k===f#",
  "#.............s.s.s.s.s.s.s.s.s..#",
  "o................................o",
  "#G..............c....c...........#",
  "#.........ctc..ctc..ctc..ctc.....#",
  "#...............c....c..........F#",
  "#...............................F#",
  "###..###........c....c....cc.....#",
  "#X;;;;;#..ctc..ctc..ctc..cttc....#",
  "#b;;;;b#........c....c....cc.....o",
  "#b;;;;b#.........................#",
  "#b;;;;b#.........................#",
  "###E########o#######o#######o#####",
];

export type TileKind =
  "wall" | "floor" | "staff" | "door" | "front" | "stool" | "chair" | "bench" | "table" | "counter" | "furniture";

export interface TileDef {
  kind: TileKind;
  floor: string; // floor colour drawn underneath
  label?: string; // short label drawn on furniture
  name?: string; // name shown in prompts
  interact?: InteractKind;
}

export type InteractKind =
  | "bed"
  | "desk"
  | "wardrobe"
  | "station"
  | "hatch"
  | "tap"
  | "garnish"
  | "frontdoor"
  | "fireplace"
  | "heater"
  | "pantry"
  | "coats"
  | "table"
  | "piesafe"
  | "urn"
  | "breadcase"
  | "bin"
  | "snacks"
  | "gramophone";

const C = {
  wall: "#2a211d",
  window: "#4f6474",
  tap: "#8a6a4a",
  kitchen: "#a39c8e",
  bed: "#7a5c48",
  hall: "#6e5644",
  staff: "#7d5f43",
  entry: "#7c766c",
};

export const TILE_LEGEND: Record<string, TileDef> = {
  "#": { kind: "wall", floor: C.wall },
  n: { kind: "wall", floor: "#4a3a2e", name: "Nook" }, // a gap in the counter wall where a kettle or a coffee pot can stand
  f: { kind: "door", floor: C.staff, name: "Counter flap" }, // the service door through the counter: the keeper only
  r: { kind: "wall", floor: "#3a302a", name: "Let to a tenant" }, // the small tavern's spare room: someone else's storage, locked
  o: { kind: "wall", floor: C.window, name: "Window" }, // rain is heard at the windows
  ".": { kind: "floor", floor: C.tap },
  ";": { kind: "floor", floor: C.entry },
  "~": { kind: "staff", floor: C.bed },
  ":": { kind: "staff", floor: C.hall },
  ",": { kind: "staff", floor: C.kitchen },
  _: { kind: "staff", floor: C.staff },
  D: { kind: "door", floor: C.hall },
  E: { kind: "front", floor: C.entry, label: "Front door", name: "Front door", interact: "frontdoor" },
  s: { kind: "stool", floor: C.tap },
  b: { kind: "bench", floor: C.entry },
  c: { kind: "chair", floor: C.tap },
  t: { kind: "table", floor: C.tap, label: "", name: "Table", interact: "table" },
  "=": { kind: "counter", floor: C.staff, label: "", name: "Counter" },
  g: { kind: "counter", floor: C.staff, label: "Garnishes", name: "Garnish spot", interact: "garnish" }, // drinks, at the bar
  j: { kind: "counter", floor: C.kitchen, label: "Garnishes", name: "Garnish board", interact: "garnish" }, // dishes, in the kitchen
  h: { kind: "furniture", floor: C.kitchen, label: "Kitchen hatch", name: "Kitchen hatch", interact: "hatch" },
  Z: { kind: "furniture", floor: C.staff, label: "Pie safe", name: "Pie safe", interact: "piesafe" },
  A: { kind: "furniture", floor: C.staff, label: "Ale tap", name: "Ale tap", interact: "tap" },
  Y: { kind: "furniture", floor: C.staff, label: "Cider tap", name: "Cider tap", interact: "tap" },
  S: { kind: "furniture", floor: C.kitchen, label: "Stove", name: "Stove", interact: "station" },
  T: { kind: "furniture", floor: C.kitchen, label: "Two-hob stove", name: "Two-hob stove", interact: "station" },
  R: { kind: "furniture", floor: C.kitchen, label: "Griddle", name: "Griddle", interact: "station" },
  O: { kind: "furniture", floor: C.kitchen, label: "Oven", name: "Oven", interact: "station" },
  H: { kind: "furniture", floor: C.staff, label: "Tea kettle", name: "Tea kettle", interact: "station" },
  V: { kind: "furniture", floor: C.staff, label: "Coffee pot", name: "Coffee pot", interact: "station" },
  k: { kind: "counter", floor: C.staff, label: "", name: "Snack spot", interact: "snacks" },
  G: { kind: "furniture", floor: C.tap, label: "♫ Gramophone", name: "Gramophone", interact: "gramophone" }, // a bowl here serves the stools beside it
  K: { kind: "furniture", floor: C.kitchen, label: "Prep table", name: "Prep table", interact: "station" },
  W: { kind: "furniture", floor: C.kitchen, label: "Scrap bin", name: "Scrap bin", interact: "bin" },
  P: { kind: "furniture", floor: C.kitchen, label: "Pantry", name: "Pantry", interact: "pantry" },
  F: { kind: "furniture", floor: C.tap, label: "Fireplace", name: "Fireplace", interact: "fireplace" },
  B: { kind: "furniture", floor: C.bed, label: "Bed", name: "Bed", interact: "bed" },
  d: { kind: "furniture", floor: C.bed, label: "Desk", name: "Desk", interact: "desk" },
  w: { kind: "furniture", floor: C.bed, label: "Wardrobe", name: "Wardrobe", interact: "wardrobe" },
  X: { kind: "furniture", floor: C.entry, label: "Coat rack", name: "Coat rack", interact: "coats" },
};

// ---------------------------------------------------------------------------
// Kitchen equipment: bought at the desk and placed anywhere in the kitchen (or behind the bar), moved
// whenever you like. Not part of the map: the letters below only say where the first ones stand.
// Each piece has one or more slots, each a place to cook: a hob takes a pot or a pan, an oven bakes.

export interface EquipSlot {
  name: string;
  kinds: StationKind[];
}
export interface Equipment {
  id: string;
  name: string;
  label: string;
  icon: string;
  w: number;
  h: number;
  slots: EquipSlot[];
  blurb: string;
  craftingSpeed: number;
  /** Set on a stove's hot-drink slot rather than on the floor. */
  gear?: boolean;
  /** Hot-drink slots a stove has for gear. */
  hotSlots?: number;
  kind?: "piesafe" | "tap" | "urn" | "breadcase" | "fireplace" | "table" | "heater";
  /** Heaters: the warmth it gives while lit. */
  heat?: Heat;
  /** Furniture in the taproom: a table or a seat. */
  seat?: "table" | "chair" | "stool" | "bench";
  /** Tables: chairs that count, and guests who stand at it. */
  seats?: number;
  standing?: number;
  /** The fireplace: stays where the map has it; its hooks cook while the fire's lit. */
  hearth?: boolean;
  /** Gear for a hook over the fire only. */
  hearthOnly?: boolean;
  line?: string;
  tier?: number;
  tap?: string;
  group: EquipGroup;
  fuel?: Fuel;
}

export type EquipGroup = "stoves" | "hearth" | "cookware" | "drinks" | "storage" | "serving" | "taproom";
export const EQUIP_GROUPS: { id: EquipGroup; name: string; icon: string }[] = [
  { id: "stoves", name: "Stoves and ovens", icon: "🍳" },
  { id: "hearth", name: "Hearth and heating", icon: "🔥" },
  { id: "cookware", name: "Pots and pans", icon: "🍲" },
  { id: "drinks", name: "Drinks", icon: "🍺" },
  { id: "storage", name: "Storage", icon: "🗄️" },
  { id: "serving", name: "Serving", icon: "🍽️" },
  { id: "taproom", name: "Tables and seats", icon: "🪑" },
];
export type Fuel = "wood";
export const FUELS: Record<Fuel, { icon: string; name: string }> = { wood: { icon: "🪵", name: "wood" } };

const HOT_DRINK_KINDS: StationKind[] = ["kettle", "coffee"];
const isHotDrinkSlot = (s: EquipSlot) => s.kinds.every((k) => HOT_DRINK_KINDS.includes(k));
const STORAGE_KIND: Record<string, Equipment["kind"]> = {
  pie: "piesafe",
  ale: "tap",
  cider: "tap",
  tea: "urn",
  bread: "breadcase",
};

function placedPiece(e: EquipmentPiece): Equipment {
  const shape = e.shape ?? ["#"];
  const holds = e.holds ?? [];
  const slots: EquipSlot[] =
    e.type === "crafting"
      ? (e.slots ?? []).filter((sl) => !isHotDrinkSlot(sl))
      : e.type === "gear"
        ? [{ name: e.name, kinds: e.usedIn ?? [] }]
        : [];
  const kind = e.hearth
    ? "fireplace"
    : e.type === "heater"
      ? "heater"
      : e.seat === "table"
        ? "table"
        : STORAGE_KIND[holds[0] ?? ""];
  return {
    id: e.id,
    name: e.name,
    label: e.hearth ? "Fireplace" : e.name,
    icon: e.icon,
    w: shape[0].length,
    h: shape.length,
    slots,
    blurb: e.text?.shopCard ?? "",
    craftingSpeed: e.craftingSpeed ?? 1,
    gear: e.type === "gear" || undefined,
    hotSlots: (e.slots ?? []).filter(isHotDrinkSlot).length || undefined,
    kind,
    tap: kind === "tap" ? holds[0] : undefined,
    group: e.shopTab,
    fuel: e.fuel,
    hearth: e.hearth,
    hearthOnly: e.hearthOnly,
    line: e.line,
    tier: e.tier,
    seat: e.seat,
    seats: e.seats,
    standing: e.standing,
    heat: e.heat,
  };
}

export const EQUIPMENT_PIECES: EquipmentPiece[] = EQUIPMENT_DATA.equipment;
export const EQUIPMENT: Equipment[] = EQUIPMENT_PIECES.filter(
  (e) =>
    e.type === "crafting" || e.type === "storage" || e.type === "gear" || e.type === "furniture" || e.type === "heater",
).map(placedPiece);
/** Owned and used, never placed: utensils and trays. */
export const CARRIED: EquipmentPiece[] = EQUIPMENT_PIECES.filter((e) => e.type === "utensil" || e.type === "tray");
export const pieceById = (id: string) => EQUIPMENT_PIECES.find((e) => e.id === id);

/** The best piece of a line the keeper has. Tier 1 of every line comes with the inn. */
export function bestInLine(owned: Set<string>, line: string): EquipmentPiece | undefined {
  return EQUIPMENT_PIECES.filter((e) => e.line === line && (e.tier === 1 || owned.has(e.id))).sort(
    (a, b) => (b.tier ?? 0) - (a.tier ?? 0),
  )[0];
}
/** The best utensil the keeper has for a kind of slot (a pot for the stove, a pan for the griddle). */
export function utensilFor(owned: Set<string>, kind: string): EquipmentPiece | undefined {
  const line = EQUIPMENT_PIECES.find((e) => e.type === "utensil" && e.usedIn?.includes(kind as StationKind))?.line;
  return line ? bestInLine(owned, line) : undefined;
}
export const PIE_SAFE_CAPACITY = pieceById("pieSafe")?.capacity?.batches ?? 4;
export const URN_CAPACITY = pieceById("teaUrn")?.capacity?.servings ?? 8;
export const BREAD_CASE_BATCHES = pieceById("breadCase")?.capacity?.batches ?? 3;

export const dishData = (recipeId: string) => DISHES_DATA.dishes.find((d) => d.id === currentDishId(recipeId));
/** Tray slots one serving of this takes. */
export const traySlotsOf = (recipeId: string) => dishData(recipeId)?.traySlots ?? 1;

/** Ids from before the game data files, as old saves have them. */
export const LEGACY_EQUIPMENT_ID: Record<string, string> = {
  stove1: "woodStove",
  stove2: "twoHobStove",
  range: "rangeStove",
  oven: "breadOven",
  prep: "prepTable",
  kettle: "teaKettle",
  copperkettle: "copperKettle",
  urn: "teaUrn",
  coffee: "coffeePot",
  alekeg: "aleBarrel",
  ciderkeg: "ciderBarrel",
  piesafe: "pieSafe",
  trays: "widerTray",
};
export const currentEquipmentId = (id: string) => LEGACY_EQUIPMENT_ID[id] ?? id;

/** Where the first equipment stands, by map letter. */
export const EQUIPMENT_OF_TILE: Record<string, string> = {
  t: "squareTable",
  c: "chair",
  s: "stool",
  b: "bench",
  F: "openHearth",
  S: "woodStove",
  T: "twoHobStove",
  O: "breadOven",
  K: "prepTable",
  H: "teaKettle",
  V: "coffeePot",
  Z: "pieSafe",
  A: "aleBarrel",
  Y: "ciderBarrel",
};
/** What's under an equipment letter once it's lifted off the map. */
export const UNDER_EQUIPMENT: Record<string, string> = {
  t: ".",
  c: ".",
  s: ".",
  b: ";",
  F: "F",
  S: ",",
  T: ",",
  R: ",",
  O: ",",
  K: ",",
  H: "n",
  V: "n",
  Z: "n",
  A: "n",
  Y: "n",
};
/** Tiles equipment can stand on: the kitchen floor, behind the bar, and the nooks in the counter wall. */
export const PLACEABLE_ON = [",", "_", "n"];

/** Which drink each tap letter pours. */
export const TAP_OF_TILE: Record<string, string> = { A: "ale", Y: "cider" };

export const ROOM_LABELS: { text: string; x: number; y: number }[] = [
  { text: "Bedroom", x: 4, y: 5.6 },
  { text: "Kitchen", x: 22, y: 6.2 },
  { text: "Taproom", x: 20, y: 11.6 },
  { text: "Coat hall", x: 4, y: 19.8 },
];

// ---------------------------------------------------------------------------
// The inns you can start in. Each has its own map, room names, hanging lamps and which rooms open onto
// which (for how sound carries). The equipment drawn on a map is where it starts; it can be moved.

export type InnId = "medium" | "small";
export interface Inn {
  id: InnId;
  name: string;
  icon: string;
  blurb: string;
  back: string; // flavour on the back of its card
  traits: string[];
  map: string[];
  rooms: { text: string; x: number; y: number }[];
  lamps: { x: number; y: number; r: number }[];
  roomLinks: [string, string][];
  /** Equipment that comes used: worn in to level 2 with one trait, and part worn down, like a piece off the tinker's cart. */
  startUsed?: string[];
}

/**
 * The small tavern: the real start. Two four-seat tables and three stools, a small fire, the gramophone,
 * a used two-hob stove, a kettle, one barrel of ale and the pantry. No oven, no prep table. The kitchen's spare
 * room is let to a tenant as storage.
 */
export const SMALL_MAP: string[] = [
  "####o#######o#########",
  "#B~ddw#,,TT,PPP#rrrrr#",
  "#B~~~~#,,,,,,,,#rrrrr#",
  "#~~~~~#,,,,,,,,#rrrrr#",
  "#~~~~~#W,,,,,,j#rrrrr#",
  "###D###nDnHnAn##rrrrr#",
  "#.....#_______#......#",
  "#G....#==g=k=f#......#",
  "#.......s.s.s........#",
  "o...c...............F#",
  "#..ctc.........c....F#",
  "#...c.........ctc....#",
  "#..............c.....o",
  "####o###E######o######",
];

export const INNS: Inn[] = [
  {
    id: "small",
    name: "A small tavern",
    icon: "🏠",
    traits: ["easiest start", "cosy", "one keeper"],
    startUsed: ["twoHobStove"],
    blurb:
      "Two tables, three stools at a short bar, a small fire. A used two-hob stove, a kettle and a barrel of ale; no oven yet. The spare room is let to a tenant.",
    back: "One fire, one keeper, and a room small enough to hear every order. By the end of the week you'll know every face.",
    map: SMALL_MAP,
    rooms: [
      { text: "Bedroom", x: 3.5, y: 3.6 },
      { text: "Kitchen", x: 11, y: 3.4 },
      { text: "Let out", x: 18.5, y: 3.2 },
      { text: "Taproom", x: 10, y: 11.2 },
    ],
    lamps: [
      { x: 3.5, y: 2.5, r: 3.5 }, // bedroom
      { x: 11, y: 2.5, r: 4 }, // kitchen
      { x: 10, y: 6.5, r: 3.5 }, // behind the bar
      { x: 4.5, y: 10, r: 4.5 },
      { x: 15.5, y: 10, r: 4.5 }, // over the tables
    ],
    roomLinks: [
      ["bedroom", "taproom"],
      ["kitchen", "taproom"],
    ],
  },
  {
    id: "medium",
    name: "The big tavern",
    icon: "🏰",
    traits: ["harder", "busy", "needs staff"],
    blurb:
      "Six tables, a long bar, an oven and pies, a coat hall. Lively, and a lot for one keeper: you'll lose some guests at the busy times.",
    back: "Long tables, a bread oven warm from dawn, and a crowd most nights. It wants more hands than you've got, for now.",
    map: MAP,
    rooms: ROOM_LABELS,
    lamps: [
      { x: 4.5, y: 3.5, r: 4 }, // bedroom
      { x: 10, y: 5, r: 2.5 }, // hall
      { x: 17, y: 3.5, r: 5 },
      { x: 27, y: 3.5, r: 5 }, // kitchen
      { x: 5.5, y: 11, r: 5 }, // taproom, by the door side
      { x: 16, y: 9.5, r: 5 },
      { x: 26, y: 9.5, r: 5 }, // along the counter
      { x: 3.5, y: 18.5, r: 3.5 }, // coat hall
    ],
    roomLinks: [
      ["bedroom", "hall"],
      ["hall", "taproom"],
      ["kitchen", "taproom"],
      ["entry", "taproom"],
    ],
  },
];
/** An inn by id. Saves from before there was a choice are in the big tavern. */
export const innOf = (id: InnId | undefined): Inn => INNS.find((i) => i.id === (id ?? "medium")) ?? INNS[0];

// ---------------------------------------------------------------------------
// Tags, ingredients, recipes.
// Tags are deliberately a little evocative, and few ingredients share one.

export type StationKind = "stove" | "griddle" | "oven" | "kettle" | "coffee" | "prep";

export interface Ingredient {
  id: string;
  name: string;
  description: string;
  icon: string;
  tags: string[];
  worth: number;
  roles: string[];
  unit: string;
}

export const INGREDIENTS: Ingredient[] = INGREDIENTS_DATA.ingredients.map((x) => ({
  id: x.id,
  name: x.name,
  description: x.description,
  icon: x.icon,
  tags: x.tags,
  worth: x.worth,
  roles: x.roles,
  unit: x.unit,
}));
const ingredientById = (id: string) => INGREDIENTS.find((x) => x.id === id);
/** The cheapest ingredient that fills a role (a liquid: water). */
export const defaultForRole = (role: string) =>
  INGREDIENTS.filter((x) => x.roles.includes(role)).sort((a, b) => a.worth - b.worth)[0];

export type ItemKind = "food" | "drink";

export interface IngredientChoice {
  pick: [min: number, max: number];
  options: { id: string; units: number }[];
}

export interface Recipe {
  id: string;
  name: string;
  kind: ItemKind;
  station: StationKind | "tap";
  baseTags: string[];
  /** Always in it, chosen for you: the dish's fundamentals ("liquid" filled by water). */
  fundamental: { id: string; units: number; role?: string }[];
  base: IngredientChoice;
  optional: IngredientChoice;
  /** Every ingredient the player could choose, base and optional. */
  options: string[];
  blurb?: string;
  minutes: Organic;
  tended?: boolean;
  servings?: Organic;
  storedIn?: "piesafe" | "urn";
  internal?: boolean;
  batch?: string;
  icon: string;
  needs?: { hunger: number; thirst: number; warmth: number };
  boughtAs?: string;
  /** Set in a bowl on a table, on the house; never on the bill of fare. */
  tableSnack?: boolean;
}

const NO_CHOICE: IngredientChoice = { pick: [0, 0], options: [] };
const resolveUse = (u: { id?: string; role?: string; units: number }) => ({
  id: u.id ?? defaultForRole(u.role!)?.id ?? "",
  units: u.units,
  role: u.role,
});

function recipeOf(d: DishData): Recipe {
  const needs = {
    hunger: d.effects?.needs?.hunger ?? 0,
    thirst: d.effects?.needs?.thirst ?? 0,
    warmth: d.effects?.needs?.warmth ?? 0,
  };
  const base = d.ingredients
    ? { pick: d.ingredients.base.pick, options: d.ingredients.base.options.map(resolveUse) }
    : NO_CHOICE;
  const optional = d.ingredients
    ? { pick: d.ingredients.optional.pick, options: d.ingredients.optional.options.map(resolveUse) }
    : NO_CHOICE;
  return {
    id: d.id,
    name: d.name,
    icon: d.icon,
    kind: needs.thirst > needs.hunger ? "drink" : "food",
    station: d.madeAt?.kinds[0] ?? "tap",
    baseTags: d.tags,
    fundamental: (d.ingredients?.fundamental ?? []).map(resolveUse),
    base,
    optional,
    options: [...new Set([...base.options, ...optional.options].map((o) => o.id))],
    blurb: d.text?.craftingStation,
    minutes: d.minutes ?? [0, 0],
    tended: d.tended,
    servings: d.batch?.servings,
    storedIn: d.batch?.storedIn === "pieSafe" ? "piesafe" : undefined,
    batch: d.batch?.calledWhenReady,
    needs,
    boughtAs: d.boughtAs,
    tableSnack: d.tableSnack,
  };
}

/** Hot water for tea: a step at the kettle, not a dish. */
const BOIL_THE_KETTLE: Recipe = {
  id: "water",
  internal: true,
  name: "Boil the kettle",
  icon: "♨️",
  kind: "drink",
  station: "kettle",
  baseTags: ["warm"],
  fundamental: [{ id: "water", units: 3 }],
  base: NO_CHOICE,
  optional: NO_CHOICE,
  options: [],
  blurb:
    "Boil the kettle once, then steep a cup at a time, each with the leaf its drinker likes, until the water's gone.",
  minutes: [4, 1],
  servings: [3, 0.8],
};

export const RECIPES: Recipe[] = [
  ...DISHES_DATA.dishes.filter((d) => !d.tableSnack || d.madeAt).map(recipeOf),
  BOIL_THE_KETTLE,
];

/** Dish ids from before the game data files, as old saves have them. */
export const LEGACY_DISH_ID: Record<string, string> = { fish: "friedFish" };
export const currentDishId = (id: string) => LEGACY_DISH_ID[id] ?? id;

// Snack bowls: table snacks from data/dishes.json, on the house. Made at a station in a batch, or bought ready.
export interface Snack {
  id: string;
  name: string;
  icon: string;
  tags: string[];
  blurb?: string;
  /** Added to the thirst of each guest eating from it, per game hour. */
  thirstPerHour: number;
  /** What it does to whoever eats from it (patience, hunger, thirst, openness, a tag flip), each with the line its card shows. */
  effects: DishEffect[];
  /** The ingredient it comes ready as, if it can be bought. */
  boughtAs?: string;
  /** The station kind it's made at, if it can be made. */
  madeAt?: StationKind;
  praise: string[];
  complaints: string[];
}

export const SNACKS: Snack[] = DISHES_DATA.dishes
  .filter((d) => d.tableSnack)
  .map((d) => ({
    id: d.id,
    name: d.name,
    icon: d.icon,
    tags: d.tags,
    blurb: d.text?.snackBowl,
    thirstPerHour: (d.effects?.onConsuming ?? []).reduce((a, e) => a + (e.thirst ?? 0), 0),
    effects: d.effects?.onConsuming ?? [],
    boughtAs: d.boughtAs,
    madeAt: d.madeAt?.kinds[0],
    praise: d.text?.patronPraises ?? [],
    complaints: d.text?.patronComplaints ?? [],
  }));

// Garnishes: ingredients with the garnish role, each for the containers it suits.
export interface Garnish {
  id: string;
  name: string;
  tags: string[];
  icon: string;
  garnishFor: Container[];
}

export const GARNISHES: Garnish[] = INGREDIENTS_DATA.ingredients
  .filter((x) => x.roles.includes("garnish"))
  .map((x) => ({ id: x.id, name: x.name, icon: x.icon, tags: x.tags, garnishFor: x.garnishFor ?? [] }));
const LEGACY_GARNISH_ID: Record<string, string> = { sprig: "mint" };
export const garnishById = (id: string | undefined) =>
  id ? GARNISHES.find((x) => x.id === (LEGACY_GARNISH_ID[id] ?? id)) : undefined;
/** Can this dish take a garnish, and which ones suit it? */
export function garnishesFor(recipeId: string): Garnish[] {
  const d = DISHES_DATA.dishes.find((x) => x.id === currentDishId(recipeId));
  return d?.garnish ? GARNISHES.filter((x) => x.garnishFor.includes(d.container)) : [];
}

// ---------------------------------------------------------------------------
// Patrons. Stage 1: archetype visitors only, all Open schema.

export interface TasteSet {
  love: string[];
  like: string[];
  dislike: string[];
}

export interface Archetype {
  id: string;
  name: string;
  color: string;
  weight: number; // how often they turn up
  /** 0..1: how readily one of them gives their name (a chance at each hello and each serve). */
  openness: number;
  needs: NeedLevels; // how hungry, thirsty and cold they tend to arrive
  comfort: Organic; // the temperature step they feel right at indoors (ROOM); lower for those used to the cold
  weather: WeatherTaste; // weather they love or dislike (by weather tag)
  tastes: TasteSet; // what each visitor's own tastes are drawn from (VISITOR_TASTES: how many of each)
  extraLikes: string[]; // drawn from with the likes
  rareLoves: string[]; // now and then a visitor loves one of these instead (RARE_LOVE_CHANCE): tastes mostly from worn-in hardware
  fussiness: Organic; // 0..1
  patience: Organic; // minutes they'll wait for an order before it starts to wear
  stay: Organic; // minutes they intend to stay
  consume: Organic; // minutes to eat or drink one serving
  walk: Organic; // tiles per real second at speed x1
  foodBias: number; // a leaning toward food (1) or drink (0), on top of hunger and thirst
  garnishAsk: number; // chance a drink order asks for a garnish
  messiness: Organic; // 0..1
}

/** Each visitor draws their own tastes from their kind's, food and drink apart: this many of each. */
export const VISITOR_TASTES = { love: 1, like: 2, dislike: 1 };
export const RARE_LOVE_CHANCE = 0.2;

export const ARCHETYPES: Archetype[] = [
  {
    id: "dock",
    openness: 0.45,
    name: "Dockworker",
    color: "#b5651d",
    weight: 3,
    comfort: [2.3, 0.3],
    weather: { love: [], dislike: ["stormy", "cold"] },
    needs: { hunger: [0.5, 0.15], thirst: [0.75, 0.15], warmth: [0.3, 0.15] },
    tastes: { love: ["rich", "hearty"], like: ["smoky", "savoury", "bitter", "salty"], dislike: ["light", "fragrant"] },
    extraLikes: ["fiery", "briny", "warm"],
    rareLoves: ["ember-kissed", "cast-iron", "warming"],
    fussiness: [0.5, 0.2],
    patience: [40, 10],
    stay: [120, 40],
    consume: [22, 6],
    walk: [2.6, 0.4],
    foodBias: 0.6,
    garnishAsk: 0.15,
    messiness: [0.7, 0.2],
  },
  {
    id: "scholar",
    openness: 0.2,
    name: "Scholar",
    color: "#5b7fb5",
    weight: 2,
    comfort: [3.2, 0.3],
    weather: { love: ["rain", "light-rain"], dislike: ["sunny"] },
    needs: { hunger: [0.35, 0.15], thirst: [0.45, 0.15], warmth: [0.4, 0.15] },
    tastes: { love: ["fragrant"], like: ["mild", "homely", "bright"], dislike: ["fiery", "smoky", "salty"] },
    extraLikes: ["tart", "crisp", "warm", "fresh"],
    rareLoves: ["floral", "wistful", "copper-bright"],
    fussiness: [0.7, 0.15],
    patience: [32, 8],
    stay: [100, 30],
    consume: [26, 6],
    walk: [2.0, 0.3],
    foodBias: 0.4,
    garnishAsk: 0.4,
    messiness: [0.15, 0.1],
  },
  {
    id: "traveller",
    openness: 0.55,
    name: "Traveller",
    color: "#6f9e5a",
    weight: 3,
    comfort: [2.5, 0.4],
    weather: { love: ["sunny"], dislike: ["rain", "stormy"] },
    needs: { hunger: [0.75, 0.15], thirst: [0.5, 0.15], warmth: [0.45, 0.15] },
    tastes: { love: ["hearty", "savoury", "sweet"], like: ["warm", "homely", "crisp"], dislike: ["bitter", "briny"] },
    extraLikes: ["earthy", "rich", "bright"],
    rareLoves: ["taste-of-summer", "comforting", "old-house"],
    fussiness: [0.2, 0.15],
    patience: [55, 15],
    stay: [90, 30],
    consume: [20, 5],
    walk: [2.4, 0.4],
    foodBias: 0.55,
    garnishAsk: 0.2,
    messiness: [0.4, 0.2],
  },
  {
    id: "farmer",
    openness: 0.7,
    name: "Farmhand",
    color: "#a89a3c",
    weight: 2,
    comfort: [2.3, 0.3],
    weather: { love: ["light-rain"], dislike: ["cold"] },
    needs: { hunger: [0.6, 0.15], thirst: [0.55, 0.15], warmth: [0.3, 0.15] },
    tastes: { love: ["earthy"], like: ["homely", "tart", "crisp"], dislike: ["sweet", "briny"] },
    extraLikes: ["hearty", "smoky", "fresh"],
    rareLoves: ["yeasty", "tender", "nutty"],
    fussiness: [0.4, 0.2],
    patience: [45, 10],
    stay: [110, 35],
    consume: [20, 5],
    walk: [2.2, 0.4],
    foodBias: 0.5,
    garnishAsk: 0.15,
    messiness: [0.5, 0.2],
  },
];

// ---------------------------------------------------------------------------
// Names. Every guest has one; at first you know them by their role ("Farmhand"). Regulars give their
// name once you know them well enough, by how open they are (their taste schema); passing visitors
// might tell you at a hello or a serve, by their archetype's openness.
export const NAMES = {
  /** Familiarity a regular needs before they'll tell you their name, by schema. */
  learnAt: { open: 0, unformed: 2, veiled: 5, reserved: 10 } as Record<string, number>,
  /** Passing visitors' names. */
  visitors: [
    "Tomas",
    "Ada",
    "Bram",
    "Elsie",
    "Corin",
    "Mabel",
    "Osric",
    "Nell",
    "Pip",
    "Rowan",
    "Tilda",
    "Edwin",
    "Ivy",
    "Garrick",
    "Lise",
    "Hob",
    "Agnes",
    "Fenn",
    "Wren",
    "Jory",
    "Bess",
    "Alder",
    "Mott",
    "Clem",
    "Odo",
    "Petra",
    "Saul",
    "Hetty",
    "Arn",
    "Greta",
    "Lew",
    "Marta",
    "Ned",
    "Orla",
    "Rudd",
    "Sabine",
  ],
  lines: ["I'm {name}, by the way.", "Name's {name}.", "Call me {name}.", "{name}. Pleased to meet you."],
  reservedLines: ["It's {name}.", "{name}.", "You can call me {name}."],
};

// ---------------------------------------------------------------------------
// Named regulars. Each has a taste schema: how their tastes work and how you solve them.
//   open      Real, fixed tastes; clear reactions.            Skill: read and match.
//   reserved  Real tastes; muted, quiet; Delight comes slowly. Skill: patience.
//   unformed  No settled tastes; rolled each visit; strong reactions lock tags in. Skill: shape.
//   veiled    Real tastes under noise; a true Delight is a breakthrough. Skill: discover.

export type SchemaId = "open" | "reserved" | "unformed" | "veiled";

export interface Regular {
  id: string;
  name: string;
  color: string;
  blurb: string; // shown in the journal
  /** What you call them until you learn their name ("Baker"). None: they go by it already. */
  role?: string;
  schema: SchemaId;
  joinsOnDay: number; // starts visiting from this day
  habit: [fromHour: number, toHour: number]; // when they tend to arrive
  needs: NeedLevels; // how hungry, thirsty and cold they tend to arrive
  comfort?: Organic; // the temperature step they feel right at indoors; ROOM.comfort when absent
  weather: WeatherTaste; // weather they love or dislike (by weather tag)
  food: TasteSet; // true tastes (for unformed: ignored; see target)
  drink: TasteSet;
  /** Unformed only: how many tags must lock in, per kind, before they're resolved. */
  target?: { food: number; drink: number };
  cravings: string[]; // tags they might crave on a given night
  fussiness: number;
  patience: Organic;
  stay: Organic;
  consume: Organic;
  walk: Organic;
  foodBias: number;
  garnishAsk: number;
  messiness: number;
}

export const REGULARS: Regular[] = [
  {
    id: "hedda",
    role: "Miller's widow",
    name: "Hedda",
    color: "#c9a0dc",
    schema: "reserved",
    joinsOnDay: 1,
    habit: [11, 13],
    weather: { love: ["rain", "grey"], dislike: ["stormy"] },
    needs: { hunger: [0.55, 0.1], thirst: [0.3, 0.1], warmth: [0.55, 0.1] },
    blurb: "The miller's widow. Says little.",
    food: { love: ["savoury"], like: ["warm", "earthy"], dislike: ["sweet", "tart", "fiery"] },
    drink: { love: ["homely"], like: ["mild", "warm", "fragrant", "bitter"], dislike: [] },
    cravings: ["earthy", "homely", "rich", "jolly"],
    fussiness: 0,
    patience: [80, 10],
    stay: [90, 20],
    consume: [28, 5],
    walk: [1.6, 0.2],
    foodBias: 0.7,
    garnishAsk: 0,
    messiness: 0.1,
  },
  {
    id: "tobin",
    role: "Newcomer",
    name: "Tobin",
    color: "#e07b5f",
    schema: "unformed",
    joinsOnDay: 1,
    habit: [18, 20],
    weather: { love: ["stormy"], dislike: ["grey"] },
    needs: { hunger: [0.5, 0.2], thirst: [0.6, 0.2], warmth: [0.2, 0.1] },
    blurb: "New in town. Doesn't seem to know what he likes.",
    food: { love: [], like: [], dislike: [] },
    drink: { love: [], like: [], dislike: [] },
    target: { food: 7, drink: 4 },
    cravings: ["sweet", "smoky", "fiery", "tart", "rich", "briny", "crisp", "earthy", "odd"],
    fussiness: 0.2,
    patience: [50, 10],
    stay: [150, 30],
    consume: [18, 5],
    walk: [2.8, 0.3],
    foodBias: 0.55,
    garnishAsk: 0.3,
    messiness: 0.8,
  },
  {
    id: "maren",
    role: "Baker",
    name: "Maren",
    color: "#f0c05a",
    schema: "open",
    joinsOnDay: 3,
    habit: [15, 17],
    weather: { love: ["sunny", "snowy"], dislike: ["grey", "cold"] },
    needs: { hunger: [0.35, 0.1], thirst: [0.45, 0.1], warmth: [0.3, 0.1] },
    blurb: "Bakes for half the street. Hopeful about most things.",
    food: { love: ["sweet", "warm"], like: ["homely", "crisp"], dislike: ["bitter", "briny"] },
    drink: { love: ["sweet"], like: ["warm", "fragrant"], dislike: ["bitter"] },
    cravings: ["tart", "fragrant", "homely", "refreshing"],
    fussiness: 0.3,
    patience: [50, 10],
    stay: [80, 20],
    consume: [20, 5],
    walk: [2.2, 0.3],
    foodBias: 0.5,
    garnishAsk: 0.4,
    messiness: 0.3,
  },
  {
    id: "ferryman",
    name: "The ferryman",
    color: "#4f8a8b",
    schema: "veiled",
    joinsOnDay: 5,
    habit: [20, 22],
    comfort: [2, 0.1],
    weather: { love: ["stormy"], dislike: ["sunny"] }, // secretly loves a good storm
    needs: { hunger: [0.6, 0.1], thirst: [0.55, 0.1], warmth: [0.65, 0.1] },
    blurb: "Takes the night crossing. Hard to read.",
    food: { love: ["smoky", "briny"], like: ["hearty"], dislike: ["light", "sweet"] },
    drink: { love: ["bitter"], like: ["smoky", "warm"], dislike: ["sweet", "fragrant"] },
    cravings: ["smoky", "briny", "fiery", "rich", "gamey"],
    fussiness: 0.55,
    patience: [40, 8],
    stay: [120, 30],
    consume: [20, 5],
    walk: [2.0, 0.3],
    foodBias: 0.6,
    garnishAsk: 0.2,
    messiness: 0.4,
  },
  {
    id: "wil",
    role: "Old-timer",
    name: "Old Wil",
    color: "#b0b0a0",
    schema: "open",
    joinsOnDay: 7,
    habit: [9, 11],
    comfort: [3.4, 0.1],
    weather: { love: [], dislike: ["cold"] },
    needs: { hunger: [0.65, 0.1], thirst: [0.6, 0.1], warmth: [0.4, 0.1] },
    blurb: "Eats anything, says so loudly. Hard to surprise.",
    food: {
      love: ["rich"],
      like: ["warm", "hearty", "savoury", "smoky", "earthy", "homely", "crisp", "sweet"],
      dislike: [],
    },
    drink: { love: ["hearty"], like: ["bitter", "cold", "sweet", "warm", "crisp"], dislike: [] },
    cravings: ["fiery", "briny", "festive"],
    fussiness: 0.1,
    patience: [70, 10],
    stay: [140, 30],
    consume: [15, 4],
    walk: [1.5, 0.2],
    foodBias: 0.6,
    garnishAsk: 0.1,
    messiness: 0.6,
  },
  {
    id: "ysolde",
    role: "Courier",
    name: "Ysolde",
    color: "#9db4ff",
    schema: "unformed",
    joinsOnDay: 9,
    habit: [16, 19],
    weather: { love: ["sunny", "cold"], dislike: ["rain", "stormy", "heavy-snow"] },
    needs: { hunger: [0.55, 0.15], thirst: [0.5, 0.15], warmth: [0.4, 0.1] },
    blurb: "A courier between towns. Picky, or maybe just unsure.",
    food: { love: [], like: [], dislike: [] },
    drink: { love: [], like: [], dislike: [] },
    target: { food: 4, drink: 3 },
    cravings: ["bright", "crisp", "fragrant", "tart", "light", "fiery", "creamy"],
    fussiness: 0.6,
    patience: [35, 8],
    stay: [70, 20],
    consume: [18, 5],
    walk: [2.6, 0.3],
    foodBias: 0.5,
    garnishAsk: 0.5,
    messiness: 0.2,
  },
];

// ---------------------------------------------------------------------------
// Needs: groundwork for mood. Real values, measured, not faked. Orders grow from hunger and thirst
// (with foodBias as a personal leaning); the debug view shows them and every unmet stretch is logged,
// so we learn what mood will have to react to. 0 = fully met, 1 = desperate.

/** Weather someone loves or dislikes, by weather tag. Only talk for now; mood will read it. */
export interface WeatherTaste {
  love: string[];
  dislike: string[];
}

export type NeedId = "hunger" | "thirst" | "warmth";
export const NEED_IDS: NeedId[] = ["hunger", "thirst", "warmth"];
export type NeedLevels = Record<NeedId, Organic>;

export const NEEDS = {
  // Drift while inside, per game hour.
  risePerHour: { hunger: 0.08, thirst: 0.12, warmth: 0 } as Record<NeedId, number>,
  fire: { radius: 6.5 }, // tiles the fire's own warmth carries on a mild day (ROOM.fire.local)
  fireReachByTemperature: [0.6, 0.75, 0.9, 1, 1, 1], // the fire's radius times this, by the outdoor step (freezing … hot): an old, draughty building lets the heat go
  // A serving eases needs over the time it takes to eat or drink it.
  serving: {
    food: { hunger: 0.5, thirst: 0.05, warmth: 0 },
    drink: { hunger: 0.05, thirst: 0.45, warmth: 0 },
  } as Record<ItemKind, Record<NeedId, number>>,
  warmTag: 0.15, // a serving tagged warm also eases the cold
  snackThirstPerHour: 0.4, // times the snack's `thirsty`: a salty bowl makes people thirstier
  // An unmet stretch starts above `unmetAt` and ends once back under `metAt` (the gap stops flicker).
  unmetAt: 0.65,
  metAt: 0.55,
  logCap: 300, // stretches kept per day
  // Ordering. Below `fullAt` they don't want that kind of thing (not even after a Delight nearby);
  // above `wantAt` they surely do; in between, the chance ramps up. Everyone orders on sitting down.
  fullAt: 0.2,
  wantAt: 0.45,
  // The soft edge of full: now and then, a full patron has one more drink anyway.
  graceEvery: 45, // game minutes, at least, between one-more-drinks
  graceChance: 0.3, // when they're done and full, chance of one more
};

// Flow and shelter: how many come in. Passing traffic (the hour's flow × the location's traffic) times a
// shelter factor from the weather: rain drives passers-by indoors (more so in a busy place), and keeps
// them until it stops. A storm thins the street, since fewer people are out at all.
export const SHELTER = {
  fullAt: 0.45, // rain intensity at which the pull indoors is at its strongest
  stormThins: 0.5, // in the storm band, the street has this much fewer people on it
  snowThins: { "light-rain": 0, rain: 0.3, storm: 0.7 } as Record<string, number>, // in snow, by band (flurries, snow, blizzard): this much fewer people out
  waitOut: [150, 50] as Organic, // game minutes past their usual stay they'll wait for the rain to stop
  checkEvery: [20, 8] as Organic, // game minutes between looking out (and maybe ordering again)
  waitLines: ["I'll wait till it eases.", "Not going out in that.", "Might as well stay put."],
  braveLines: ["Can't wait all day.", "Right. Into it, then.", "It's not going to stop, is it."],
  // When the rain stops, each guest (or party, as one) weighs why they came against what they still need.
  leaveFor: { shelter: 0.85, company: 0.45, drink: 0.3, food: 0.2 } as Record<string, number>,
  idleLeave: 0.3, // waiting it out with nothing left to do: more likely to go
  overstayLeave: 0.2, // past their usual stay: more likely to go
  stillWants: 0.45, // times how much they still want food or drink: less likely to go
  goLines: ["That's our chance, then.", "Rain's stopped. I'm off.", "Right, while it's dry."],
  stayLines: ["No rush now. It's nice in here.", "Might as well finish here.", "I'll stay a bit, I think."],
};

// Soaked: guests in from the rain. How wet comes from the rain's intensity as they arrive; it fades as
// they dry (faster by a lit fire). Wet guests get cold, want the fire and something warm, and drip.
export type Tracks = "wet" | "mud" | "snow";

/** Prints guests leave walking in from the door (tracks.ts): what the weather outside put on their boots. */
export const TRACKS = {
  stride: 0.42, // tiles between prints
  side: 0.09, // tiles left or right of the line they walk
  most: 90, // prints on the floor at once
  kinds: {
    mud: { prints: 12, minutes: 150, rgb: "92,62,36", alpha: 0.6 },
    wet: { prints: 7, minutes: 40, rgb: "20,30,48", alpha: 0.35 },
    snow: { prints: 10, minutes: 60, rgb: "240,246,255", alpha: 0.8, meltsTo: "wet" }, // white, turning to wet as it melts
  } as Record<Tracks, { prints: number; minutes: number; rgb: string; alpha: number; meltsTo?: Tracks }>,
};

export const SOAKING = {
  fromRain: [1, 0.2] as Organic, // soaked = rain intensity × this: a drizzle dampens, a storm drenches
  warmthOnArrival: 0.35, // times soaked: added to the warmth need as they come in
  chillPerHour: 0.12, // times soaked: wet clothes keep them cold
  dryPerHour: 0.3, // drying off indoors: a drenched guest is dry in about three hours
  fireDryPerHour: 0.9, // right by the fire or a heater, fading to nothing at the edge of its reach
  dripPerHour: 2, // times soaked: drips that leave a puddle near them
  warmCraving: 0.5, // soaked past this: they crave something warm (if they had no craving)
  warmOrderPull: 2, // times the warmth need: how much more a warm dish appeals
  tint: "#7fb0e0",
};

/**
 * Seasonal tastes: what people fancy shifts through the year. A layer between long-term tastes and
 * the day's craving: a serve with a tag in season scores a little better (unless they dislike it),
 * dishes with one sound better when ordering, and cravings lean toward them.
 */
export const SEASONAL_TASTES = {
  inSeason: {
    spring: ["bright", "fragrant", "tart", "light"],
    summer: ["light", "cold", "crisp", "bright"],
    autumn: ["earthy", "hearty", "sweet", "homely"],
    winter: ["warm", "hearty", "rich", "smoky"],
  } as Record<CalendarSeasonId, string[]>,
  scoreBonus: 1, // a serve with any tag in season (that they don't dislike)
  orderPull: 0.5, // per tag in season: how much more a dish appeals when ordering
  cravingPull: 2.5, // a regular's possible cravings in season are this much likelier
  visitorCraving: 0.25, // chance a passing visitor craves something in season
};

/**
 * Weather tastes (inn#109): what the weather makes people want, read like the seasonal tastes above
 * (cravings, what they order, a little better when served). By weather tag (weatherTags).
 */
export const WEATHER_TASTES: Record<string, string[]> = {
  hot: ["cold", "crisp", "tart"],
  cold: ["warm", "hearty"],
  freezing: ["warm", "hearty", "rich"],
  "light-rain": ["warm"],
  rain: ["warm"],
  stormy: ["warm", "hearty"],
  snowy: ["warm", "hearty"],
};

/**
 * Too hot where they sit (inn#109, inn#110): from 0 (fine) to 1 (roasting), by how far the warmth at their seat
 * is over what they feel right at (ROOM.hot). It costs them patience, shortens their stay, makes one more round
 * less likely and a serve land a little worse; and they'd sooner sit somewhere cooler.
 */
export const TOO_HOT = {
  patience: 0.4, // roasting: patience is this much shorter
  stayLostPerHour: 40, // game minutes of their stay lost per hour, roasting
  grace: 1, // one more round: this much less likely, roasting (1: never)
  score: 1.5, // taken off a serve's score, roasting
  seatAvoid: 0.85, // a seat that would roast them is this much less likely to be chosen
  grumbleFrom: 0.3, // this hot and over, they may grumble about it
};

/**
 * The room's warmth (inn#110), in the outdoor temperature's steps (0 freezing … 5 hot). Unheated, the room is
 * the outside pulled a little towards `comfortable`; what's lit adds to it, kept by the building's insulation
 * (-2 leaky … 2 snug); every guest adds a little. It settles towards that over time. Where someone sits adds what's
 * near them: the fire or a heater close by, the cold by the door.
 */
export const ROOM = {
  comfortable: 3,
  insulation: {
    start: -1,
    pull: [0.05, 0.15, 0.25, 0.35, 0.45], // by insulation, -2 … 2: how far towards `comfortable` the unheated room sits
    keep: [0.6, 0.75, 0.9, 1.05, 1.2], // by insulation: times the room warmth from what's lit
    settleHours: [0.5, 0.7, 1, 1.3, 1.6], // by insulation: about how long the room takes to settle
  },
  fire: { room: 1, local: 3 }, // the fireplace, as a heater (its reach: NEEDS.fire; its wood: economy.json)
  perGuest: 0.03, // steps of warmth from each guest inside
  guestsMost: 0.6, // at most this much from a crowd
  door: { radius: 2.5, chill: 0.35, flareMinutes: 8 }, // tiles round the front door; how far towards the outside it sits; when it opens, all the way, settling back over this many game minutes
  comfort: [2.8, 0.3] as Organic, // the step a guest feels right at, when their kind doesn't say
  coldPerStepHour: 0.18, // the warmth need, per game hour, for each step colder than they feel right at
  indoorRelief: 0.05, // per game hour: out of the wind, the cold eases a little anyway
  arrivalPerStep: 0.08, // the warmth need on arrival, for each step the outside is colder than they feel right at
  hot: { over: 2, span: 1.2 }, // too hot from this many steps over what they feel right at, roasting this many steps later
  shiverAt: 0.6, // this cold or over, they shiver
  draw: { outsideBelow: 2.5, perStep: 0.08, most: 0.25 }, // a cold day: passers-by come in for the warmth, by how much warmer the room is than outside
  cosy: { outsideBelow: 2.5, stayPerHour: 20 }, // a cold day, warm where they sit: game minutes of stay added per hour
  seekWarmth: 1.2, // a cold guest leans towards a seat this much more for each step warmer it is
  windows: {
    perWindow: 0.25, // airing from each open window, up to 1
    heatLost: 0.6, // fully aired: this share of the warmth from what's lit and from the guests goes out of the windows
    breeze: 0.8, // fully aired: the draught makes the room feel this many steps cooler
    stuffyFrom: 4.3, // the room this warm or over, with every window shut: the keeper's told to air it (once a day)
  },
};

/**
 * Asking for it by name: some guests order a particular leaf or bean ("Mint tea", "Coffee, dark roast"):
 * regulars who know their own mind, and fussy strangers now and then. They ask for what they truly like
 * best. Serve another and it lands like a missing garnish.
 */
export const SPECIFIC_ORDERS = {
  regular: 0.6, // a regular who's open about their tastes (open, or opened up / solved)
  fussy: 0.4, // a stranger this fussy or more (fussyAt)
  fussyAt: 0.45,
  anyone: 0.12, // anyone else with a clear favourite, now and then
  wrongLines: ["That's not what I asked for.", "I did say which one.", "Not the one I wanted, but fine."],
};

/** Tags an unformed patron may roll each visit, and that cravings may name. */
export const TASTE_POOL = [
  "sweet",
  "tart",
  "savoury",
  "bitter",
  "rich",
  "earthy",
  "smoky",
  "briny",
  "fiery",
  "salty",
  "fragrant",
  "homely",
  "crisp",
  "bright",
  "hearty",
  "light",
  "warm",
  "cold",
  "mild",
  "fresh",
];

export const SCHEMA_TUNING = {
  reservedThreshold: [5, 4, 3] as number[], // Delight threshold by familiarity band
  reservedBands: [0, 4, 8] as number[], // familiarity at which each band starts
  veiledNoiseFlips: 2, // tags whose valence is flipped per serve
  veiledHonestCraving: 0.33,
  cravingChance: 0.6, // chance a regular has a craving on a given visit
  cravingBonus: 2,
  unformedRoll: { love: 2, like: 2, dislike: 2 }, // tags rolled per visit, per kind
  driftChance: 0.1, // per visit, a resolved regular's like may drift
  unformedDislikeLockAt: -3, // a reaction this bad (before fussiness) locks the disliked tags in
};

// ---------------------------------------------------------------------------
// The calendar. A Stardew-style year of calendar seasons ("season" alone means a guest's or the
// keeper's long-term emotional state). Lengths are tunable; 28 days is exactly four weeks, so every
// calendar season starts on the same weekday. Spring 1 of year 1 is a Monday.

export type CalendarSeasonId = "spring" | "summer" | "autumn" | "winter";

export const CALENDAR = {
  seasons: [
    { id: "spring", name: "Spring", days: 28, arrives: "Spring is here." },
    { id: "summer", name: "Summer", days: 28, arrives: "Summer is here." },
    { id: "autumn", name: "Autumn", days: 28, arrives: "Autumn is here." },
    { id: "winter", name: "Winter", days: 28, arrives: "Winter is here." },
  ] as { id: CalendarSeasonId; name: string; days: number; arrives: string }[],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

// ---------------------------------------------------------------------------
// Where the inn stands, picked when a save starts. It reshapes the year (calendar season lengths,
// always 112 days in all), tilts the weather, sets how many people pass by and who they are, and how
// much a downpour drives them indoors.

export type LocationId = "town" | "dockside" | "mountainside" | "crossroads" | "hills";

export interface Location {
  id: LocationId;
  name: string;
  icon: string;
  traits: string[]; // short chips on its card
  blurb: string;
  back: string; // flavour on the back of its card
  at: string; // where an inn there stands, after its name: "in the town centre"
  days: [spring: number, summer: number, autumn: number, winter: number]; // sums to 112
  climate: Record<CalendarSeasonId, ClimateData>; // rain, storms and temperature, per calendar season
  traffic: number; // passing traffic, times the hour's flow
  shelter: number; // how much rain drives passers-by indoors (used by flow, inn#22)
  visitors: Partial<Record<string, number>>; // archetype id -> times its usual weight
  marketDay?: string; // the weekday of the market (busier midday); none out on the mountain
  street: "streetTown" | "streetCountry"; // what's heard through the open door
  history: { yearsAgo: number; lines: string[] }[]; // what happened here before the keeper came (worldtags.ts)
}

export const LOCATIONS: Location[] = LOCATIONS_DATA.locations.map((l) => ({
  id: l.id as LocationId,
  name: l.name,
  icon: l.icon,
  traits: l.text.cardChips,
  blurb: l.text.card,
  back: l.text.back ?? "",
  at: l.text.at ?? `at the ${l.name.toLowerCase()}`,
  days: l.seasonDays,
  climate: l.climate,
  traffic: l.traffic,
  shelter: l.shelter,
  visitors: l.visitorWeights,
  marketDay: l.marketDay,
  street: l.streetSound,
  history: l.history ?? [],
}));

/** The gramophone (sound/gramophone.ts): its records, and how many play per winding. */
export const GRAMOPHONE = {
  records: [
    { sound: "recordBoat", title: "Go, Little Boat" },
    { sound: "recordBlow", title: "Let It Blow" },
    { sound: "recordRound", title: "Round We Go" },
    { sound: "recordApple", title: "The Apple Tree" },
    { sound: "recordRoad", title: "The Road Can Wait" },
  ],
  // The spring runs this many seconds of music per winding. Short for testing (about two records) so the
  // run-down comes round; the real thing would run longer. Winding stays optional, a small chore.
  springSeconds: 240,
  // Giving out mid-record: the last seconds sag to this speed and level (pitch drags down with it).
  sag: { seconds: 5, toRate: 0.45, toLevel: 0.35 },
  // Wound again after it gave out mid-record: the record carries on from where it stopped, coming back up
  // from the sag's speed to full over this many seconds.
  resume: { spinUpSeconds: 0.8 },
};

/**
 * Background music (sound/bgm.ts): when the gramophone has been silent a while, a track plays softly,
 * then quiet again before the next. Winding the gramophone fades it out. Counted in real seconds, not
 * while paused. To add a track: a SOUNDS entry (like bgmDawn) and its key here.
 */
export const BGM = {
  tracks: ["bgmDawn", "bgmRain", "bgmMorning", "bgmHills", "bgmRoad", "bgmRiver"],
  quietSeconds: 90, // silence (no gramophone, no background track) before a track starts
  menuQuietSeconds: 1.5, // the same on the title and the new-game setup, before play begins
  fadeInMs: 6000, // from silence as a track starts
  endFadeMs: 8000, // a track fades away over its last seconds, rather than stopping where the file ends
  fadeOutMs: 4000, // when the gramophone starts
  hushMs: 1500, // when the turning-in jingle plays
  dawnHushMs: 4000, // when a day starts, and when play begins after the title or the setup
};

/** Market day: busier around the middle of the day. */
export const MARKET = { from: 9, to: 15, flow: 1.5 };

/** The morning paper's town news (newspaper.ts). */
// The carter and the roads (inn#111): he comes by 8 in the morning; snow, and a location's own bad roads
// (climate carterLate), can make him a few hours late, or keep him away till the next morning.
export const ROADS = {
  onTime: [75, 25] as Organic, // game minutes after waking that he comes on an ordinary morning
  earliest: 20,
  onTimeBy: 8, // the hour he's there by on an ordinary morning
  snow: { "light-rain": 0.15, rain: 0.55, storm: 0.9 } as Record<string, number>, // chance he's late while it snows, by band (flurries, snow, blizzard)
  afterSnow: 0.35, // in the hours after snow has stopped
  tomorrow: { blizzard: 0.6, otherwise: 0.2 }, // when late: chance he doesn't come till the next morning
  hoursLate: [3, 1.2] as Organic, // past 8, when the roads are slow
  latestHour: 16, // a late carter comes by then
  said: {
    late: [
      "🛻 No carter yet: the roads are bad. He'll be along later.",
      "🛻 The carter's late this morning; the roads are slow.",
    ],
    tomorrow: ["🛻 No carter today: the roads are shut. What's due comes tomorrow morning."],
  },
  paper: {
    snow: ["Snow on the roads: carts expected late.", "Carters report slow going in the snow."],
    roads: ["The pass road is bad again: carts expected late.", "Ice on the high road; carters are going slow."],
    tomorrow: ["Roads closed by snow: no carts today."],
  },
  slipNote: {
    plain:
      "The carter comes by 8 in the morning. Snow on the roads can make him a few hours late, or keep him away until the next morning; the paper will say when the roads are bad.",
    pass: "The carter comes by 8 in the morning, up the pass road. In the colder months the pass is slow and he's sometimes late, and snow can keep him away until the next morning; the paper will say when the roads are bad.",
  },
};

const extraNews = [...MONTHLY_GOSSIP, ...Object.values(MONTHLY_SEASONAL_NEWS).flat()];
const newsLine = (story: { head: string }): string => `${story.head}.`;

export const NEWS = {
  market: "Market day today: stalls on the square from nine. Expect a busy midday.",
  marketSoon: "Market day is {day}, as ever.",
  afterStorm: [
    "Branches down on the north road after last night's storm.",
    "The ferry was held at the far bank overnight, by the wind.",
    "A chimney pot came down on Weaver's Row in the night. Nobody hurt.",
    "The chapel gate is off its hinge.",
    "Slates gathered in the lane.",
    "The noticeboard is upright again.",
    "A stall cover caught in the hedge.",
  ],
  seasons: {
    spring: [
      "Lambing's begun up the valley.",
      "The orchards are in blossom along the river road.",
      "Spring cleaning at the chapel; volunteers wanted.",
      "The school brings in frogspawn.",
      "Willows cut along the brook.",
      "Pea sticks at the corner.",
      "The ferry's spring rope.",
      ...MONTHLY_SEASONAL_NEWS.spring.map(newsLine),
    ],
    summer: [
      "Hay's in early this year, they say.",
      "Swimming at the mill pond, for those who dare.",
      "Strawberries at the market, while they last.",
      "Shutters open at the school.",
      "A cloth awning on the square.",
      "The cricket club borrows a roller.",
      "A trough filled before noon.",
      ...MONTHLY_SEASONAL_NEWS.summer.map(newsLine),
    ],
    autumn: [
      "The apple harvest is under way; the cider presses are busy.",
      "Geese overhead, heading south.",
      "Mushroom pickers warned off the old wood.",
      "Onions hung in the loft.",
      "Leaves at the lower gate.",
      "The orchard ladder comes down.",
      "The first walnut sacks.",
      ...MONTHLY_SEASONAL_NEWS.autumn.map(newsLine),
    ],
    winter: [
      "Ice on the mill pond. Skaters warned off.",
      "Firewood prices up again.",
      "Carollers were heard on the high street last night.",
      "A second scraper at the school.",
      "Shutters mended at the reading room.",
      "Sand laid on the chapel path.",
      "A lamp kept at the crossing.",
      ...MONTHLY_SEASONAL_NEWS.winter.map(newsLine),
    ],
  } as Record<CalendarSeasonId, string[]>,
  gossip: [
    "Electric lamps were lit on the high street for the first time. Opinions differ.",
    "Lost: one grey cat, answers to Pudding.",
    "The miller's wheel is mended at last.",
    "A travelling tinker is in town, mending pots.",
    "The council meets on the matter of the bridge. Again.",
    "Letters: a reader asks why the church clock runs four minutes slow.",
    "A goose in the booking office.",
    "A basket of wrong hats.",
    "A small likeness of the mayor.",
    "The postman walks through.",
    "A bell with no shop.",
    "A disputed turnip.",
    "The tailor's chalk.",
    "A tune at the window.",
    ...MONTHLY_GOSSIP.map(newsLine),
  ],
};

/** Weather a paper piece waits for, read from the day's forecast: rain or snow in any part of the day, hot when a part is warm or hot, cold when a part is cold or freezing. */
export type PaperWeather = "rain" | "snow" | "hot" | "cold";
/** Where a paper piece may be printed (`where`), and the weather it waits for (`when`). Without them it prints anywhere, any day. */
export interface PaperTags {
  where?: LocationId[];
  when?: PaperWeather[];
}
/** A one-line paper piece (a notice, an ad, an almanac line): the text alone, or with tags. */
export type PaperLine = string | ({ text: string } & PaperTags);
/** The text of a one-line paper piece. */
export const lineText = (line: PaperLine): string => (typeof line === "string" ? line : line.text);

/** The paper's selection: days a weather piece waits before it can be printed again. */
export const PAPER_TUNING = { weatherRestDays: 28 };

/** The paper's story behind a news line (NEWS, ROADS.paper), keyed by the line: its headline, when shorter than the line, and its body. */
export const NEWS_STORIES: Record<string, { head?: string; body: string } & PaperTags> = {
  ...Object.fromEntries(extraNews.map((story) => [newsLine(story), story])),
  [NEWS.market]: {
    head: "Market day on the square",
    body: "Stalls go up from nine, with the usual cheese, cloth and crockery, and the knife-grinder by the pump. Traders expect a busy midday; keepers of eating houses may wish to lay in a little extra.",
  },
  "Branches down on the north road after last night's storm.": {
    head: "Branches down on the north road",
    body: "Last night's wind brought down two elms and a good deal of lesser timber. The road is passable with care. What lies on the verge may be taken for firewood, by leave of the parish.",
  },
  "The ferry was held at the far bank overnight, by the wind.": {
    where: ["dockside"],
    head: "Ferry held overnight",
    body: "The ferryman judged the crossing unwise and kept his boat at the far bank until first light. His passengers spent the night in his shed, and report it draughty but dry.",
  },
  "A chimney pot came down on Weaver's Row in the night. Nobody hurt.": {
    head: "Chimney pot down on Weaver's Row",
    body: "It landed in a water butt, which was the best place for it. The owner says the pot has been loose these ten years, and he is only surprised it waited.",
  },
  "Lambing's begun up the valley.": {
    head: "Lambing begins up the valley",
    body: "The first lambs were born at the high farms this week, a little early. Shepherds ask walkers to keep dogs on a lead and gates shut, and to leave alone any lamb that seems lost: its mother is rarely far.",
  },
  "The orchards are in blossom along the river road.": {
    head: "Blossom along the river road",
    body: "The orchards are white from the bridge to the mill. Growers say a frost now would be unwelcome, and are watching the sky as closely as anyone.",
  },
  "Spring cleaning at the chapel; volunteers wanted.": {
    head: "Volunteers wanted at the chapel",
    body: "The chapel is to be scrubbed from top to bottom on Saturday. Brooms, buckets and strong arms are wanted; tea and seed cake are promised.",
  },
  "Hay's in early this year, they say.": {
    head: "Hay in early",
    body: "A dry fortnight has brought the hay in a week ahead of the usual. The farmers are pleased, which those who know them will agree is rare.",
  },
  "Swimming at the mill pond, for those who dare.": {
    when: ["hot"],
    head: "Swimming at the mill pond",
    body: "The young people of the town have taken to the mill pond on warm afternoons. The miller reminds them that the sluice is not a slide.",
  },
  "Strawberries at the market, while they last.": {
    head: "Strawberries at the market",
    body: "The first strawberries are in, small but sweet. Growers expect a short season; cooks who want them for tarts or preserves should not wait.",
  },
  "The apple harvest is under way; the cider presses are busy.": {
    head: "The apple harvest is under way",
    body: "The presses run from dawn and the lanes smell of cider. Growers report a good crop, and windfalls going cheap for anyone with a use for them.",
  },
  "Geese overhead, heading south.": {
    head: "Geese heading south",
    body: "Long skeins of geese passed over the town on Tuesday, calling as they went. Older residents take it for a sign of an early winter. Others take it for geese.",
  },
  "Mushroom pickers warned off the old wood.": {
    head: "Pickers warned off the old wood",
    body: "After two cases of a bad stomach, the doctor asks pickers to leave the old wood alone this year, or at least to show him what they find before it goes in the pot.",
  },
  "Ice on the mill pond. Skaters warned off.": {
    when: ["cold"],
    head: "Ice on the mill pond",
    body: "The pond froze over in the night. It will not yet bear a person, whatever the boys of the town may think, and the miller has put up a sign to say so.",
  },
  "Firewood prices up again.": {
    head: "Firewood dearer again",
    body: "Dealers blame the wet autumn and the long haul down from the hills. Householders are advised to keep doors shut and fires modest, and to bank them well at night.",
  },
  "Carollers were heard on the high street last night.": {
    where: ["town", "dockside"],
    head: "Carollers on the high street",
    body: "A party of carollers went from door to door last night, singing well and, by most accounts, in tune. They collected for the poor box, and were given a good deal of mince pie along the way.",
  },
  "Electric lamps were lit on the high street for the first time. Opinions differ.": {
    where: ["town", "dockside"],
    head: "Electric lamps lit on the high street",
    body: "The new lamps were switched on at dusk before a small crowd. Some found them a marvel; others say they make the street look like a dentist's. The lamplighter declined to comment.",
  },
  "Lost: one grey cat, answers to Pudding.": {
    head: "Lost: one grey cat",
    body: "Answers to Pudding, though not reliably. Last seen near the bakery, which those who know him will not find surprising. Sixpence for his safe return.",
  },
  "The miller's wheel is mended at last.": {
    head: "The miller's wheel is mended",
    body: "After three weeks of silence the mill is turning again, with a new paddle and a good deal of grease. Flour should be easier to come by from Monday.",
  },
  "A travelling tinker is in town, mending pots.": {
    head: "A tinker in town",
    body: "A travelling tinker has set up by the pump, mending pots, pans and kettles at fair prices. He leaves on Friday, or when the work runs out.",
  },
  "The council meets on the matter of the bridge. Again.": {
    head: "The bridge, again",
    body: "The council met on Monday on the matter of the bridge, and agreed to meet again. Members were united that something should be done, and divided on what.",
  },
  "Letters: a reader asks why the church clock runs four minutes slow.": {
    head: "The church clock",
    body: "A reader asks why the church clock runs four minutes slow, and whether anyone in authority has noticed. The verger replies that it has run four minutes slow since 1841, and the town has set its watches by it ever since.",
  },
  "Snow on the roads: carts expected late.": {
    head: "Snow on the roads",
    body: "Carts are expected late today. The carters ask for patience, and for the paths outside shops to be swept.",
  },
  "Carters report slow going in the snow.": {
    head: "Slow going in the snow",
    body: "The carters report the roads heavy and the horses unhappy. Deliveries will come, but later than usual.",
  },
  "The pass road is bad again: carts expected late.": {
    head: "The pass road is bad again",
    body: "Loose stones and ice above the second bend. Carts are expected late; travellers on foot are advised to wait for the afternoon.",
  },
  "Ice on the high road; carters are going slow.": {
    head: "Ice on the high road",
    body: "The carters are going at a walk, and asking for ashes to be spread on the hill. Expect deliveries late.",
  },
  "Roads closed by snow: no carts today.": {
    head: "Roads closed by snow",
    body: "No carts will come today. What was due should come tomorrow morning, if the snow allows.",
  },
  "The chapel gate is off its hinge.": {
    head: "The chapel gate is off its hinge",
    body: "The lower hinge gave way overnight. Until the smith can come, please use the side gate and leave it latched.",
  },
  "Slates gathered in the lane.": {
    head: "Slates gathered in the lane",
    body: "Residents have stacked the slates they found after the storm beside the pump. The slater asks people to leave the broken ones for him to sort.",
  },
  "The noticeboard is upright again.": {
    head: "The noticeboard is upright again",
    body: "The watchman found the noticeboard face down after last night's wind. The notices underneath were drier than the ones still on the wall.",
  },
  "A stall cover caught in the hedge.": {
    head: "A stall cover caught in the hedge",
    body: "A striped cover blew as far as the school hedge overnight. The caretaker has folded it under the porch for whoever can tell him which corner is torn.",
  },
  "The school brings in frogspawn.": {
    head: "The school brings in frogspawn",
    body: "The school has put a jar of frogspawn on the window ledge. The children have been asked to write down what changes each morning before they give the tadpoles names.",
  },
  "Willows cut along the brook.": {
    head: "Willows cut along the brook",
    body: "The basket maker has taken his first bundle of willow from the brook. He left the straightest stems on one stool for next year's growth.",
  },
  "Pea sticks at the corner.": {
    head: "Pea sticks at the corner",
    body: "Bundles of hazel have appeared by the seed shop. Two gardeners carried theirs home together and had to negotiate the corner like a pair of carters.",
  },
  "The ferry's spring rope.": {
    where: ["dockside"],
    head: "The ferry's spring rope",
    body: "The ferryman has put on a new rope after the high water. He is keeping the old one for jobs ashore, where a frayed end can be seen before anyone trusts it.",
  },
  "Shutters open at the school.": {
    when: ["hot"],
    head: "Shutters open at the school",
    body: "The school has moved the afternoon reading lesson to the shaded side of the building. The youngest class says it can now hear the mill better than the teacher.",
  },
  "A cloth awning on the square.": {
    when: ["hot"],
    head: "A cloth awning on the square",
    body: "The cheese seller has hung an awning over his stall. Customers waiting in the shade have been asked to make room for anyone who means to buy cheese.",
  },
  "The cricket club borrows a roller.": {
    head: "The cricket club borrows a roller",
    body: "The cricket club has borrowed the roadman's roller for its pitch. The roadman wants it back with the handle attached, a condition he says experience has taught him to put in writing.",
  },
  "A trough filled before noon.": {
    head: "A trough filled before noon",
    body: "The keeper of the yard is filling the horse trough early while the carts are on the road. He asks carters to give the smaller horses room to drink.",
  },
  "Onions hung in the loft.": {
    head: "Onions hung in the loft",
    body: "The growers have twisted their onions into strings for winter. The smaller ones are being sold loose for households without much room to hang a string.",
  },
  "Leaves at the lower gate.": {
    head: "Leaves at the lower gate",
    body: "Children on their way home from school cleared a drift of leaves from the lower gate. They were disappointed to find a drain underneath and nothing worth keeping.",
  },
  "The orchard ladder comes down.": {
    head: "The orchard ladder comes down",
    body: "The orchard ladders have been brought in and laid across the barn beams. The last apples in the high branches are to be left for the birds.",
  },
  "The first walnut sacks.": {
    head: "The first walnut sacks",
    body: "Walnuts have come in from the farms along the ridge. The grocer is selling them in their shells and has put a small hammer on the counter for anyone who doubts the sample.",
  },
  "A second scraper at the school.": {
    head: "A second scraper at the school",
    body: "The school has laid a second boot scraper beside the gate. The infants are using it as a place to stand while the older children scrape their boots.",
  },
  "Shutters mended at the reading room.": {
    head: "Shutters mended at the reading room",
    body: "A joiner has fitted a new catch on the west shutter. Readers at the end of the long table report that the pages now stay where they put them.",
  },
  "Sand laid on the chapel path.": {
    when: ["cold", "snow"],
    head: "Sand laid on the chapel path",
    body: "The verger has set a pail of sand by the chapel door for the slippery stretch of path. He asks that the pail be returned with its scoop.",
  },
  "A lamp kept at the crossing.": {
    head: "A lamp kept at the crossing",
    body: "The crossing keeper has hung a lantern on the outside of his hut. Carters say they can see it before the bend, provided he remembers to clean the glass.",
  },
  "A goose in the booking office.": {
    head: "A goose in the booking office",
    body: "The conductor found a goose in the booking office and asked whose it was. A woman in the queue said she had paid for one passenger and meant to get her money's worth.",
  },
  "A basket of wrong hats.": {
    head: "A basket of wrong hats",
    body: "The chapel porter put out a basket for hats left after practice. Two men came away with better hats than they remembered owning and returned at once to put matters right.",
  },
  "A small likeness of the mayor.": {
    head: "A small likeness of the mayor",
    body: "A new likeness of the mayor has been hung in the council room. From the doorway it can be mistaken for the former mayor, which his widow says is the first good thing she has heard about it.",
  },
  "The postman walks through.": {
    head: "The postman walks through",
    body: "A paving stone that rocked underfoot was lifted outside the post office. Under it lay three pennies and a bone button, which the postman claims to have heard knocking for years.",
  },
  "A bell with no shop.": {
    head: "A bell with no shop",
    body: "The bell over the old draper's door has been taken down. Until yesterday it still rang when the door was opened, and people passing found themselves turning to see who had gone in.",
  },
  "A disputed turnip.": {
    head: "A disputed turnip",
    body: "Two growers brought turnips of equal weight to the exchange. One had washed his and one had not. The clerk has been asked to rule on the weight of the soil.",
  },
  "The tailor's chalk.": {
    head: "The tailor's chalk",
    body: "A piece of tailor's chalk was mistaken for a sweet by a child at the shop counter. He has since been given a peppermint and says the first one kept its shape better.",
  },
  "A tune at the window.": {
    head: "A tune at the window",
    body: "Someone practising the cornet on Weaver's Row has learnt the first half of a march. A neighbour has offered him the sheet music for the second half.",
  },
};

/** A standing-column piece: a headline and its paragraphs. */
export interface PaperPiece extends PaperTags {
  head: string;
  body: string[];
}
/** A letter to the editor: who it's from and what it says. */
export interface PaperLetter extends PaperTags {
  from: string;
  body: string;
}

/** The paper's standing columns, rotated alongside the day's news. */
export const PAPER_PIECES: {
  hearth: PaperPiece[];
  town: PaperPiece[];
  trade: PaperPiece[];
  letters: PaperLetter[];
  classifieds: PaperLine[];
  notices: PaperLine[];
  almanac: Record<CalendarSeasonId, PaperLine[]>;
} = {
  hearth: [
    {
      head: "A pie without a wet bottom",
      body: [
        "Let the filling cool before you put the pastry on, says Ada Pell. A hot filling softens the paste before the oven has a chance to set it.",
      ],
    },
    {
      head: "A bowl for the bread ends",
      body: [
        "Keep the dry ends of the loaf for crumbs. Ada Pell puts them through a coarse sieve and sets the larger bits aside to toast under cheese.",
      ],
    },
    {
      head: "The first spoonful",
      body: [
        "Taste the broth before you salt it. A piece of bacon or a ladle of yesterday's stock may have done most of the work already.",
      ],
    },
    {
      head: "Tea for a late table",
      body: [
        "Warm the pot with a little of the boiling water before you put in the leaves. Take the pot to the kettle if the kettle is the heavier of the two.",
      ],
    },
    {
      head: "On keeping a larder",
      body: [
        "Milk and meat turn first; bread and roots last. A cool larder buys a day or two, salt and smoke a good deal longer, and a crock with a tight lid keeps the mice honest.",
        "Look over the shelves each morning, before the day gets going, and throw out what has turned. Nobody thanks a cook for being thrifty with sour milk.",
        "What is close to turning but not yet gone is best used today, in a stew or a pie, where nobody need know its age.",
      ],
    },
    {
      head: "A warm room",
      body: [
        "Guests linger where it is warm. A fire lit early takes the chill off before the first of them comes in, and a room that is warm at opening stays warm with less wood.",
        "But a fire banked high on a mild day drives them out into the street again, fanning themselves with the bill of fare.",
        "Open a window when the room grows close. Shut it again before the regulars start buttoning their coats.",
      ],
    },
    {
      head: "On garlic",
      body: [
        "A reader in the hill country writes that garlic crushed under the flat of the knife gives more to a stew than garlic chopped.",
        "We tried it in the Courier's own kitchen, and must report that she is right. Crush it, let it sit a moment, and add it late.",
        "Our compositor, who sits nearest the kitchen door, asks that we not try it again this week.",
      ],
    },
    ...MONTHLY_COLUMNS.hearth,
  ],
  town: [
    {
      head: "The pump has a new handle",
      body: [
        "The smith fitted an ash handle to the pump yesterday. It takes two strokes to bring up water, which is an improvement on the old handle's two men.",
      ],
    },
    {
      head: "A drawer for lost buttons",
      body: [
        "The keeper of the reading room has put a saucer by the door for buttons found beneath the chairs. Three patrons have already claimed the same pearl button.",
      ],
    },
    {
      head: "The square is measured",
      body: [
        "Two council men paced out the square with a chain on Tuesday. When asked what they meant to build, they said they were there to find out how much room there was.",
      ],
    },
    {
      head: "A rail at the chapel steps",
      body: [
        "Mr Reed has put a handrail on the chapel steps. Mrs Dunn, who asked for it last year, was the first to try it and the first to ask for one on the other side.",
      ],
    },
    {
      head: "A parcel goes the long way",
      body: [
        "A parcel addressed to the blue door was delivered to four houses before it found its own. The recipient has offered to paint his door green.",
      ],
    },
    {
      head: "The reading room puts out a mat",
      body: [
        "A coir mat has been laid inside the door. The keeper says it has already collected enough of Mill Lane to fill a flowerpot.",
      ],
    },
    {
      head: "Sunday coats at the forge",
      body: [
        "The smith's apprentices wore their Sunday coats for a group likeness. The photographer asked them to stay still, a request the smith says he has made with less success for years.",
      ],
    },
    {
      head: "The watchmaker's window",
      body: [
        "The watchmaker has cleared a shelf for repairs awaiting collection. A clock left there in March still strikes the hour, having acquired the habit of being wound with the others.",
      ],
    },
    {
      head: "A hook beneath the counter",
      body: [
        "Mrs Mabb has fitted a hook for customers' baskets. A second hook is promised if anyone remembers to take the first basket home.",
      ],
    },
    {
      head: "A hedge cut back on Mill Lane",
      body: [
        "The hedge by the blind bend has been cut back far enough for two people to see each other coming. Neither is obliged to give way any sooner than before.",
      ],
    },
    {
      head: "The choir moves downstairs",
      body: [
        "The chapel choir has moved its practice out of the loft while a stair tread is replaced. Those passing in the lane say they can now hear the words.",
      ],
    },
    {
      head: "A doorstep turned over",
      body: [
        "The grocer's hollowed doorstep has been lifted and laid with its other face uppermost. It looks new enough that several customers walked past the shop.",
      ],
    },
    {
      head: "Two names for the same lane",
      body: [
        "The sign painter has asked which end of Rope Lane is to be marked Rope Walk. The council clerk, who lives in it, has asked for a week to consider.",
      ],
    },
    {
      head: "A stool for the crossing keeper",
      body: [
        "A stool has been provided at the crossing. The keeper says he prefers to stand, but is glad of somewhere dry to put his dinner.",
      ],
    },
    {
      head: "The school plants a pear tree",
      body: [
        "Each pupil brought a cup of water for the new pear tree. The youngest brought the cup from his own breakfast and was much put out when it came back empty.",
      ],
    },
    {
      head: "The bench: a decision postponed",
      body: [
        "The council has again put off a decision on a second bench for the square. Members could not agree which way it should face, and a motion that it face both ways was withdrawn.",
        "The matter returns next month. The present bench, facing the pump, remains in use.",
      ],
    },
    {
      head: "A new sign for the bakery",
      body: [
        "Mr Pryce has had a new sign painted, showing a loaf of a size several customers describe as optimistic.",
        "The painter, a Mr Vane of the next town, says he painted what he was asked to paint.",
      ],
    },
    {
      head: "Bells for a wedding",
      body: [
        "The chapel bells were rung on Saturday for the marriage of Miss Agnes Holt and Mr Thomas Reed, of the forge. The couple left for the coast by the afternoon cart.",
        "The bell-ringers report that the third bell is sticking again, and that they managed.",
      ],
    },
    {
      head: "The reading room's new lamp",
      body: [
        "A brass lamp, the gift of an anonymous friend, now hangs over the long table in the reading room.",
        "Readers say the newspapers are much easier to see by it, this one included, and the librarian has asked that it not be turned up past the halfway mark.",
      ],
    },
    {
      head: "Handed in at the pump",
      body: [
        "A set of keys, a child's mitten and a whole cheese were handed in at the pump this week. The cheese has since been claimed, and the claimant asked that his name not be printed.",
      ],
    },
    {
      head: "The cobbler walks to the city",
      body: [
        "Mr Harker set out on foot for the city on Wednesday to buy leather, saying the cart is for people with less sense than shoes.",
        "He is expected back on Monday, or on the cart.",
      ],
    },
    ...MONTHLY_COLUMNS.town,
  ],
  trade: [
    {
      head: "A smaller sack of oats",
      body: [
        "The grain dealer has begun selling oats by the half sack. Several households welcome the change, particularly those whose loft is reached by a ladder.",
      ],
    },
    {
      head: "Orders at the pottery",
      body: [
        "The potter will take orders for plain crocks while his next kiln is filling. A plain glaze comes cheaper, and lids should be asked for when the order is placed.",
      ],
    },
    {
      where: ["dockside"],
      head: "New measures at the quay",
      body: [
        "The fish sellers have agreed where to hang the common scales. Buyers who wish to see a basket weighed may now do so without crossing the cart track.",
      ],
    },
    {
      head: "Boot leather in short lengths",
      body: [
        "Mr Harker is buying offcuts from the saddler for children's heels. Pieces too small to be of use on a harness can still mend a pair of school boots.",
      ],
    },
    {
      head: "At the corn exchange",
      body: [
        "A quiet week. Flour steady, oats a little dearer, barley plentiful now the maltsters have bought what they need.",
        "Dealers expect little change before the next market.",
      ],
    },
    {
      head: "Salt up from the coast",
      body: [
        "A larger load of salt than usual came up on Tuesday's cart. Merchants say it will keep the price fair through the season, for those putting meat or fish by.",
      ],
    },
    {
      head: "The carters' rates",
      body: [
        "The carters have agreed to hold their rates till the quarter day, with a surcharge on the hill roads in snow. Shopkeepers say this is fair, and that they had expected worse.",
      ],
    },
    ...MONTHLY_COLUMNS.trade,
  ],
  letters: [
    {
      from: "M. Bell, Rope Lane",
      body: "Sir, whoever borrowed my long ladder was welcome to it. I should be obliged if he would now lend it back, as my own apples are ready.",
    },
    {
      from: "R. Webb, carter",
      body: "Sir, a white mark on a gate is easy to see from a cart. A house number painted on a brick behind a rose bush is a private matter between the painter and the rose.",
    },
    {
      from: "E. Vale, Mill Lane",
      body: "Sir, my neighbour's clock gains what the church clock loses. If they could be induced to strike together, I would know when to put the potatoes on.",
    },
    {
      from: "A reader at the long table",
      body: "Sir, the pen tied to the reading room desk will reach the ink or the paper. It will reach both if the ink is brought an inch nearer.",
    },
    {
      where: ["dockside"],
      from: "N. Sorrow, fish quay",
      body: "Sir, I lend baskets so a customer may get her fish home. The basket is also happiest when it gets home.",
    },
    {
      from: "T. Reed, the forge",
      body: "Sir, there is nothing wrong with the chapel rail. It follows the steps, which is what I was asked to do. The steps follow no rule I know.",
    },
    {
      from: "P. Shaw, schoolmaster",
      body: "Sir, the pear tree has enough water. What we chiefly require now is for the children to stop digging round it to see whether it has taken.",
    },
    {
      from: "B. Holt, Weaver's Row",
      body: "Sir, the laundry that went home with the wrong basket contained a shirt I spent two evenings mending. I should know my stitches in any light.",
    },
    {
      from: "J. Joss, Lower Road",
      body: "Sir, a cart can stop on the hill or it can start again on the hill. Which service is wanted should be settled before a person waves.",
    },
    {
      from: "Mrs Finch, by the square",
      body: "Sir, I would rather have a bench with a back than a second bench without one. A back is a fine thing when you have been standing since six.",
    },
    {
      from: "H. Ward, above the baker's",
      body: "Sir, I heard a fine duet from the square last evening. On going down to thank the singers I found one gentleman and two tomcats.",
    },
    {
      from: "M. Ash, the reading room",
      body: "Sir, the book returned with a sprig of lavender made a pleasant change from the one returned with a slice of bacon.",
    },
    {
      from: "A. Ratcliffe, Mill Lane",
      body: "Sir, I read that the council proposes a second bench for the square. May I ask which way it is to face? The first faces the pump, and I have looked at that pump for thirty years.",
    },
    { from: "Mrs E. Dunn", body: "Sir, the new lamps are very fine, but my hens no longer know when to go to bed." },
    {
      from: "J. Pryce, Baker",
      body: "Sir, on the matter of loaves: mine weigh what they always weighed. It is the customers who have got bigger.",
    },
    ...MONTHLY_COLUMNS.letters,
  ],
  classifieds: [
    "<b>BASKETS.</b> Egg and market baskets. Bring the old one if the handle is all you need.",
    "<b>TO LET.</b> A small dry loft with a good stair. Apply at the rope shop.",
    "<b>EXCHANGE.</b> Two sound dinner plates for one soup plate of the same blue.",
    "<b>UMBRELLAS.</b> Ribs straightened and covers patched. Leave at Mrs Mabb's.",
    "<b>MENDING.</b> Stockings darned by the dozen. No charge for matching wool when I have it.",
    "<b>FOR SALE.</b> A deal table, clean top, seats four who are acquainted.",
    "<b>WANTED.</b> A second-hand atlas with the coast still in it.",
    "<b>FOUND.</b> A brass thimble on the chapel steps. At the vestry.",
    "<b>CLOGS.</b> New irons fitted on market mornings. Boots may be left overnight.",
    "<b>APPLES.</b> Sound cookers by the basket. Bring your own basket.",
    "<b>LAMP GLASS.</b> Chimneys to fit most burners. Bring the old foot for measure.",
    "<b>LESSONS.</b> Plain sewing for beginners. Needles supplied for the first lesson.",
    "<b>TO LET.</b> Wall room for a bicycle in a locked passage, near the square.",
    "<b>FOR SALE.</b> A copper preserving pan. May be inspected before noon.",
    "<b>KNIFE GRINDING.</b> Scissors and shears also. Listen for the bell by the pump.",
    "<b>WANTED.</b> Clean linen rags for the printer. Coloured cloth taken separately.",
    "<b>MUSIC.</b> A fiddle with a stout case and a bow in want of hair.",
    "<b>REWARD.</b> For the return of a walking stick with a brass fish for a handle.",
    "<b>FOR SALE.</b> Four nesting bowls. The smallest has been repaired.",
    "<b>SEED.</b> Broad beans and tall peas. Paper packets at the rope shop.",
    "<b>CART ROOM.</b> Space for two small parcels on the next cart to the coast.",
    "<b>FOR SALE.</b> A small mirror in a walnut frame. The glass is good.",
    "<b>COBBLER.</b> Boots soled and heeled while you wait. T. Harker, under the clock.",
    "<b>WANTED,</b> a strong lad for the brewery yard. Apply at the gate, early.",
    "<b>FOR SALE,</b> a mangle, little used, one leg shorter than the others. Offers.",
    "<b>PIANOS TUNED.</b> Mr Lisle, lately of the city, is in town till the month's end.",
    "<b>LESSONS</b> in penmanship and the keeping of accounts. Moderate terms.",
    "<b>FOUND,</b> one glove, brown, left hand. At the Courier office.",
    ...MONTHLY_COLUMNS.classifieds,
  ],
  notices: [
    "The public scales will be tested at the weigh house. Traders may bring their own weights for comparison.",
    "Please keep the lane beside the forge clear while the water barrel is filled.",
    "Books due at the reading room may be left with the keeper at the side door.",
    "The parish chest will be open after the morning service for those who need to consult the register.",
    "Householders are asked to set broken glass apart from their ordinary sweepings.",
    "The chapel requests the return of its spare benches before the next practice.",
    "Water from the yard pump is for washing. Drinking water may be drawn at the square.",
    "Lost property at the weigh house will be laid out on the long table at noon.",
    { text: "Empty baskets must be taken off the quay before the first cart arrives.", where: ["dockside"] },
    "The passage beside the school is reserved for children while lessons are letting out.",
    "Please put the pump pail back on its hook so it can drip into the drain.",
    "The chapel bell will ring at noon on weekdays only, while the rope is mended.",
    "Dogs are not to be bathed in the public trough. By order.",
    "The reading room is open from ten till dusk. Quiet is requested, and mostly kept.",
    ...MONTHLY_COLUMNS.notices,
  ],
  almanac: {
    spring: [
      "The hedges green and the evenings draw out. Sow beans when the elm leaves are the size of a mouse's ear, or so the old saying goes.",
      "Draw a shallow trench round new beds to take off standing water. Leave a dry footway to the shed before you put the spade away.",
      "Mark the places where bulbs have come up before their leaves die back. A short stick will save a good bulb from the autumn spade.",
      "Peas will take to a brushwood stick if it is put in while they are low. Set the sticks before the tendrils take hold of one another.",
      "An old sack over the frame keeps the sharpest chill off young plants. Lift it in the morning so the seedlings have the light.",
      "Leave a little room between rows of radishes for the hoe. A closely sown row soon takes longer to thin than it did to sow.",
      "Brush the wet earth off iron tools before hanging them up. The wood dries better if the spade is set with its blade off the floor.",
      ...MONTHLY_ALMANAC.spring,
    ],
    summer: [
      "Long light evenings: folk stay out late and come in thirsty. Rain before seven, fine by eleven.",
      "Cut flowers in the cool of the morning and get them straight into water. Strip off the leaves that would sit below the rim.",
      "Water beans at the root and give the water a moment to sink in before adding more. A crust of dry earth can hide damp soil beneath.",
      "Turn hay where air can get to it before the evening damp comes down. Gather it only when the stems have lost their cool feel.",
      "Pick soft fruit into a shallow dish. A deep basket leaves most of the bruises at the bottom, where they are found last.",
      "Take mint for the kitchen before the stems go woody. A few cuttings in water will keep a small bunch fresh for supper.",
      {
        text: "Shade the milk jug from the afternoon sun. A clean cloth over the mouth will keep flies out while the jug stands.",
        when: ["hot"],
      },
      ...MONTHLY_ALMANAC.summer,
    ],
    autumn: [
      "Mists in the morning and apples in every loft. Lay in what keeps: onions, roots and good salt.",
      "Put the firm apples aside singly on a shelf. A bruised apple is best sent to the kitchen while the bruise can still be cut away.",
      "Lift onions on a dry day and let the necks dry before tying them. Use the thick-necked ones first.",
      "Leave the stalks on sound pears and put a little space between them. Press the neck gently to find which are ready.",
      "Let fallen leaves settle in a corner where the wind cannot carry them back. A forkful of twigs beneath keeps the pile off the wet ground.",
      "Sort seed peas while there is good light. Date the packet before it goes in the drawer.",
      "Give a damp sack time to dry before putting it away. Open the corners out, as those are the last parts to dry.",
      ...MONTHLY_ALMANAC.autumn,
    ],
    winter: [
      "Short days now, and the lamps lit by four. A hot dinner at midday and a fire by dusk keep a house cheerful.",
      "Set a board beside the door for wet boots. The hearth will dry them more evenly if you draw them back a little from the fire.",
      "Keep the next day's kindling in a dry basket. Small sticks take up damp quickly when left on the stone by the door.",
      "Check the window catches before dusk. A folded strip of cloth will fill a gap until the joiner can come.",
      "A little grit on a worn step gives a foot something to hold. Sweep off the loose grit when the thaw comes.",
      "Turn stored roots out of the sack now and then to look them over. A soft one is easier to find on a table than by reaching into the dark.",
      "Roll a dry newspaper loosely to light the morning fire. Keep the rest of the bundle back from the hearth so the edges do not scorch.",
      ...MONTHLY_ALMANAC.winter,
    ],
  },
};

// ---------------------------------------------------------------------------
// Time of day. One value that greetings, chatter, cravings, flow and (later) weather all read.
// Nothing hard-codes "evening": the inn can be open from the morning on.

export type TimeOfDay = "morning" | "midday" | "afternoon" | "evening" | "night";

/** The clock hour each part of the day starts at, in order through the day. Night runs past midnight. */
export const TIME_OF_DAY: { id: TimeOfDay; from: number }[] = [
  { id: "night", from: 0 },
  { id: "morning", from: 5 },
  { id: "midday", from: 11 },
  { id: "afternoon", from: 14 },
  { id: "evening", from: 17 },
  { id: "night", from: 22 },
];

export function timeOfDayAt(hour: number): TimeOfDay {
  let id: TimeOfDay = "night";
  for (const t of TIME_OF_DAY) if (hour >= t.from) id = t.id;
  return id;
}

/** Words for each part of the day, filled into lines: {time} how people greet, {now} "tonight" and the like. */
export const TIME_WORDS: Record<TimeOfDay, { time: string; now: string; part: string }> = {
  morning: { time: "Morning", now: "this morning", part: "morning" },
  midday: { time: "Good day", now: "today", part: "day" },
  afternoon: { time: "Afternoon", now: "this afternoon", part: "afternoon" },
  evening: { time: "Evening", now: "tonight", part: "evening" },
  night: { time: "Evening", now: "tonight", part: "night" },
};

// ---------------------------------------------------------------------------
// Talk. {tag} is filled in from the speaker's own tastes, so chatter can give tastes away.
// {time} and {now} come from the time of day (TIME_WORDS). A line with `when` is only said then.
export type Line = string | { text: string; when: TimeOfDay[] };

export const CHATTER = {
  small: [
    "Wind's turned, they say.",
    "Did you hear about the mill?",
    { text: "Market was busy today.", when: ["midday", "afternoon", "evening"] },
    "My feet are killing me.",
    { text: "Long day.", when: ["afternoon", "evening", "night"] },
    { text: "Early start, this.", when: ["morning"] },
    "Quiet in here {now}. I like it.",
    "Ferry was late again.",
    "Haven't been here in a while.",
    "Fire's nice.",
    "You still owe me for last time.",
  ] as Line[],
  /** Talk about the weather, by weather tag (weatherTags in weather.ts). Never sunshine talk in a downpour. */
  weather: {
    sunny: [
      { text: "Lovely day out.", when: ["morning", "midday", "afternoon"] },
      { text: "Sun's out, for once.", when: ["morning", "midday", "afternoon"] },
      { text: "Clear night out. Stars and all.", when: ["evening", "night"] },
    ],
    grey: ["Grey out {now}.", "Looks like rain.", "Can't make its mind up, that sky."],
    "light-rain": ["Bit of drizzle out.", "Just spitting, out there.", "Soft rain. Good for the gardens."],
    rain: ["Raining properly now.", "Wet out there.", "You'd want a good coat {now}."],
    stormy: [
      "Coming down in buckets out there.",
      "Listen to that wind.",
      "Nobody's crossing the river in this.",
      "Hope the roof holds.",
    ],
    cold: ["Bitter out.", "Cold enough to freeze your ears off.", "Good to be near a fire {now}."],
    freezing: [
      "Freezing out there. My fingers have gone.",
      "The pump's frozen solid.",
      "Ice on the inside of the windows, this morning.",
    ],
    hot: [
      "Hot one {now}.",
      "Too hot to work, this.",
      "The road's all dust in this heat.",
      "Something cold wouldn't go amiss.",
    ],
    snowy: [
      "Snowing again.",
      "Pretty, the snow. From in here.",
      "It's settling on the sills.",
      "Kids'll be out in that tomorrow.",
    ],
    "heavy-snow": [
      "Can't see the end of the street.",
      "Nobody's getting over the pass in this.",
      "Hope the carts make it.",
    ],
  } as Record<string, Line[]>,
  weatherChance: 0.3, // share of small talk that's about the weather
  /** Said on sitting down, by what they walked in from. */
  cameIn: {
    "light-rain": ["Only a bit of drizzle.", "Just spitting out there."],
    rain: ["Wet one out there.", "Mind the puddle by the door."],
    storm: ["Coming down in buckets out there!", "Blown in like a leaf, me."],
    "snow:light-rain": ["Just a few flakes.", "Bit of snow about."],
    "snow:rain": ["Snowing out there.", "Look at me, I'm white all over."],
    "snow:storm": ["Couldn't see my own hand!", "Blizzard. A proper one."],
    "snow:after": ["Snow's stopped, but you should see the street.", "Stamped off what I could."],
  } as Record<string, string[]>,
  /** A guest or two remarks when the weather changes. */
  weatherTurns: {
    rainStarts: ["Here comes the rain.", "Glad I'm in here."],
    stormBreaks: ["Listen to that!", "Hark at it now."],
    rainStops: ["Sounds like it's stopped.", "That's eased off."],
    clears: ["Sun's coming out."],
    snowStarts: ["Is that snow?", "Here comes the snow."],
    blizzard: ["Listen to that wind!", "It's a white-out."],
    snowStops: ["Snow's stopped.", "That's the last of it, I think."],
  } as Record<string, string[]>,
  /** Weather tastes: {w} is the weather's name (WEATHER_NAMES), {W} the same with a capital. */
  /** Near a lit fire on a hot day. */
  heat: [
    "Who lights a fire on a day like this?",
    "I'm cooking over here.",
    "Could do without the fire today.",
    "It's like an oven by that hearth.",
    "Phew. Can we sit somewhere else?",
  ],
  /** World tags (worldtags.ts): market day, today's paper ({news}), and the place's history. */
  world: {
    market: [
      "Square's heaving today.",
      "Got a good price at the market.",
      "Market day. Half the valley's in town.",
      "Couldn't move for baskets on the square.",
    ],
    paper: ["Did you see the paper? “{news}”", "It's in the paper: “{news}”", "Says here: “{news}”"],
  },
  worldChance: 0.18, // share of small talk about the world (market day, the paper, the old days)
  historyChance: 0.35, // of that, the share about the old days (doubled for regulars)
  weatherLove: ["Now this is my kind of weather.", "I do love a {w}.", "Nothing better than a {w}."],
  weatherDislike: ["Can't stand {w}.", "{W}. Just my luck.", "I could do without {w}."],
  love: ["Nothing beats something {tag}.", "I'd walk a mile for anything {tag}.", "Give me {tag} any day."],
  like: ["Something {tag} would go down well.", "I don't mind a bit of {tag}."],
  dislike: ["Can't abide anything {tag}.", "Keep anything {tag} away from me.", "Never cared for {tag} things."],
  replies: ["Mm.", "Too right.", "Is that so?", "Ha!", "Same here.", "You always say that.", "Hm."],
  greet: {
    morning: "Morning!",
    midday: "Good day!",
    afternoon: "Afternoon.",
    evening: "Evening!",
    night: "Still up?",
  } as Record<TimeOfDay, string>,
  answer: {
    stranger: ["{time}.", "Hello.", "Mm, hello."],
    known: ["Ah, there you are.", "Good to see you.", "{time}, keeper."],
    reserved: ["Mm.", "…{time}.", "Hm."], // the reserved, until they open up
    friend: ["There's my favourite keeper.", "Was hoping you'd come by.", "Sit with us a moment, if you can."],
  },
};
/** How people name a weather tag, for weather tastes: fondly ("a good storm") or not ("storms"). */
export const WEATHER_NAMES: Record<string, { love: string; dislike: string }> = {
  sunny: { love: "sunny day", dislike: "all this sun" },
  grey: { love: "grey day", dislike: "grey skies" },
  "light-rain": { love: "soft rain", dislike: "drizzle" },
  rain: { love: "rainy day", dislike: "rain" },
  stormy: { love: "good storm", dislike: "storms" },
  cold: { love: "crisp cold day", dislike: "the cold" },
  freezing: { love: "proper frost", dislike: "this freezing cold" },
  hot: { love: "hot day", dislike: "the heat" },
  snowy: { love: "snowy day", dislike: "snow" },
  "heavy-snow": { love: "proper blizzard", dislike: "blizzards" },
};

export const TALK_TUNING = {
  chatEvery: [30, 12] as Organic, // game minutes between things a person says
  hintChance: 0.2, // a line that gives a taste away (about one in five)
  overhearRange: 5, // tiles: the journal notes chatter heard this close
  greetRange: 1.7, // tiles: walking this close starts a quick hello
  inspireRange: 4, // tiles: people this close notice someone else's Delight
};

// ---------------------------------------------------------------------------
// Sounds. Which files play for what, how loud, how much the pitch wanders.
// Volumes are relative: every file is evened out to the same loudness when it loads.
//   heardEverywhere: not muffled by walls (the shop bell is how you know someone came in)
//   loop: plays continuously while its source is active (cooking: sound/loops.ts; crowd: sound/crowd.ts)
//         with several files, they take turns instead of one repeating
//   slice: the file holds several separate sounds (footsteps); it's cut at the quiet gaps when it
//          loads and each piece is one pick
//   room: the sound of a whole room rather than of a spot: not panned, muffled from the next room
//   trim: cut the silence at the start when it loads, so a cue lands right on its action
// Files sit in assets/sounds/ by what plays them: cues, menus, weather, ambience, fire, cooking, foley,
// gramophone, bgm. Files in assets/sounds/questionable are parked: not used, not packed into standalone.html.
export interface SoundDef {
  files: string[];
  volume: number;
  pitch: number;
  loop?: boolean;
  heardEverywhere?: boolean;
  slice?: boolean;
  room?: string;
  trim?: boolean;
  tone?: "gramophone"; // played through the gramophone's horn and turntable (GRAMOPHONE_TONE)
  bus?: "cue" | "music"; // its own volume setting: cues tell you something, music is the gramophone and background music. Else: atmosphere
}

/**
 * The gramophone's sound, put on the records as they play (the files stay clean): a narrow band (no
 * bass, dulled highs), the horn's nasal resonance, a soft edge of distortion, and the turntable's
 * wow (slow speed wobble) and flutter (fast shimmer).
 */
export const GRAMOPHONE_TONE = {
  highpass: 320, // Hz: below this, gone
  lowpass: 3400, // Hz: above this, dulled
  horn: { freq: 1400, gain: 6, q: 1.2 }, // the horn's resonance (dB)
  drive: 2.4, // distortion: 1 is clean, higher is grittier
  wow: { rate: 0.55, depth: 0.006 }, // Hz, and how far the speed wanders (fraction)
  flutter: { rate: 6.5, depth: 0.0018 },
  makeUp: 1.6, // the band-limiting makes it quieter: this brings it back up
};

const SND = "assets/sounds/";
/** Loaded first, then one background track, then everything else: the sounds of the title and the new-game setup. */
export const SETUP_SOUNDS = [
  "menuHover",
  "menuSetting",
  "menuHoverSpecial",
  "newGameLatch",
  "newGameChord",
  "menuTick",
  "menuPageTurn",
  "confirm",
  "cardDealt",
  "cardsAsk",
  "cardChosen",
  "cardHover",
  "cardSetDown",
  "cardLanded",
  "cardPlayed",
  "cardRemoved",
];

export const SOUNDS: Record<string, SoundDef> = {
  doorOpens: { files: [SND + "foley/door-opens-1.opus"], volume: 0.8, pitch: 0.05 },
  doorCloses: { files: [SND + "foley/door-closes.opus"], volume: 0.8, pitch: 0.05 },
  bell: {
    bus: "cue",
    files: [SND + "foley/shopkeeper-bell-1.opus", SND + "foley/shopkeeper-bell-2.opus"],
    volume: 0.55,
    pitch: 0.05,
    heardEverywhere: true,
  },
  pour: {
    files: [SND + "foley/drink-pouring-1.opus", SND + "foley/drink-pouring-2.opus", SND + "foley/drink-pouring-3.opus"],
    volume: 0.7,
    pitch: 0.07,
  },
  // A cup from the urn (TUNING.urnPourSeconds long, about 2 s).
  urnPour: { files: [SND + "foley/tea-pouring.opus"], volume: 0.6, pitch: 0.06 },
  kettle: { files: [SND + "cooking/kettle-water-boiling-looping.opus"], volume: 0.45, pitch: 0.04, loop: true },
  stewCooking: { files: [SND + "cooking/stew-cooking-loop.opus"], volume: 0.5, pitch: 0.04, loop: true },
  stewSimmering: { files: [SND + "cooking/stew-simmering-loop.opus"], volume: 0.4, pitch: 0.04, loop: true },
  frying: { files: [SND + "cooking/frying-loop.opus"], volume: 0.5, pitch: 0.05, loop: true }, // a pan on the hob: while anything made at a griddle cooks
  // Footsteps: one step per stride (see SOUND_TUNING), so the pace always matches the walking.
  keeperWalk: {
    files: [SND + "foley/indoors-walk-step-loop.opus", SND + "foley/indoors-walk-cycle-4-step-loop.opus"],
    volume: 0.4,
    pitch: 0.06,
    slice: true,
  },
  keeperRun: { files: [SND + "foley/indoors-run-cycle-loop.opus"], volume: 0.45, pitch: 0.06, slice: true },
  patronStep: {
    files: [SND + "foley/indoors-walk-step-loop.opus", SND + "foley/indoors-walk-cycle-4-step-loop.opus"],
    volume: 0.16,
    pitch: 0.1,
    slice: true,
  },
  // Cues: the game telling you something. Chords barely vary in pitch, so they stay in tune.
  order: {
    bus: "cue",
    files: [SND + "cues/order-two-taps.opus", SND + "cues/order-three-taps.opus"],
    volume: 0.5,
    pitch: 0.05,
    trim: true,
    heardEverywhere: true,
  },
  paper: { bus: "cue", files: [SND + "cues/check-sound.opus"], volume: 0.45, pitch: 0.04, trim: true },
  // Confirming a decision: putting up the bill of fare, taking an upgrade. Not routine work (cooking,
  // garnishing). Which buttons play it: confirmSound on a MenuItem, or confirmed() in menu.ts.
  // Switch off with SOUND_TUNING.confirmSound.
  confirm: { bus: "cue", files: [SND + "cues/piano-confirm.opus"], volume: 0.45, pitch: 0.01, trim: true },
  // The in-world menus (sound.ts menuSound, on MenuSound events): the desk, its papers and books.
  menuSit: { bus: "cue", files: [SND + "menus/sfx-sitting-down.opus"], volume: 0.45, pitch: 0.03, trim: true }, // opening the desk...
  menuShuffle: { bus: "cue", files: [SND + "menus/sfx-paper-shuffling.opus"], volume: 0.4, pitch: 0.04, trim: true }, // ...then its papers
  menuSetting: { bus: "cue", files: [SND + "menus/sfx-castanet.opus"], volume: 0.18, pitch: 0.04 }, // a setting changed in Options: a button, a slider's step
  menuHover: { bus: "cue", files: [SND + "menus/sfx-button-hover.opus"], volume: 0.37, pitch: 0.04 }, // a title button gets the focus
  menuHoverSpecial: { bus: "cue", files: [SND + "menus/sfx-special-button-hover.opus"], volume: 0.05, pitch: 0.01 }, // ...and New game rings as well
  newGameLatch: {
    bus: "cue",
    files: [SND + "menus/sfx-wooden-latch-open-new-game.opus"],
    volume: 0.45,
    pitch: 0.02,
    trim: true,
  }, // Open the inn, the setup done...
  newGameChord: {
    bus: "cue",
    files: [SND + "menus/cue-short-guitar-warm-promising-chord.opus"],
    volume: 0.4,
    pitch: 0.01,
  }, // ...and as the latch opens; alone, on pressing New game
  menuPause: { bus: "cue", files: [SND + "menus/sfx-wooden-latch-open.opus"], volume: 0.45, pitch: 0.03, trim: true }, // the pause screen
  menuTick: {
    bus: "cue",
    files: [SND + "menus/sfx-pen-checkbox-1.opus", SND + "menus/sfx-pen-checkbox-2.opus"],
    volume: 0.45,
    pitch: 0.04,
  }, // confirming in an in-world menu
  menuPageTurn: {
    bus: "cue",
    files: [SND + "menus/sfx-page-turn-1.opus", SND + "menus/sfx-page-turn-2.opus"],
    volume: 0.4,
    pitch: 0.05,
  }, // journal pages, menu tabs
  menuJournal: { bus: "cue", files: [SND + "menus/sfx-journal-opening.opus"], volume: 0.45, pitch: 0.03, trim: true },
  menuPaperOpen: { bus: "cue", files: [SND + "menus/sfx-newspaper-opening.opus"], volume: 0.4, pitch: 0.03 },
  menuPaperClose: {
    bus: "cue",
    files: [SND + "menus/sfx-newspaper-closing.opus"],
    volume: 0.4,
    pitch: 0.03,
    trim: true,
  },
  menuCalendar: { bus: "cue", files: [SND + "menus/sfx-calendar-flipbook.opus"], volume: 0.45, pitch: 0.03 },
  menuBillOfFare: { bus: "cue", files: [SND + "menus/sfx-pickup-paper.opus"], volume: 0.4, pitch: 0.03, trim: true },
  menuPrices: { bus: "cue", files: [SND + "menus/sfx-house-prices.opus"], volume: 0.45, pitch: 0.03, trim: true },
  menuCoins: { bus: "cue", files: [SND + "menus/sfx-coins-clinking.opus"], volume: 0.45, pitch: 0.04 }, // buying equipment, selling it back
  menuPenClick: { bus: "cue", files: [SND + "menus/sfx-pen-clicking.opus"], volume: 0.4, pitch: 0.04, trim: true }, // a desk card with no sound of its own
  menuTableTap: { bus: "cue", files: [SND + "menus/sfx-wooden-table-tap.opus"], volume: 0.45, pitch: 0.05 }, // arranging: starting, setting a piece down
  cardDealt: {
    bus: "cue",
    files: ["", "-2", "-3", "-4"].map((n) => SND + `cards/sfx-single-card-drawn${n}.opus`),
    volume: 0.25,
    pitch: 0.06,
  }, // each card of a hand as it flies in (the new game, the spreads)
  cardsAsk: { bus: "cue", files: [SND + "cards/cue-soft-plucking-question-1.opus"], volume: 0.35, pitch: 0.01 }, // once a hand has landed: it asks you to choose
  cardChosen: { bus: "cue", files: [SND + "cards/cue-soft-plucking-question-2.opus"], volume: 0.35, pitch: 0.01 }, // the answer to that question: the card you play...
  cardHover: {
    bus: "cue",
    files: ["", "-2", "-3", "-4"].map((n) => SND + `cards/sfx-card-hover${n}.opus`),
    volume: 0.2,
    pitch: 0.06,
  }, // a card in a hand gets the focus (pointer or arrow keys)
  cardSetDown: { bus: "cue", files: [SND + "cards/sfx-card-being-played-2.opus"], volume: 0.3, pitch: 0.04 }, // the card slid onto the table: its contact as it lands, just before the bell
  cardLanded: { bus: "cue", files: [SND + "cards/cue-card-applied-bell-2.opus"], volume: 0.35, pitch: 0.01 }, // ...and as it lands on the table
  cardRemoved: {
    bus: "cue",
    files: [SND + "cards/sfx-card-removed-1.opus", SND + "cards/sfx-card-removed-2.opus"],
    volume: 0.3,
    pitch: 0.04,
  }, // a card taken back off the table
  cardPlayed: { bus: "cue", files: [SND + "cards/sfx-card-woosh-1.opus"], volume: 0.32, pitch: 0.03 }, // a card played from a hand: it flies up
  servePositive: {
    bus: "cue",
    files: [SND + "cues/serving-outcome-positive-1-chord.opus", SND + "cues/serving-outcome-positive-2-chord.opus"],
    volume: 0.5,
    pitch: 0.01,
    trim: true,
  },
  serveNeutral: {
    bus: "cue",
    files: [SND + "cues/serving-outcome-neutral-1-chord.opus", SND + "cues/serving-outcome-neutral-2-chord.opus"],
    volume: 0.45,
    pitch: 0.01,
    trim: true,
  },
  serveNegative: {
    bus: "cue",
    files: [SND + "cues/serving-outcome-negative-1-chord.opus", SND + "cues/serving-outcome-negative-2-chord.opus"],
    volume: 0.45,
    pitch: 0.01,
    trim: true,
  },
  delight: {
    bus: "cue",
    files: [SND + "cues/delight-1.opus", SND + "cues/delight-2.opus"],
    volume: 0.6,
    pitch: 0.01,
    trim: true,
  },
  // A guest paying us (assets/sounds/sfx). Which one: by how it went, then by the biggest coin (COIN_SOUND).
  coinsPennies: { bus: "cue", files: [SND + "cues/sfx-coins-pennies.opus"], volume: 0.5, pitch: 0.06, trim: true },
  coinsPayment: { bus: "cue", files: [SND + "cues/sfx-coins-payment.opus"], volume: 0.5, pitch: 0.05, trim: true },
  coinsSilver: { bus: "cue", files: [SND + "cues/sfx-coins-silver.opus"], volume: 0.5, pitch: 0.05, trim: true },
  coinsCrowns: {
    bus: "cue",
    files: [SND + "cues/sfx-coins-crowns-1.opus", SND + "cues/sfx-coins-crowns-2.opus"],
    volume: 0.55,
    pitch: 0.04,
    trim: true,
  },
  // The tip, paid on the way out: the Delight coins if anything that visit delighted them; else the coin
  // purse for a bigger one (SOUND_TUNING.bigTipPence and up), the small tip sound for a few pennies.
  coinsDelight: {
    bus: "cue",
    files: [SND + "cues/sfx-coins-payment-delight.opus"],
    volume: 0.6,
    pitch: 0.03,
    trim: true,
  },
  coinsTip: {
    bus: "cue",
    files: [SND + "cues/sfx-coins-payment-coin-purse.opus"],
    volume: 0.55,
    pitch: 0.04,
    trim: true,
  },
  coinsTipSmall: { bus: "cue", files: [SND + "cues/sfx-coins-payment-tip.opus"], volume: 0.5, pitch: 0.04, trim: true },
  // The fire, heard from the fireplace. Which plays when: FIRE below.
  fireSmall: { files: [SND + "fire/fireplace-small-loop.opus"], volume: 0.21, pitch: 0.03, loop: true },
  fireMedium: { files: [SND + "fire/fireplace-med-loop.opus"], volume: 0.3, pitch: 0.03, loop: true },
  fireLarge: { files: [SND + "fire/fireplace-large-loop.opus"], volume: 0.36, pitch: 0.03, loop: true },
  // The murmur of the taproom, by how many people are in it (CROWD below).
  crowdLow: {
    files: [SND + "ambience/occupancy-bg-low-1-loop.opus", SND + "ambience/occupancy-bg-low-2-loop.opus"],
    volume: 0.28,
    pitch: 0.02,
    loop: true,
    room: "taproom",
  },
  crowdComfortable: {
    files: [SND + "ambience/occupancy-bg-comfortable-1-loop.opus"],
    volume: 0.36,
    pitch: 0.02,
    loop: true,
    room: "taproom",
  },
  crowdBusy: {
    files: [SND + "ambience/occupancy-bg-busy-1-loop.opus"],
    volume: 0.44,
    pitch: 0.02,
    loop: true,
    room: "taproom",
  },
  crowdPacked: {
    files: [SND + "ambience/occupancy-bg-packed-1-loop.opus"],
    volume: 0.5,
    pitch: 0.02,
    loop: true,
    room: "taproom",
  },
  // Weather (sound/weather.ts mixes these by rain intensity; WEATHER_SOUND below).
  // Indoors: the rain on the building, heard everywhere inside.
  rainSoftIn: { files: [SND + "weather/rain-soft-ambience-loop.opus"], volume: 0.22, pitch: 0.01, loop: true },
  rainMediumIn: { files: [SND + "weather/rain-medium-ambience-loop.opus"], volume: 0.3, pitch: 0.01, loop: true },
  rainStormIn: { files: [SND + "weather/rain-storm-ambience-loop.opus"], volume: 0.4, pitch: 0.01, loop: true },
  // Outdoors: heard from the front door while it's open.
  rainSoftOut: { files: [SND + "weather/rain-soft-outside-ambience-loop.opus"], volume: 0.55, pitch: 0.01, loop: true },
  rainMediumOut: {
    files: [SND + "weather/rain-medium-outside-ambience-loop.opus"],
    volume: 0.65,
    pitch: 0.01,
    loop: true,
  },
  // At the windows: louder as the keeper walks near one.
  rainWindow: { files: [SND + "weather/sfx-rain-window-loop.opus"], volume: 0.4, pitch: 0.02, loop: true },
  // Wind outside: heard faintly around the building, fully through the open door.
  windSoft: { files: [SND + "weather/wind-soft-outside-ambience-loop.opus"], volume: 0.35, pitch: 0.02, loop: true },
  windMedium: {
    files: [SND + "weather/wind-medium-outside-ambience-loop.opus"],
    volume: 0.45,
    pitch: 0.02,
    loop: true,
  },
  windStrong: {
    files: [SND + "weather/wind-strong-outside-ambience-loop.opus"],
    volume: 0.55,
    pitch: 0.02,
    loop: true,
  },
  // The gramophone's records (assets/sounds/gramophone: smaller copies of the originals in music/in-game-tracks/).
  recordBoat: {
    tone: "gramophone",
    bus: "music",
    files: [SND + "gramophone/go-little-boat.opus"],
    volume: 0.2,
    pitch: 0,
  },
  recordBlow: { tone: "gramophone", bus: "music", files: [SND + "gramophone/let-it-blow.opus"], volume: 0.2, pitch: 0 },
  recordRound: {
    tone: "gramophone",
    bus: "music",
    files: [SND + "gramophone/round-we-go.opus"],
    volume: 0.2,
    pitch: 0,
  },
  recordApple: {
    tone: "gramophone",
    bus: "music",
    files: [SND + "gramophone/the-apple-tree.opus"],
    volume: 0.2,
    pitch: 0,
  },
  recordRoad: {
    tone: "gramophone",
    bus: "music",
    files: [SND + "gramophone/the-road-can-wait.opus"],
    volume: 0.2,
    pitch: 0,
  },
  // The gramophone's own sounds: winding it, the needle, the surface noise, the end of a record, the spring giving out.
  gramoCrank: { bus: "music", files: [SND + "gramophone/sfx-gramophone-winding-crank.opus"], volume: 0.5, pitch: 0.03 },
  gramoNeedle: {
    bus: "music",
    files: [SND + "gramophone/sfx-gramophone-needle-drop.opus"],
    volume: 0.45,
    pitch: 0.04,
    trim: true,
  },
  gramoCrackle: {
    bus: "music",
    files: [
      SND + "gramophone/sfx-gramophone-surface-crackle-loop.opus",
      SND + "gramophone/sfx-gramophone-surface-crackle-loop-2.opus",
    ],
    volume: 0.12,
    pitch: 0.02,
    loop: true,
  },
  gramoRunout: {
    bus: "music",
    files: [SND + "gramophone/sfx-gramophone-record-finished.opus"],
    volume: 0.4,
    pitch: 0.02,
  },
  gramoWindDown: {
    bus: "music",
    files: [SND + "gramophone/sfx-gramophone-winding-down.opus"],
    volume: 0.5,
    pitch: 0.02,
  },
  // Background music (sound/bgm.ts): plays when the gramophone has been quiet a while. Clean, not through
  // the horn, heard the same everywhere. Originals are in assets/sounds/music/bgm/.
  // A jingle as the keeper turns in (sound.ts, on TurnedIn): a short piece of its own, not in the rotation.
  firstLight: {
    bus: "cue",
    heardEverywhere: true,
    files: [SND + "cues/cue-first-light.opus"],
    volume: 0.28,
    pitch: 0,
    trim: true,
  }, // waking up: each morning, in a quiet room
  levelUp: {
    bus: "cue",
    heardEverywhere: true,
    files: [SND + "cues/cue-level-up.opus"],
    volume: 0.55,
    pitch: 0,
    trim: true,
  }, // a level up, with the golden wave
  turnIn: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "jingles/the-last-candle.opus"],
    volume: 0.25,
    pitch: 0,
  }, // The Last Candle
  bgmDawn: { bus: "music", heardEverywhere: true, files: [SND + "bgm/dawn-in-the-vale.opus"], volume: 0.15, pitch: 0 }, // Dawn in the Vale
  bgmRain: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "bgm/a-day-of-gentle-rain.opus"],
    volume: 0.15,
    pitch: 0,
  }, // A Day of Gentle Rain
  bgmMorning: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "bgm/a-rather-busy-morning.opus"],
    volume: 0.15,
    pitch: 0,
  }, // A Rather Busy Morning
  bgmHills: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "bgm/beyond-the-green-hills.opus"],
    volume: 0.15,
    pitch: 0,
  }, // Beyond the Green Hills
  bgmRoad: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "bgm/the-long-road-ahead.opus"],
    volume: 0.15,
    pitch: 0,
  }, // The Long Road Ahead
  bgmRiver: {
    bus: "music",
    heardEverywhere: true,
    files: [SND + "bgm/where-the-river-bends.opus"],
    volume: 0.15,
    pitch: 0,
  }, // Where the River Bends
  // Thunder in the storm band: a close crack now and then, otherwise a rumble nearby.
  thunderClose: {
    files: [SND + "weather/sfx-thunder-close-1.opus", SND + "weather/sfx-thunder-close-2.opus"],
    volume: 0.7,
    pitch: 0.06,
    heardEverywhere: true,
  },
  thunderNearby: {
    files: [SND + "weather/sfx-thunder-nearby-1.opus", SND + "weather/sfx-thunder-nearby-2.opus"],
    volume: 0.5,
    pitch: 0.06,
    heardEverywhere: true,
  },
  // The street outside, heard through the open front door. Which one: WEATHER_SOUND.street.
  streetTown: { files: [SND + "ambience/street-loop-towncenter.opus"], volume: 0.5, pitch: 0.01, loop: true },
  streetCountry: { files: [SND + "ambience/street-loop-countryside.opus"], volume: 0.5, pitch: 0.01, loop: true },
};

/**
 * How the weather layers mix. Each layer's share by rain intensity (0..1): [from, full, fadesFrom, gone]
 * means silent below `from`, full between `full` and `fadesFrom`, silent again past `gone`.
 */
export const WEATHER_SOUND = {
  layers: {
    soft: [0, 0.12, 0.35, 0.6],
    medium: [0.28, 0.5, 0.8, 1.01],
    storm: [0.62, 0.85, 1.01, 1.02],
  } as Record<"soft" | "medium" | "storm", [number, number, number, number]>,
  driftSeconds: 2.5, // how fast the mix follows the rain
  stormRiseSeconds: { rainStormIn: 8, windStrong: 6 } as Record<string, number>, // indoors, these come up this slowly (the steadier rain carries the storm in), and fall back at driftSeconds
  doorSeconds: 0.5, // how fast the outdoors swells in and out with the door
  window: { fullWithin: 1.2, goneAt: 6 }, // tiles from the nearest window
  idleStopSeconds: 6, // a layer silent this long stops playing
  // Wind follows how wild it is out: the rain's intensity, or a breeze on grey days. Same shape as layers.
  wind: {
    soft: [0.05, 0.15, 0.4, 0.6],
    medium: [0.4, 0.6, 0.8, 0.95],
    strong: [0.7, 0.88, 1.01, 1.02],
  } as Record<"soft" | "medium" | "strong", [number, number, number, number]>,
  greyBreeze: { overcast: 0.15, cloudy: 0.08 } as Record<string, number>, // how wild a dry sky counts as
  windIndoors: 0.3, // with the door shut, the wind is this loud inside, in the rain
  windIndoorsDry: 0.15, // ...and on a dry grey day, a breeze you barely hear inside
  rainDrownsStreet: 0.8, // at full rain the street is this much quieter
};

export const SOUND_TUNING = {
  enterSeconds: 3, // when play begins from Continue (no first light), the atmosphere fades in over this long
  wakeSeconds: 9, // each morning, after the first-light cue, the atmosphere and music fade back in over this long
  firstLightSeconds: 5, // each morning the room stays quiet this long for the first-light cue, then fades back in over wakeSeconds
  targetLoudness: 0.12, // every file is evened out to about this (RMS of its audible part)
  fullVolumeWithin: 2.5, // tiles: full volume this close
  fadeOverTiles: 16, // tiles beyond that over which it fades to quiet
  quietest: 0.2, // a sound in the same room never fades below this
  nextRoom: 0.35, // a sound in the next room over is this loud; two rooms away, silent
  panWidth: 12, // tiles left or right for a full pan
  loopFadeMs: 400,
  // Footsteps
  keeperStride: 1.5, // tiles per step when walking (4.2 tiles/s: about 2.8 steps a second)
  keeperRunStride: 2.4, // tiles per step when running (7 tiles/s: about 2.9 steps a second)
  patronStride: 1.1,
  patronStepsAtOnce: 3, // at most this many guest footsteps sounding together
  // Cues
  bigTipPence: 3, // a tip this big or more (not after a Delight) plays the coin purse; smaller, the small tip sound
  coinDelayMs: 450, // a guest pays a moment after the reaction, not on top of it
  coinGapMs: 220, // a table paying at once: one clink after another, not a pile
  outcomeBreathMs: 300, // serving a whole table: each reaction rings out, then this pause, then the next
  outcomeBreathJitterMs: 70, // ...give or take, so it feels played rather than sequenced
  paperGapMs: 300, // two paper ticks closer than this sound as one
  confirmSound: true, // a piano note when you confirm a decision (picking the location and inn, finishing arranging): the "confirm" sound
  newGameChordAfterMs: 320, // New game: the chord this long after the latch, as it clacks open
  newGameDealAfterMs: 350, // ...and the intro's card is dealt this long after the intro opens, as it fades in
  soundWaitMs: 800,
  settingTickMs: 70, // the Options castanet at most this often, while a slider is dragged
  pressAnyKeyWaitMs: 1500, // after "press any key", how long the title may wait for its sounds to decode // a sound asked for on the very first click waits this long for its file to be ready
  deskShuffleAfterMs: 1100, // opening the desk: the papers shuffle this long after you sit (the chair settles by then)
  // The crowd
  crowdFadeMs: 3000,
  crowdSettleMs: 2500, // the headcount must hold this long before the murmur changes
};

/**
 * The fire's life, as sound. Each stage plays for `seconds` (real seconds), then the next; a stage
 * without `seconds` holds. Stages crossfade. Another kind of fireplace can get its own order later.
 *   lighting: kindling catches, it roars up, then settles for the evening
 *   dousing: embers for a while, then quiet
 */
export interface FireStage {
  sound: string;
  seconds?: number;
}
export const FIRE: { lighting: FireStage[]; dousing: FireStage[]; crossfadeMs: number } = {
  lighting: [{ sound: "fireSmall", seconds: 4 }, { sound: "fireLarge", seconds: 25 }, { sound: "fireMedium" }],
  dousing: [{ sound: "fireSmall", seconds: 12 }],
  crossfadeMs: 2500,
};

/** Taproom murmur: the busiest level whose headcount is reached (people in the taproom). */
/** Which cue answers each serving outcome. LEAVING is a guest giving up, not a serve: the synth tone covers it. */
export const OUTCOME_SOUND: Record<string, string> = {
  DELIGHT: "delight",
  PLEASED: "servePositive",
  FULFILLED: "serveNeutral",
  UNFINISHED: "serveNegative",
  COMPLAINS: "serveNegative",
};

export const CROWD: { sound: string; from: number }[] = [
  { sound: "crowdLow", from: 1 },
  { sound: "crowdComfortable", from: 6 },
  { sound: "crowdBusy", from: 15 },
  { sound: "crowdPacked", from: 27 },
];

/** Rooms, for which sounds carry where. Floor characters from MAP; furniture takes the room around it. */
export const ROOM_OF_TILE: Record<string, string> = {
  "~": "bedroom",
  ":": "hall",
  ",": "kitchen",
  ".": "taproom",
  _: "taproom",
  "=": "taproom",
  g: "taproom",
  s: "taproom",
  c: "taproom",
  t: "taproom",
  ";": "entry",
  b: "entry",
  E: "entry",
};
// Which rooms open onto which: each inn has its own (INNS[].roomLinks).

// ---------------------------------------------------------------------------
// The front door: it opens when someone is in the doorway and closes once the doorway is clear.
export const DOOR_TUNING = {
  doorwayRadius: 2.2, // tiles around the front door that count as "in the doorway"
  holdOpenMs: 1800, // the door stays open at least this long for a group (real time)
  holdOpenQuickMs: 900, // … and this long for one person on their own
  settleMs: 300, // the doorway must be clear this long before the door closes
  bellDelayMs: 400, // the shop bell rings this long after the door starts to open
  quickRate: 1.25, // one person: door sounds play this much faster, and the bell comes sooner
  fadeMs: 70, // a door sound that's cut off fades out this quickly
};

// ---------------------------------------------------------------------------
// Order tickets along the top of the map (see ui/tickets.ts).
export const TICKETS = {
  width: 76, // px per ticket card, before UI scaling
  gap: 8,
  restMs: 320, // a new ticket rests this long at the snap point before sliding into the row
  warmFrom: [0.6, 0.85] as [number, number], // share of the way to a walkout where the ring turns amber, then red
};

// ---------------------------------------------------------------------------
// The bill of fare: what's on today. Set at the desk.
export const DEFAULT_MENU = ["ale", "cider"];

/** A name in the middle of a sentence: lower case, except a proper name ("Dutch oven"). */
export const lowerName = (name: string): string => (name.startsWith("Dutch ") ? name : name.toLowerCase());

// Meal times: an advanced way to run the bill of fare. Off by default (one all-day bill).
// Hours are clock hours from the morning; past midnight keeps counting (25 = 1 AM).
export type MealId = "breakfast" | "lunch" | "dinner";
export const MEALS: { id: MealId; name: string; icon: string; from: number; to: number }[] = [
  { id: "breakfast", name: "Breakfast", icon: "🍳", from: 7, to: 10 },
  { id: "lunch", name: "Lunch", icon: "🥪", from: 12, to: 14 },
  { id: "dinner", name: "Dinner", icon: "🍽️", from: 18, to: 21 },
];

// Upgrades, chosen at the desk. No economy yet: they unlock as you serve more patrons.
export interface Upgrade {
  id: string;
  name: string;
  icon: string;
  desc: string;
  unlockAtServed: number;
}

export const UPGRADES: Upgrade[] = [
  { id: "kettle", name: "Copper kettle", icon: "🫖", desc: "The kettle boils twice as fast.", unlockAtServed: 8 },
  {
    id: "urn",
    name: "Tea urn",
    icon: "⚱️",
    desc: "Adds a choice at the kettle: brew a whole urn, about 8 cups, poured straight from it. Single cups stay.",
    unlockAtServed: 20,
  },
  { id: "trays", name: "Wider trays", icon: "🍽️", desc: "Carry 3 dishes per tray, and 5 drinks.", unlockAtServed: 35 },
];

// ---------------------------------------------------------------------------
// Weather: a set of states with allowed transitions and a minimum time in each, never noise.
// What falls has one continuous intensity (0..1) with named bands; a storm is a band of rain, not a state.
// When it's cold enough what falls is snow: flurries, snow, a blizzard (the same bands), and for a few hours
// after it stops guests still come in snowy. What everyone reads: tags (the sky's, the band's, `cold` from
// the temperature), and events: WeatherChanged, RainBandChanged, Thunder. Fog comes later.

export type SkyId = "clear" | "cloudy" | "overcast" | "rain";
export type RainBandId = "light-rain" | "rain" | "storm";

export const WEATHER = {
  skies: {
    clear: { name: "Clear", icon: "☀️", nightIcon: "🌙", minHours: 3, tags: ["sunny"] },
    cloudy: { name: "Cloudy", icon: "⛅", nightIcon: "☁️", minHours: 1.5, tags: [] },
    overcast: { name: "Overcast", icon: "☁️", nightIcon: "☁️", minHours: 2, tags: ["grey"] },
    rain: { name: "Rain", icon: "🌧️", nightIcon: "🌧️", minHours: 1, tags: [] },
  } as Record<SkyId, { name: string; icon: string; nightIcon: string; minHours: number; tags: string[] }>,
  /** Bands of rain intensity, in order. A band is entered at `from` and left `hysteresis` below it. */
  bands: [
    { id: "light-rain", name: "Light rain", icon: "🌦️", from: 0, tags: ["light-rain"] },
    { id: "rain", name: "Rain", icon: "🌧️", from: 0.35, tags: ["rain"] },
    { id: "storm", name: "Storm", icon: "⛈️", from: 0.7, tags: ["stormy"] },
  ] as { id: RainBandId; name: string; icon: string; from: number; tags: string[] }[],
  hysteresis: 0.06,
  bandMinMinutes: 30, // a band holds at least this long before easing or building again (a storm breaking doesn't wait)
  // Rain intensity: eases toward a target, which wanders now and then. A storm breaking jumps it.
  rainEasePerHour: 0.35,
  rainWanderEvery: [40, 15] as Organic, // game minutes between new targets while raining
  rainEndsBelow: 0.12, // once easing off, the rain stops under this
  showerStart: [0.55, 0.12] as Organic, // a sudden shower (cloudy → rain) comes down this hard at once
  stormJump: 0.3, // how far a storm breaking jumps the intensity, straight away
  stormLasts: [100, 35] as Organic, // game minutes a storm rages before the rain wanders again
  thunderPerHour: 3, // in the storm band
  /**
   * Outdoor temperature, on a scale of steps (0 freezing … 5 hot). Each location's climate gives the
   * coldest and warmest step of an ordinary day per calendar season; the weather and spells move it.
   */
  temperature: {
    steps: [
      { id: "freezing", name: "Freezing" },
      { id: "cold", name: "Cold" },
      { id: "cool", name: "Cool" },
      { id: "mild", name: "Mild" },
      { id: "warm", name: "Warm" },
      { id: "hot", name: "Hot" },
    ] as { id: TemperatureId; name: string }[],
    coldestHour: 5,
    warmestHour: 15,
    // Steps added by day (weighted by how far into the warm part of the day) and by night, per sky.
    sky: {
      clear: { day: 0.2, night: -0.6 },
      cloudy: { day: -0.1, night: 0.2 },
      overcast: { day: -0.3, night: 0.4 },
      rain: { day: -0.4, night: 0.3 },
    } as Record<SkyId, { day: number; night: number }>,
    rainPerIntensity: -0.3, // a downpour cools more than a drizzle
    eveningFall: 0.7, // under 1: after the warmest hour it cools off sooner, then levels out overnight
    easePerHour: 0.5, // steps per hour the temperature moves toward where it should be
    hysteresis: 0.12, // past a step's edge by this much before it counts as the next step
    spell: { size: 0.6, easePerHour: 0.08, everyHours: [30, 12] as Organic }, // warm spells and cold snaps: up to this many steps either way, and how often a new one sets in
    coldTagAt: 1, // at or below this step, the weather tag `cold`
    freezingTagAt: 0, // at or below this step, also `freezing`
    hotTagAt: 4, // at or above this step, the weather tag `hot` (warm or hot out)
    lines: {
      up: {
        cold: "It's a little less bitter out.",
        cool: "The cold's easing off.",
        mild: "It's turning mild out.",
        warm: "It's warming up nicely.",
        hot: "It's getting hot out.",
      },
      down: {
        freezing: "It's freezing out there now.",
        cold: "It's turning cold.",
        cool: "There's a chill in the air.",
        mild: "The heat's going out of the day.",
        warm: "It's cooling off a little.",
      },
    } as { up: Partial<Record<TemperatureId, string>>; down: Partial<Record<TemperatureId, string>> },
  },
  /** How wet the ground outside is, 0..1: guests track mud in while it's wet, unless it's frozen. */
  ground: {
    wetPerHour: 0.5, // while raining, times the intensity (at least a drizzle's worth)
    dryPerHour: { clear: 0.2, cloudy: 0.14, overcast: 0.09, rain: 0 } as Record<SkyId, number>,
    dryPerStep: 0.25, // drying, times this per step above freezing (warm days dry the road faster)
    muddyFrom: 0.3,
    frozenBelow: 0.5, // temperature under this: the ground's hard, no mud
  },
  /**
   * Per calendar season:
   *   start   odds of the sky on the first morning of a save
   *   stay    once past its minimum time, chance per hour a sky holds (else it moves on)
   *   to      where it moves on to, by weight. cloudy → rain is a sudden shower (abrupt)
   *   rain    how hard rain tends to be (target intensity)
   *   storm   chance per hour of rain that a storm breaks
   */
  seasons: {
    spring: {
      start: { clear: 2, cloudy: 3, overcast: 2, rain: 1 },
      stay: { clear: 0.6, cloudy: 0.5, overcast: 0.55, rain: 0.55 },
      to: {
        clear: { cloudy: 1 },
        cloudy: { clear: 1, overcast: 1, rain: 0.5 },
        overcast: { cloudy: 1, rain: 1.4 },
        rain: { overcast: 1, cloudy: 1.2 },
      },
      rain: [0.28, 0.2],
      storm: 0.03,
    },
    summer: {
      start: { clear: 5, cloudy: 2, overcast: 1, rain: 0.3 },
      stay: { clear: 0.85, cloudy: 0.5, overcast: 0.45, rain: 0.4 },
      to: {
        clear: { cloudy: 1 },
        cloudy: { clear: 2, overcast: 0.6, rain: 0.35 },
        overcast: { cloudy: 1.2, rain: 0.8 },
        rain: { cloudy: 1.5, overcast: 0.5 },
      },
      rain: [0.5, 0.25],
      storm: 0.08,
    },
    autumn: {
      start: { clear: 1, cloudy: 2, overcast: 3, rain: 2 },
      stay: { clear: 0.55, cloudy: 0.5, overcast: 0.7, rain: 0.75 },
      to: {
        clear: { cloudy: 1 },
        cloudy: { clear: 0.6, overcast: 1.4, rain: 0.25 },
        overcast: { cloudy: 0.7, rain: 1.5 },
        rain: { overcast: 1.5, cloudy: 0.5 },
      },
      rain: [0.45, 0.2],
      storm: 0.05,
    },
    winter: {
      start: { clear: 1, cloudy: 2, overcast: 4, rain: 2 },
      stay: { clear: 0.6, cloudy: 0.5, overcast: 0.75, rain: 0.7 },
      to: {
        clear: { cloudy: 1 },
        cloudy: { clear: 0.7, overcast: 1.5, rain: 0.1 },
        overcast: { cloudy: 0.6, rain: 1.2 },
        rain: { overcast: 1.6, cloudy: 0.4 },
      },
      rain: [0.4, 0.15],
      storm: 0.02,
    },
  } as Record<
    CalendarSeasonId,
    {
      start: Record<SkyId, number>;
      stay: Record<SkyId, number>;
      to: Record<SkyId, Partial<Record<SkyId, number>>>;
      rain: Organic;
      storm: number;
    }
  >,
  /** Snow: what falls once the temperature is low enough, back to rain once it's warmer (the gap stops flicker). */
  snow: {
    below: 0.75, // temperature step: under this, what falls is snow
    above: 1.05, // over this, it's rain again
    bands: {
      "light-rain": { name: "Flurries", icon: "🌨️", tags: ["snowy"] },
      rain: { name: "Snow", icon: "🌨️", tags: ["snowy"] },
      storm: { name: "Blizzard", icon: "❄️", tags: ["snowy", "heavy-snow"] },
    } as Record<RainBandId, { name: string; icon: string; tags: string[] }>,
    aftermathHours: [3, 1] as Organic, // after it stops: guests still come in snowy for this long, less as it goes
    soaks: 0.25, // snow wets on arrival this much against rain; the rest is `snowy`, melting into wet inside
    meltPerHour: 0.5, // snow on a guest melting, plus the fire's drying where they sit
    meltWets: 0.6, // share of the melted snow that soaks them
    doorFlakesPerMinute: 1.2, // snow blown in at the open door, times the intensity
    tint: "#f4f8ff", // snow on a guest
    lines: {
      starts: "The first flakes are falling.",
      sudden: "A flurry blows in!",
      heavier: { rain: "It's snowing properly now.", storm: "A blizzard's blowing in." } as Record<string, string>,
      easing: {
        "light-rain": "The snow's easing to a few flakes.",
        rain: "The blizzard's dying down. Still snowing.",
      } as Record<string, string>,
      stops: "The snow has stopped. Everything's gone quiet.",
      toSnow: "The rain's turning to snow.",
      toRain: "The snow's turning to sleet, then rain.",
    },
  },
  /** What the keeper notices, in the log. */
  lines: {
    sky: {
      "clear>cloudy": "Clouds are drifting over.",
      "cloudy>clear": "The sky's clearing.",
      "cloudy>overcast": "The sky's closing in, grey.",
      "overcast>cloudy": "The cloud's breaking up.",
      "overcast>rain": "It's starting to rain.",
      "cloudy>rain": "A sudden shower comes down!",
      "rain>overcast": "The rain has stopped.",
      "rain>cloudy": "The rain has stopped. Brighter out.",
    } as Record<string, string>,
    heavier: { rain: "The rain's getting heavier.", storm: "It's pouring now. A proper storm." } as Record<
      string,
      string
    >,
    stormBreaks: "A storm breaks!",
    easing: { "light-rain": "The rain's easing off.", rain: "The storm's passing. Still raining." } as Record<
      string,
      string
    >,
  },
};

// ---------------------------------------------------------------------------
// Light (ui/light.ts). Daylight by the hour, shifted by the calendar season, dimmed by the weather;
// lamps the keeper lights when it gets gloomy inside; candles on the tables; the fire.

export const LIGHT = {
  dawn: [5, 8] as [number, number], // daylight rises between these hours
  dusk: [17, 20.5] as [number, number], // and falls between these
  // Hours later dawn and earlier dusk at midwinter (+) and midsummer (−), on a smooth curve through the year in
  // between. It follows the location's calendar seasons, so a long winter is a long dark stretch.
  yearShift: { midwinter: 1.5, midsummer: -1 },
  weather: { clear: 1, cloudy: 0.85, overcast: 0.65, rain: 0.6, rainPerIntensity: 0.3 } as Record<string, number> & {
    rainPerIntensity: number;
  },
  snow: { lets: 0.8, perIntensity: 0.35, flakes: 4, sill: 0.16 }, // snow light is brighter than rain's; flakes drifting past a pane; the white sill, as a share of the pane
  maxDark: 0.72, // how dark the inn gets with no light at all
  nightTint: "12,14,32", // the colour of the dark (r,g,b)
  lampsOnBelow: 0.45, // indoor light under this: the lamps go on
  lampsOffAbove: 0.6, // over this: they go out (the gap stops flicker)
  lampStrength: 0.85,
  lampWarm: 0.12,
  windowReach: 3.5, // tiles of daylight around a window
  fire: { reach: 6, strength: 0.95, warm: 0.22 },
  heater: { reach: 2.5, strength: 0.45, warm: 0.2 },
  candle: { reach: 2, strength: 0.75, warm: 0.1 },
  keeperCandle: { from: 0.12, reach: 2.6, strength: 0.8, warm: 0.13 }, // the candle the keeper carries, once it's this dark
  flash: { near: 0.55, far: 0.2, ms: 350 },
  // The temperature outside colours the light: a cold blue or a warm gold over the daylight, stronger by the
  // windows; a bluer dark on cold nights; frost or haze on the panes; the fire's glow counts for more in the cold.
  temperature: {
    coldBelow: 2.5, // temperature step under which the light turns cold, fully so at freezing
    hotAbove: 3.5, // over which it turns warm, fully so at hot
    coldCast: "150,185,235",
    coldCastMax: 0.13,
    hotCast: "255,196,110",
    hotCastMax: 0.11,
    windowPool: 0.35, // the cast in the daylight by a window, times its strength
    nightCold: "8,16,44",
    nightWarm: "22,15,28", // the colour of the dark (r,g,b) on a freezing and a hot night
    frostBelow: 1, // temperature under this: frost creeps over the panes, fully at 0
    fireHazeCold: 0.5, // the fire's warm haze, up to this much more on a freezing day
  },
  // Hanging lamps: each inn has its own (INNS[].lamps).
};

// ---------------------------------------------------------------------------
// Pacing and rules. Tune these by playing.

export const TUNING = {
  dayStartHour: 6,
  dayLengthMinutes: 20 * 60, // 6 AM to 2 AM
  realSecondsPerGameMinute: 3, // at speed x1. A chill pace.
  speeds: [0.5, 1, 2, 4],
  lineStaleMinutes: 12,
  // How long a spoken line stays up, in real seconds: base + per character, clamped. With someone at the
  // table waiting to talk, a line can be cut after this share of it.
  speech: { baseSeconds: 1.4, perChar: 0.05, minSeconds: 2.2, maxSeconds: 6, cutShare: 0.5 }, // a guest's line that waited this long for their table to go quiet is dropped
  windowReach: 2.1, // tiles from a window's middle the keeper can open it from: across a desk or a chest standing under it
  quietClockBoost: 5, // extra speed while the inn is closed or empty
  keeperWalk: 4.2, // tiles per real second
  keeperRun: 7,
  hatchCapacity: 8,
  shelfCapacity: 2, // finished dishes a station can hold, waiting to be picked up
  // Freshness, first pass: food left over a night turns day-old (still servable, a bit less nice);
  // anything older goes to the hens.
  staleTag: "day-old",
  stalePenalty: -1, // everyone minds day-old food a little
  speedUpFactor: 1.4, // holding Space at a crafting station
  delightThreshold: 3,
  scoring: { love: 2, like: 1, dislike: -2, missingGarnish: -2 },
  // Groups of visitors: chance of each size (1 to 6). Never larger than the biggest table.
  groupSizeWeights: [0.45, 0.28, 0.12, 0.08, 0.04, 0.03],
  outcomeShowMinutes: 10,
  // Mess
  tableDirtyAt: 2, // dirt units before a table counts as dirty
  spillChancePerHour: 0.5, // times messiness, while eating or drinking
  cleanSeconds: [2.4, 0.8] as Organic, // real seconds of holding Space
  // Snack bowls
  bowlEatenPerHour: 0.35, // share of a bowl one patron who likes it picks at in an hour
  bowlCommentChance: 0.5, // chance someone who loves or hates the snack says so
  // Arrivals per game hour, by clock hour (0-23). Multiplied by the debug flow slider.
  flowByHour: [
    0.6, 0.4, 0, 0, 0, 0, 0.3, 0.8, 1.0, 1.2, 1.2, 1.6, 2.0, 1.8, 1.0, 0.8, 1.0, 2.2, 3.2, 3.4, 3.0, 2.4, 1.6, 1.0,
  ],
};
