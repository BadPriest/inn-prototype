// Ready-made goods (inn#64): a baker's pie for the pie safe, a batch of the baker's bread for the
// bread case. They serve guests who order pie or bread like your own, with one broad tag: pleasant
// for most, a Delight for almost nobody. No recipe needed, and no oven. Priced from what they cost
// (economy.json price.readyMade).

import { RECIPES } from "./data.js";
import type { Game, Item } from "./game.js";
import { uid } from "./core.js";
import { breadCaseKeys } from "./crafting.js";
import { applyTaken, have, takeStockFrom } from "./stock.js";

/** Each ready-made good: the dish it serves as, how many servings, and where it's kept. */
export const READY_MADE: Record<
  string,
  { dish: string; servings: number; name: string; keptIn: "piesafe" | "breadcase" }
> = {
  bakersPie: { dish: "pie", servings: 6, name: "Baker's pie", keptIn: "piesafe" },
  bakersBread: { dish: "bread", servings: 8, name: "Baker's bread", keptIn: "breadcase" },
};

const goodFor = (dish: string) => Object.entries(READY_MADE).find(([, r]) => r.dish === dish);

function readyItem(id: string, tags: string[]): Item {
  const r = READY_MADE[id];
  return { id: uid(), recipeId: r.dish, name: r.name, kind: "food", tags, options: [], readyMade: id };
}

/** Somewhere to keep it: a pie safe, a bread case. */
const keepers = (g: Game, keptIn: "piesafe" | "breadcase") => g.world.furniture.filter((f) => f.kind === keptIn);

/** Set one out from the pantry: a pie into the pie safe, a batch into a bread case. False if there's none or no room. */
export function setOut(g: Game, id: string, quiet = false): boolean {
  const r = READY_MADE[id];
  if (!r || have(g, id) < 1) return false;
  if (r.keptIn === "piesafe") {
    if (!keepers(g, "piesafe").length || g.pieSafe.length >= g.pieSafeCapacity) return false;
    const taken = takeStockFrom(g, [{ id, units: 1 }]);
    const item = readyItem(id, applyTaken(["homely"], taken));
    g.pieSafe.push({ id: uid(), item, left: r.servings, total: r.servings, bakedDay: g.day });
  } else {
    const key = keepers(g, "breadcase")
      .flatMap((f) => breadCaseKeys(f.id))
      .find((k) => !g.pots.has(k));
    if (!key) return false;
    const taken = takeStockFrom(g, [{ id, units: 1 }]);
    g.pots.set(key, { item: readyItem(id, applyTaken(["homely"], taken)), left: r.servings, total: r.servings });
  }
  if (!quiet)
    g.say(
      `${r.name} set out: ${r.servings} ${r.keptIn === "piesafe" ? "slices in the pie safe" : "slices in the bread case"}.`,
    );
  return true;
}

/** After a delivery's carried in: set out whatever fits, and say so. */
export function setOutDelivered(g: Game): void {
  for (const id of Object.keys(READY_MADE)) {
    let n = 0;
    while (setOut(g, id, true)) n++;
    if (n)
      g.say(
        `${READY_MADE[id].name}${n > 1 ? ` ×${n}` : ""} set out in the ${READY_MADE[id].keptIn === "piesafe" ? "pie safe" : "bread case"}.`,
      );
  }
}

/** Can this dish be served without cooking it: a place to keep it, and some kept or in the pantry. */
export function servedReadyMade(g: Game, dish: string): boolean {
  const found = goodFor(dish);
  if (!found) return false;
  const [id, r] = found;
  if (!keepers(g, r.keptIn).length) return false;
  if (r.keptIn === "piesafe") return g.pieSafe.length > 0 || have(g, id) > 0;
  return keepers(g, "breadcase").some((f) => breadCaseKeys(f.id).some((k) => g.pots.has(k))) || have(g, id) > 0;
}

/** Dishes with servings on display, kept where guests can see them: slices in the pie safe, bread in the bread case (yours or the baker's). */
export function onDisplay(g: Game): Set<string> {
  const out = new Set<string>();
  for (const p of g.pieSafe) if (p.left > 0) out.add(p.item.recipeId);
  for (const f of keepers(g, "breadcase"))
    for (const k of breadCaseKeys(f.id)) {
      const pot = g.pots.get(k);
      if (pot && pot.left > 0) out.add(pot.item.recipeId);
    }
  return out;
}

/** What a guest can order now: what's on the bill of fare, and whatever's on display. */
export function orderable(g: Game): Set<string> {
  return new Set([...g.billNow(), ...onDisplay(g)]);
}

export const readyMadeRecipe = (id: string) => RECIPES.find((x) => x.id === READY_MADE[id]?.dish);
