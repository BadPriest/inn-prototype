// Trays, pickup, pouring, garnishing and delivery.
import { flipTags, servedEffects, showFlip } from "./snacks.js";
import { useSundries } from "./upkeep.js";
import { addStock, have, takeStock } from "./stock.js";
import { RECIPES, TUNING, currentDishId, garnishById, garnishesFor, pieceById, traySlotsOf } from "./data.js";
const needsOf = (recipeId) => RECIPES.find((r) => r.id === currentDishId(recipeId))?.needs;
import { makeItem, serveFromPot, steepTea } from "./crafting.js";
import { dist } from "./world.js";
import { organic, uid } from "./core.js";
import { afterServe, describeReaction, judge } from "./tastes.js";
import { inspireOthers, maybeIntroduce } from "./patrons.js";
import { priceOf, takeCoin, tipFor } from "./money.js";
import { gainXp } from "./skills.js";
export function trayItems(g) {
    return [...g.keeper.trays[0].items, ...g.keeper.trays[1].items];
}
/** The icon for a dish or drink, plus its garnish if it has one. */
export function iconFor(recipeId, garnish) {
    const r = RECIPES.find((x) => x.id === recipeId)?.icon ?? (recipeId === "bowl" ? "🥣" : "");
    const gi = garnishById(garnish)?.icon ?? "";
    return r + gi;
}
export function itemLabel(i) {
    if (i.whole && i.recipeId === "tea")
        return `${iconFor(i.recipeId)} A pot of ${i.name.toLowerCase()} for the urn (${i.whole} cups)`;
    if (i.whole && i.recipeId === "bread")
        return `${iconFor(i.recipeId)} A batch of ${i.name.toLowerCase()} for the bread case (${i.whole} slices)`;
    const base = i.whole
        ? `${iconFor(i.recipeId, i.garnish)} Whole ${i.name.charAt(0).toLowerCase()}${i.name.slice(1)} (${i.whole} slices)`
        : `${iconFor(i.recipeId, i.garnish)} ${i.name}`;
    return i.ticketName ? `${base} → ${i.ticketName}` : base;
}
const slotsOfItem = (it) => (it.whole ? Math.max(2, traySlotsOf(it.recipeId)) : traySlotsOf(it.recipeId));
export const slotsUsed = (t) => t.items.reduce((n, it) => n + slotsOfItem(it), 0);
/** What a tray carries, for how it's drawn. */
export function trayLook(t) {
    const kinds = new Set(t.items.map((it) => it.kind));
    return kinds.size === 0 ? null : kinds.size > 1 ? "mixed" : kinds.has("food") ? "food" : "drink";
}
export const TRAY_COLOUR = { food: "#c9a46b", drink: "#8fb3c9", mixed: "#b3ab99" };
const fits = (g, t, slots) => slotsUsed(t) + slots <= g.traySlots;
/** Put an item on a tray: the one already in use if it fits there, else the other. */
export function addToTray(g, item) {
    const trays = [...g.keeper.trays].sort((a, b) => b.items.length - a.items.length);
    const target = trays.find((t) => fits(g, t, slotsOfItem(item)));
    if (!target)
        return false;
    target.items.push(item);
    return true;
}
export function removeFromTray(g, item) {
    g.accountedFor.add(item.id);
    for (const t of [...g.keeper.trays, ...g.setDown.map((s) => s.tray)]) {
        const i = t.items.indexOf(item);
        if (i >= 0) {
            t.items.splice(i, 1);
        }
    }
    g.setDown = g.setDown.filter((s) => s.tray.items.length > 0);
}
/** Items on trays set down on this table. */
function itemsSetDownOn(g, tableKey) {
    const f = g.world.furniture.find((ff) => ff.kind === "table" && `${ff.tiles[0].x},${ff.tiles[0].y}` === tableKey);
    if (!f)
        return [];
    return g.setDown.filter((s) => f.tiles.some((t) => t.x === s.x && t.y === s.y)).flatMap((s) => s.tray.items);
}
export function pickupFromHatch(g) {
    if (!g.hatch.length) {
        g.say("The hatch is empty.");
        return;
    }
    const taken = [];
    // Oldest first. Anything that doesn't fit stays where it is.
    for (const item of [...g.hatch]) {
        if (addToTray(g, item)) {
            taken.push(item);
            g.hatch.splice(g.hatch.indexOf(item), 1);
            g.bus.emit({ type: "ItemPickedUp", itemId: item.id });
        }
    }
    if (taken.length)
        g.say(`Picked up ${taken.map(itemLabel).join(", ")}.`);
    else
        g.say("No room on your trays.");
}
/** Take one chosen item from the hatch. */
export function takeFromHatch(g, item) {
    if (!addToTray(g, item)) {
        g.say("No room on your trays for that.");
        return;
    }
    g.hatch.splice(g.hatch.indexOf(item), 1);
    g.bus.emit({ type: "ItemPickedUp", itemId: item.id });
    g.say(`Picked up ${itemLabel(item)}.`);
}
/** Surface tiles a tray can go on: counter and tables. */
export function surfaceNear(g) {
    const k = g.keeper.pos;
    let best = null;
    for (let y = Math.floor(k.y) - 2; y <= Math.floor(k.y) + 2; y++) {
        for (let x = Math.floor(k.x) - 2; x <= Math.floor(k.x) + 2; x++) {
            const t = g.world.tile(x, y);
            if (!t || (t.def.kind !== "counter" && t.def.kind !== "table"))
                continue;
            if (g.setDown.some((s) => s.x === x && s.y === y))
                continue;
            const d = Math.hypot(x + 0.5 - k.x, y + 0.5 - k.y);
            const dot = ((x + 0.5 - k.x) * g.keeper.facing.x + (y + 0.5 - k.y) * g.keeper.facing.y) / (d || 1);
            const score = d - dot * 0.5;
            if (d <= 1.45 && (!best || score < best.d))
                best = { x, y, d: score };
        }
    }
    return best ? { x: best.x, y: best.y } : null;
}
export function setTrayDown(g, index) {
    const tray = g.keeper.trays[index];
    if (!tray.items.length) {
        g.say("That tray is empty.");
        return;
    }
    const spot = surfaceNear(g);
    if (!spot) {
        g.say("Nowhere to set it down here. Try the counter or a table.");
        return;
    }
    g.setDown.push({ id: uid(), x: spot.x, y: spot.y, tray: { items: [...tray.items] } });
    tray.items = [];
    g.say("You set the tray down.");
}
export function pickUpTray(g, s) {
    const free = g.keeper.trays.find((t) => t.items.length === 0);
    if (!free) {
        g.say("Both hands are full.");
        return;
    }
    free.items = s.tray.items;
    g.setDown = g.setDown.filter((x) => x.id !== s.id);
    g.say("You pick the tray back up.");
}
export function trayRoomFor(g, recipeId) {
    return g.keeper.trays.some((t) => fits(g, t, traySlotsOf(recipeId)));
}
// Pouring takes a moment (the barrel's or urn's serveSeconds). The drink lands on a tray when it's done;
// walking away stops it. `from` is "tap:<recipe>" or the id of a station holding a drink pot (the urn).
export function startPour(g, from, recipeId) {
    if (g.pouring) {
        g.say("Still pouring…");
        return;
    }
    const tap = from.startsWith("tap:");
    const drink = recipeId ?? g.pots.get(from)?.item.recipeId ?? "tea";
    if (!trayRoomFor(g, drink)) {
        g.say("No room for a drink on your trays.");
        return;
    }
    const bought = tap ? RECIPES.find((r) => r.id === drink)?.boughtAs : undefined;
    if (bought && have(g, bought) < 1) {
        g.say(`The ${drink} barrel is dry. Order more at the desk.`);
        return;
    }
    const piece = tap
        ? pieceById(g.world.furniture.find((f) => f.tap === drink)?.equip?.id ?? "")
        : pieceById(g.world.slot(from)?.f.equip?.id ?? "");
    const seconds = piece?.serveSeconds ?? pieceById(tap ? "aleBarrel" : "teaUrn")?.serveSeconds ?? [2, 0.2];
    g.pouring = { id: uid(), from, recipeId, at: { ...g.keeper.pos }, progress: 0, total: organic(seconds) };
    g.bus.emit({ type: "PourStarted", id: g.pouring.id, from: tap ? "tap" : "urn" });
}
/** Stop pouring (right-click). The drink isn't made. */
export function cancelPour(g) {
    const p = g.pouring;
    if (!p)
        return;
    g.pouring = null;
    g.bus.emit({ type: "PourEnded", id: p.id, done: false });
    g.say("You stop pouring.");
}
/** Called every frame the game isn't paused, with real seconds. */
export function updatePour(g, realDt) {
    const p = g.pouring;
    if (!p)
        return;
    if (dist(p.at, g.keeper.pos) > 0.3) {
        g.pouring = null;
        g.bus.emit({ type: "PourEnded", id: p.id, done: false });
        g.say("You stop pouring.");
        return;
    }
    p.progress += realDt;
    if (p.progress < p.total)
        return;
    g.pouring = null;
    if (p.from.startsWith("tap:"))
        pour(g, p.recipeId);
    else if (p.recipeId?.startsWith("leaf:"))
        steepTea(g, p.from, p.recipeId.slice(5));
    else
        serveFromPot(g, p.from);
    g.bus.emit({ type: "PourEnded", id: p.id, done: true });
}
export function pour(g, recipeId) {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (r.boughtAs && !takeStock(g, [{ id: r.boughtAs, units: 1 }])) {
        g.say(`The ${r.name.toLowerCase()} barrel is dry.`);
        return;
    }
    const item = makeItem(r, []);
    if (addToTray(g, item))
        g.say(`Poured ${r.name.toLowerCase()}.`);
    else {
        if (r.boughtAs)
            addStock(g, r.boughtAs, 1);
        g.say("No room for a drink on your trays.");
    }
}
/** What on the trays could take a garnish: drinks at the bar's garnish spot, dishes at the kitchen's garnish board. */
export function garnishableDrinks(g, kind) {
    return trayItems(g).filter((i) => !i.garnish && !i.whole && (!kind || i.kind === kind) && garnishesFor(i.recipeId).length > 0);
}
/** The kind a garnish place is for: the kitchen's board does dishes, the bar's spot drinks. */
export const garnishKindAt = (name) => (name === "Garnish board" ? "food" : "drink");
export function applyGarnish(g, item, garnishId) {
    const gar = garnishById(garnishId);
    if (!takeStock(g, [{ id: gar.id, units: 1 }])) {
        g.say(`There's no ${gar.name.toLowerCase()} left in the pantry.`);
        return;
    }
    item.garnish = gar.id;
    item.tags = [...new Set([...item.tags, ...gar.tags])];
    item.name = `${item.name} with ${gar.name.toLowerCase()}`;
    g.stats.garnished++;
    g.bus.emit({ type: "ItemGarnished", itemId: item.id });
    g.say(`${item.name}.`);
}
/** Judged as they taste it: a bowl on their table may flip a tag (shown over their head). Its own effects reach them too. */
function judgeWithBowl(g, p, item, order) {
    const { tags, flips } = flipTags(g, p, item.tags);
    if (flips.length)
        showFlip(g, p, flips[0].from, flips[0].to);
    servedEffects(p, item.recipeId);
    return judge(g, p, flips.length ? { ...item, tags } : item, order);
}
/** Kept for Innsight: what they were served and how it went, this visit and (regulars) the last few. */
function noteServed(g, p, item, outcome) {
    const icon = iconFor(item.recipeId, item.garnish) || "🥣";
    (p.served ??= []).push({ icon, outcome });
    const st = g.regular(p.regularId);
    if (st) {
        (st.served ??= []).push({ icon, outcome, day: g.day });
        if (st.served.length > 8)
            st.served.splice(0, st.served.length - 8);
    }
}
/** The unasked-serve card: give a patron something they didn't order. Never fulfils an order. */
export function serveUnasked(g, p, item) {
    removeFromTray(g, item);
    const v = judgeWithBowl(g, p, item, null);
    noteServed(g, p, item, v.outcome);
    p.marker = { text: v.outcome, until: g.minute + TUNING.outcomeShowMinutes };
    if (v.line)
        g.speak(p, v.line, 1, true);
    else if (v.outcome === "DELIGHT")
        g.speak(p, "For me? Oh!", 1, true);
    g.stats.served++;
    g.totalServed++;
    p.consuming = {
        icon: iconFor(item.recipeId, item.garnish) || "🥣",
        kind: item.kind,
        from: g.minute,
        tags: item.tags,
        needs: needsOf(item.recipeId),
    };
    g.stats.outcomes[v.outcome] = (g.stats.outcomes[v.outcome] ?? 0) + 1;
    g.bus.emit({ type: "ServeOutcome", patronId: p.id, outcome: v.outcome, score: v.score });
    gainXp(g, v.outcome);
    g.noSundries = !useSundries(g);
    takeCoin(g, p, 0, tipFor(v.outcome, priceOf(g, item)), v.outcome === "DELIGHT"); // on the house: only a tip, if it lands
    g.journal(p, `Offered, unasked: ${item.name} [${item.tags.join(", ")}]: ${describeReaction(p, v)}.${v.line ? ` “${v.line}”` : ""}`);
    for (const m of afterServe(g, p, item, v)) {
        g.journal(p, m, "moment");
        g.stats.moments.push(m);
        g.say(`✦ ${m}`);
    }
    // If they had nothing in front of them, they now do.
    if (p.state === "seated") {
        p.state = "consuming";
        const [c] = p.consumeTime;
        p.consumeUntil = g.minute + c;
    }
    g.say(`🃏 ${p.name}: ${item.name}, unasked → ${v.outcome}${v.line ? ` “${v.line}”` : ""}`);
    if (v.outcome === "DELIGHT")
        inspireOthers(g, p, item);
}
/** Serve whatever on the trays matches this patron's open order. Items made for them come first. */
export function deliverTo(g, p, quiet = false, extra = []) {
    const order = g.order(p.orderId);
    if (!order || !order.open) {
        if (!quiet)
            g.say(`${p.name} isn't waiting on anything.`);
        return false;
    }
    const matches = [...trayItems(g), ...extra].filter((i) => i.recipeId === order.recipeId && !i.whole);
    const item = matches.find((i) => i.ticket === p.id) ??
        (order.wantOption ? matches.find((i) => !i.ticket && i.options?.includes(order.wantOption)) : undefined) ??
        matches.find((i) => !i.ticket) ??
        matches.find((i) => !g.patron(i.ticket)?.orderId || !g.order(g.patron(i.ticket).orderId)?.open) ??
        matches[0];
    if (!item) {
        if (!quiet)
            g.say(`Nothing on your trays for ${p.name} (wants ${order.label}).`);
        return false;
    }
    removeFromTray(g, item);
    order.open = false;
    g.bus.emit({ type: "OrderFulfilled", orderId: order.id });
    const v = judgeWithBowl(g, p, item, order);
    noteServed(g, p, item, v.outcome);
    p.state = "consuming";
    const [c, s] = p.consumeTime;
    const base = c + (Math.random() - 0.5) * s;
    p.consumeUntil = g.minute + (v.outcome === "UNFINISHED" || v.outcome === "COMPLAINS" ? base * 0.4 : base);
    p.marker = { text: v.outcome, until: g.minute + TUNING.outcomeShowMinutes };
    if (v.line)
        g.speak(p, v.line, 1, true);
    g.stats.served++;
    g.totalServed++;
    p.consuming = {
        icon: iconFor(item.recipeId, item.garnish) || "🥣",
        kind: item.kind,
        from: g.minute,
        tags: item.tags,
        needs: needsOf(item.recipeId),
    };
    g.stats.outcomes[v.outcome] = (g.stats.outcomes[v.outcome] ?? 0) + 1;
    g.bus.emit({ type: "ServeOutcome", patronId: p.id, outcome: v.outcome, score: v.score });
    gainXp(g, v.outcome);
    g.noSundries = !useSundries(g);
    // An ordered serve can't go wrong: they always pay for it. The tip follows the reaction.
    const price = priceOf(g, item);
    takeCoin(g, p, price, tipFor(v.outcome, price), v.outcome === "DELIGHT");
    // The journal records what happened, never the answer.
    g.journal(p, `${item.name} [${item.tags.join(", ")}]: ${describeReaction(p, v)}.${v.line ? ` “${v.line}”` : ""}`);
    const moments = afterServe(g, p, item, v);
    for (const m of moments) {
        g.journal(p, m, "moment");
        g.stats.moments.push(m);
        g.say(`✦ ${m}`);
    }
    maybeIntroduce(g, p);
    g.say(`${p.name}: ${item.name} → ${v.outcome}${v.line ? ` “${v.line}”` : ""}`);
    if (v.outcome === "DELIGHT")
        inspireOthers(g, p, item);
    return true;
}
/** Everyone sitting at this table: unload whatever matches their orders (dishes made for them first). */
export function serveTable(g, tableKey) {
    const table = g.world.tables.find((t) => t.key === tableKey);
    if (!table)
        return;
    const seated = table.chairs.map((c) => g.patron(c.occupant)).filter((p) => !!p && p.state === "waiting");
    if (!seated.length) {
        g.say("Nobody at this table is waiting on anything.");
        return;
    }
    // People with a dish made for them by name go first, so their dish isn't given to a tablemate.
    seated.sort((a, b) => Number(trayItems(g).some((i) => i.ticket === b.id)) - Number(trayItems(g).some((i) => i.ticket === a.id)));
    let served = 0;
    const missing = [];
    for (const p of seated) {
        // A tray set down on the table counts too.
        if (deliverTo(g, p, true, itemsSetDownOn(g, tableKey)))
            served++;
        else {
            const o = g.order(p.orderId);
            if (o?.open)
                missing.push(`${p.name} (${o.label})`);
        }
    }
    if (!served)
        g.say(`Nothing on your trays for this table. Waiting: ${missing.join(", ")}.`);
    else if (missing.length)
        g.say(`Still waiting here: ${missing.join(", ")}.`);
}
/** Serving someone at a table serves their whole table; at the counter, just them. */
export function servePatron(g, p) {
    const seat = g.world.seats.find((s) => s.id === p.seatId);
    if (seat?.table)
        serveTable(g, `${seat.table.x},${seat.table.y}`);
    else
        deliverTo(g, p);
}
