import type { Organic } from "./core.js";
import type { CalendarSeasonId, StationKind } from "./data.js";

export type Pence = number;
export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Container = "cup" | "glass" | "bowl" | "plate" | "table";
export type PickUp = "ladle" | "pour" | "slice" | "take";
export type MealTime = "breakfast" | "lunch" | "dinner" | "between";
export type Hours = [from: number, to: number];
export type DeliveryDays = "daily" | Weekday[];

export interface IngredientUse {
  id?: string;
  role?: string;
  units: number;
  stages?: string[];
}
export interface IngredientGroup {
  pick: [min: number, max: number];
  options: IngredientUse[];
}

export interface DishEffect {
  openness?: number;
  patience?: number;
  hunger?: number;
  thirst?: number;
  flipTag?: { from: string; to: string };
  shown?: string;
}

export interface DishData {
  id: string;
  name: string;
  icon: string;
  tableSnack?: boolean;
  container: Container;
  boughtAs?: string;
  garnish?: { pick: [min: number, max: number] };
  traySlots: number;
  pickUp: PickUp;
  meals: MealTime[];
  madeAt?: { kinds: StationKind[] };
  tended?: boolean;
  minutes?: Organic;
  batch?: { servings: Organic; calledWhenReady?: string; storedIn?: string };
  tags: string[];
  ingredients?: { fundamental: IngredientUse[]; base: IngredientGroup; optional: IngredientGroup };
  spoilage?: string;
  price?: { fixed?: Pence };
  seasons?: { craved?: CalendarSeasonId[] };
  effects?: {
    needs?: { hunger?: number; thirst?: number; warmth?: number };
    minutesToEat?: Organic;
    mess?: number;
    onConsuming?: DishEffect[];
  };
  text?: {
    craftingStation?: string;
    snackBowl?: string;
    journal?: string;
    patronOrders?: string[];
    patronPraises?: string[];
    patronComplaints?: string[];
  };
}
export interface DishesData {
  dishes: DishData[];
}

export interface StageEffect {
  addTags: string[];
  removeTags: string[];
  priceFactor: number;
  tastePenalty: number;
  unservable?: boolean;
}

export interface IngredientData {
  id: string;
  name: string;
  description: string;
  icon: string;
  unit: string;
  worth: Pence;
  tags: string[];
  roles: string[];
  garnishFor?: Container[];
  spoilage: string;
  onceOpened?: string;
  spoilageOverrides?: Record<string, Partial<StageEffect>>;
  seasons?: CalendarSeasonId[];
}
export interface IngredientsData {
  roles: Record<string, string>;
  ingredients: IngredientData[];
}

export interface SpoilageProfile {
  stages: Record<string, number>;
  stageEffects?: Record<string, Partial<StageEffect>>;
}
export interface SpoilageData {
  stageEffects: Record<string, StageEffect>;
  profiles: Record<string, SpoilageProfile>;
}

export interface EconomyData {
  price: {
    markup: number;
    margin: number;
    readyMade: number;
    prepPerMinute: { tended: Pence; untended: Pence };
    perTraySlot: Pence;
    roundShownTo: Pence;
  };
  houseLevels: { id: "cheap" | "fair" | "dear"; factor: number; flow: number }[];
  tips: {
    delight: { share: number; atLeast: Pence };
    pleased: { share: number; atLeast: Pence };
    walkoutShare: number;
  };
  startingPurse: Pence;
  startingPantry: Record<string, number>;
  deliveryFee: Pence;
  upkeep: {
    licence: { pence: Pence; weekday: string };
    firewood: { item: string; fireLogsPerHour: number; stoveLogsPerHour: number };
    lampOil: { item: string; pintsPerHour: number; darkFlow: number; darkPatience: number };
    sundries: { item: string; perGuest: number; tipShareWithout: number };
  };
  wear: { messyFrom: number; sharePerMessyGuest: number; maxShare: number; mostMishaps: number; mishaps: string[] };
  sellBackShare: number;
  fetchMinutes: number;
  suppliers: { priceFactor: number };
}

export type EquipmentType = "crafting" | "storage" | "gear" | "utensil" | "tray" | "furniture" | "heater";
export interface Heat {
  room: number;
  local: number;
  reach: number;
  logsPerHour: number;
}
export interface EquipmentPiece {
  id: string;
  name: string;
  icon: string;
  type: EquipmentType;
  shape?: string[];
  shopTab: "stoves" | "hearth" | "cookware" | "drinks" | "storage" | "serving" | "taproom";
  seat?: "table" | "chair" | "stool" | "bench";
  comfort?: number;
  feel?: number;
  seats?: number;
  standing?: number;
  price: Pence;
  line?: string;
  tier?: number;
  slots?: { name: string; kinds: StationKind[] }[];
  craftingSpeed?: number;
  fuel?: "wood";
  hearth?: boolean;
  hearthOnly?: boolean;
  usedIn?: StationKind[];
  servingsBonus?: number;
  holds?: string[];
  capacity?: { batches?: number; servings?: number };
  serveSeconds?: Organic;
  traySlots?: number;
  heat?: Heat;
  text?: { shopCard?: string };
}
export interface SeasoningTrait {
  id: string;
  name: string;
  text: string;
  weight: number;
  speed?: number;
  servings?: number;
  batchesOnly?: boolean;
  tag?: string;
  fits?: string[];
  usedOnly?: boolean;
}
export interface EquipmentHealth {
  base: number;
  perTier: number;
  lossPerServing: number;
  breakChanceAtZero: number;
  lookOver: { seconds: number; restores: number };
  mendSeconds: number;
  tinker: { share: number; least: Pence; minutes: number };
}
export interface UsedHardware {
  stock: number;
  weekday: string;
  price: [number, number];
  perLevel: number;
  perTaste: number;
  healthWeight: number;
  mostPrice: number;
  health: [number, number];
  made: [number, number];
  oddChance: number;
}
export interface EquipmentData {
  health: EquipmentHealth;
  used: UsedHardware;
  seasoning: { levelsAt: number[]; tastesFromLevel: number; traits: SeasoningTrait[] };
  equipment: EquipmentPiece[];
}

export interface InventoryLine {
  item: string;
  pack?: { units: number; name: string };
}
export interface SupplierFields {
  priceFactor?: number;
  deliveryDays?: DeliveryDays;
  orderBy?: number;
  distanceInMinutes?: number;
  openHours?: Hours;
  inventory?: InventoryLine[];
}
export interface SupplierData extends SupplierFields {
  id: string;
  name: string;
  icon: string;
  people: string[];
  inventory: InventoryLine[];
}
export interface SuppliersData {
  suppliers: SupplierData[];
}

export type TemperatureId = "freezing" | "cold" | "cool" | "mild" | "warm" | "hot";
export interface ClimateData {
  rain: number;
  storm: number;
  temperature: [coldest: TemperatureId, warmest: TemperatureId];
  carterLate?: number;
}

export interface LocationData {
  id: string;
  name: string;
  icon: string;
  seasonDays: [spring: number, summer: number, autumn: number, winter: number];
  climate: Record<CalendarSeasonId, ClimateData>;
  traffic: number;
  shelter: number;
  visitorWeights: Record<string, number>;
  marketDay?: string;
  streetSound: "streetTown" | "streetCountry";
  suppliers: ({ id: string } & SupplierFields)[];
  history?: { yearsAgo: number; lines: string[] }[];
  text: { at?: string; cardChips: string[]; card: string; back?: string };
}
export interface LocationsData {
  locations: LocationData[];
}

export type WalkthroughStepId = "desk" | "bill" | "cook" | "open" | "greet" | "make" | "carry" | "eat" | "buy";
export interface WalkthroughData {
  steps: { id: WalkthroughStepId; text: string; reward: number }[];
}

export type KnackId = "quickHands" | "charm" | "keenEye" | "gentleHands" | "handy";
export interface KnackTier {
  points: number;
  value: number;
  text: string;
}
export interface Knack {
  id: KnackId;
  icon: string;
  name: string;
  text: string;
  tiers: KnackTier[];
}
export interface SkillsData {
  startKnown: string[];
  xpPerServe: Partial<Record<"DELIGHT" | "PLEASED" | "FULFILLED" | "UNFINISHED" | "COMPLAINS", number>>;
  levels: { first: number; step: number };
  recipes: { dish: string; points: number }[];
  knacks: Knack[];
}

export interface BuildingUpgrade {
  id: string;
  name: string;
  icon: string;
  price: Pence;
  insulation: number;
  daysClosed: number;
  text: string;
}
export interface BuildingData {
  upgrades: BuildingUpgrade[];
}
