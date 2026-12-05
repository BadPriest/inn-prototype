// Wiring: input, the main loop, and the order systems run in.
import { wearInStartingPieces } from "./used.js";
import { updateMending, updateTinker } from "./breakdowns.js";
import { holdInsight, updateInsight } from "./ui/innsight.js";
import { grid } from "./ui/cards.js";
import { updateUpkeep } from "./upkeep.js";
import { SELL_BACK_SHARE_WORDS } from "./shop.js";
import { SETUP_SOUNDS, SOUND_TUNING, TUNING } from "./data.js";
import { dealKey, dealOpen, openDeal, openPressAnyKey, openSpread, openTitleScreen, setCardSound, } from "./ui/deal.js";
import { buildRooms } from "./sound/engine.js";
import { updateTickets } from "./ui/tickets.js";
import { openBillOfFare, openDeskScreen } from "./ui/desk.js";
import { arrangeAnother, arrangeBuy, arrangeCancel, arrangeClick, arrangeHover, arrangeRemove, drawArrange, startPlacing, } from "./ui/arrange.js";
import { openCalendar } from "./ui/calendar.js";
import { newWeather } from "./weather.js";
import { Game } from "./game.js";
import { dist } from "./world.js";
import { simDelta, updateClock, load, beginDay, save, resetSave, savedTutorialStep } from "./day.js";
import { longDate, shortDate } from "./calendar.js";
import { updateCrafting } from "./crafting.js";
import { initTalk, updatePatrons } from "./patrons.js";
import { updateNeeds } from "./needs.js";
import { updateWeather } from "./weather.js";
import { updateTracks } from "./tracks.js";
import { updateCarter } from "./roads.js";
import { updateWorld } from "./worldtags.js";
import { stuffyRoom, updateRoom } from "./warmth.js";
import { initLight, updateLamps } from "./ui/light.js";
import { updateFrontDoor } from "./door.js";
import { cancelPour, updatePour } from "./serving.js";
import { watchObjectives } from "./objectives.js";
import { initWalkthrough, startWalkthrough, updateWalkthrough, STEPS } from "./walkthrough.js";
import { openNewspaper } from "./ui/newspaper.js";
import { initLevelUp } from "./ui/levelup.js";
import { updateMenuGuide } from "./ui/quest.js";
import { watchSkills } from "./skills.js";
import { emptyHere, offerUnasked, putDownHere, cleanable, cleanStep, findTargets, spotOf, targetName, forcedTurnIn, interact, openGarnishMenu, openJournal, promptFor, targetId, } from "./interact.js";
import { draw, computeView } from "./ui/render.js";
import { computeIsoView, drawIso, isoPick } from "./ui/render-iso.js";
import { P, screenDir } from "./ui/proj.js";
import { initPad, padActive, padGlyphs, padText, pollPad } from "./gamepad.js";
import { updateHud, initDebug, toggleDebug } from "./ui/hud.js";
import { askChoice, back, initMenus, menuKey, menuOpen } from "./ui/menu.js";
import { drawVeil, prepareVeil } from "./ui/veil.js";
import { enterTheInn, initSound, soundsReady, isMuted, soundscape, toggleMute, unlockAudio } from "./sound.js";
import { setBusVolume } from "./sound/engine.js";
import { updateWinding } from "./sound/gramophone.js";
import { BUILD } from "./version.js";
import { openMenu, closeAll, replaceMenu } from "./ui/menu.js";
const g = new Game();
load(g);
beginDay(g);
window.game = g;
void document.fonts?.load('700 16px "Playfair Display"'); // the ticket numerals, on the canvas too // handy from the browser console
window.__innView = () => view; // for tests: where tiles are on screen
window.__innBill = () => {
    openBillOfFare(g);
}; // for tests: the bill of fare without walking to the desk
window.__innDesk = () => {
    openDeskScreen(g, () => {
        openJournal(g);
    });
}; // for tests: the desk
const canvas = document.getElementById("view");
const ctx = canvas.getContext("2d");
let view = { ts: 24, ox: 0, oy: 0 };
/** Where the pointer last was over the map (client pixels), and how far the camera's panned off the keeper while placing (canvas pixels). */
let pointerAt = null;
const pan = { x: 0, y: 0 };
const PAN = { margin: 56, speed: 900 }; // client pixels from the map's edge that pan it; canvas pixels a second
/** Placing hardware: the pointer near the map's edge pans the view that way. Back on the keeper when placing ends. */
function edgePan(realDt) {
    if (!g.arranging || menuOpen()) {
        if (!g.arranging) {
            pan.x = 0;
            pan.y = 0;
        }
        return;
    }
    if (!pointerAt)
        return;
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const depth = (into) => 0.35 + 0.65 * Math.max(0, Math.min(1, 1 - into / PAN.margin));
    const push = (at, lo, hi) => at < lo + PAN.margin ? -depth(at - lo) : at > hi - PAN.margin ? depth(hi - at) : 0;
    const dx = push(pointerAt.clientX, r.left, r.right), dy = push(pointerAt.clientY, r.top, r.bottom);
    if (!dx && !dy)
        return;
    const limit = Math.max(canvas.width, canvas.height) * 2;
    pan.x = Math.max(-limit, Math.min(limit, pan.x + dx * PAN.speed * dpr * realDt));
    pan.y = Math.max(-limit, Math.min(limit, pan.y + dy * PAN.speed * dpr * realDt));
    arrangeHover(g, toTile(pointerAt));
}
let target = null;
let clickDest = null;
initMenus(document.getElementById("menu"), (modal) => {
    g.modal = modal;
    document.getElementById("menu").classList.toggle("stops", modal);
}, () => {
    g.bus.emit({ type: "Confirmed" });
});
initDebug(g);
initSound(g);
initTalk(g);
initWalkthrough(g);
initLevelUp(g);
/** The walkthrough's last step done: its closing words wait for the quest card to finish and the menus to close. */
let walkthroughDoneAt = null;
g.bus.on((e) => {
    if (e.type === "WalkthroughDone")
        walkthroughDoneAt = performance.now();
});
function sayWalkthroughDone() {
    if (walkthroughDoneAt === null || performance.now() - walkthroughDoneAt < 1600 || menuOpen())
        return;
    walkthroughDoneAt = null;
    openBasics(true);
}
initLight(g);
// For checking from the browser console (and screenshots): the game state.
window.innGame = g;
const wm = document.getElementById("watermark");
if (wm)
    wm.textContent = `Travelling Inn · lofi prototype · ${BUILD}`;
window.addEventListener("pointerdown", unlockAudio);
/** Canvas pixels to keep clear at the top of the map, so the status card never covers it. */
function statusClearance() {
    const st = document.getElementById("status");
    if (!st || st.offsetParent === null)
        return 0; // hidden (short screens)
    const gap = st.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 6;
    return Math.max(0, gap) * (window.devicePixelRatio || 1);
}
function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
}
window.addEventListener("resize", resize);
resize();
// ---------------------------------------------------------------------------
// Input
const keys = new Set();
window.addEventListener("keydown", (e) => {
    if (e.target?.tagName === "INPUT" || e.target?.tagName === "SELECT")
        return;
    unlockAudio();
    if (e.key === " " || e.key.startsWith("Arrow") || e.key === "Backspace")
        e.preventDefault();
    // The debug view opens over anything, the pause screen included.
    if ((e.key === "`" || e.key === "F2") && !e.repeat) {
        toggleDebug();
        e.preventDefault();
        return;
    }
    if (dealOpen()) {
        dealKey(e);
        return;
    }
    if (menuOpen()) {
        if (g.paused && (e.key === "p" || e.key === "P" || e.key === "Escape") && !e.repeat) {
            resume();
            return;
        }
        if (!e.repeat || e.key.startsWith("Arrow"))
            menuKey(e);
        return;
    }
    if (g.modal)
        return; // fading to sleep
    if (g.arranging) {
        // Arranging the kitchen: the mouse does it all; Esc puts back or finishes, Delete gets rid of one,
        // B buys something else, A another of what you just placed.
        if (e.key === "Escape")
            arrangeCancel(g);
        else if (e.key === "Delete" || e.key === "Backspace")
            arrangeRemove(g);
        else if (e.key.toLowerCase() === "b" && !e.repeat)
            arrangeBuy(g);
        else if (e.key.toLowerCase() === "a" && !e.repeat)
            arrangeAnother(g);
        keys.clear();
        return;
    }
    const k = e.key.toLowerCase();
    if (k === "alt") {
        e.preventDefault();
        holdInsight("key", e.shiftKey ? "debug" : "on");
        return;
    }
    keys.add(k);
    if (e.repeat)
        return;
    switch (k) {
        case " ":
            g.holdingSpace = true;
            if (!g.paused)
                press(target);
            break;
        case "tab":
            e.preventDefault();
            cyclePick(e.shiftKey ? -1 : 1);
            break;
        case "e":
            if (target?.type === "furniture" && target.f.kind === "garnish")
                openGarnishMenu(g, target.f.name);
            break;
        case "f":
            g.hurrying = true;
            break;
        case "q":
        case "r": // one key puts things down: back where they came from, or a tray on the nearest spot
            putDownHere(g, target);
            break;
        case "c":
            offerUnasked(g, target);
            break;
        case "x":
            emptyHere(g, target);
            break;
        case "o":
            g.showObjectives = !g.showObjectives;
            break;
        case "g":
            startPlacing(g);
            break;
        case "h":
        case "?":
            openKeys();
            break;
        case "j":
            openJournal(g);
            break;
        case "k":
            openCalendar(g);
            break;
        case "m":
            g.say(toggleMute() ? "Sound off." : "Sound on.");
            break;
        case "v":
            toggleIso();
            g.say(settings.iso ? "Isometric view." : "Top-down view.");
            break;
        case "[":
            setZoom(zoom() / ZOOM_STEP);
            break;
        case "]":
            setZoom(zoom() * ZOOM_STEP);
            break;
        case ",":
            turnCamera(-1);
            break;
        case ".":
            turnCamera(1);
            break;
        case "p":
        case "escape":
            openPause();
            break;
        case "-":
        case "_":
            g.speedIndex = Math.max(0, g.speedIndex - 1);
            break;
        case "=":
        case "+":
            g.speedIndex = Math.min(TUNING.speeds.length - 1, g.speedIndex + 1);
            break;
        case "`":
        case "f2":
            toggleDebug();
            e.preventDefault();
            break;
    }
});
window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    keys.delete(k);
    if (k === " ") {
        g.holdingSpace = false;
        release();
    }
    if (k === "f")
        g.hurrying = false;
    if (k === "alt") {
        e.preventDefault();
        holdInsight("key", null);
    }
});
window.addEventListener("blur", () => {
    keys.clear();
    g.holdingSpace = false;
    g.hurrying = false;
    holdInsight("key", null);
});
// Out of sight pauses: another tab, a minimised window, or (Chrome/Edge) a window covering it.
// Focus alone doesn't: the address bar or devtools take it too, and the game is still on screen.
document.addEventListener("visibilitychange", () => {
    if (document.hidden)
        pauseIfAway();
});
/** Pause for someone who's gone. Modal screens already hold the clock. */
function pauseIfAway() {
    if (g.paused || g.modal)
        return;
    if (menuOpen())
        closeAll(); // a card screen: the clock runs under those, so set it aside
    openPause();
}
function toTile(e) {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const sx = (e.clientX - r.left) * dpr, sy = (e.clientY - r.top) * dpr;
    if (view.iso)
        return isoPick(g, view, sx, sy); // allows for height: the side of the counter is the counter
    return { x: (sx - view.ox) / view.ts, y: (sy - view.oy) / view.ts };
}
let lastWalk = 0;
function walkToPoint(p) {
    const now = performance.now();
    g.keeper.running = now - lastWalk < 320; // double tap / double right-click runs
    lastWalk = now;
    walkTo({ x: Math.floor(p.x), y: Math.floor(p.y) }, null);
}
canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
}); // right-click stops (see pointerdown)
// Double-click (or double tap) on something: run there instead of walking.
let lastClickAt = 0;
let lastClickTile = "";
/** Left-click or tap on something: interact if close, otherwise walk over and then interact. */
function clickAt(p, slop = 0) {
    const now = performance.now();
    const tileKey = `${Math.floor(p.x)},${Math.floor(p.y)}`;
    const dbl = now - lastClickAt < 350 && tileKey === lastClickTile;
    lastClickAt = now;
    lastClickTile = tileKey;
    const go = (tile, id) => {
        walkTo(tile, id);
        g.keeper.running = dbl;
    };
    // A second click right after the first shouldn't use the thing twice (two ales from one double-click).
    const use = (t) => {
        if (!dbl)
            press(t);
    };
    const patron = g.patrons.find((q) => dist(q.pos, p) < 0.55 && q.state !== "leaving" && q.state !== "entering");
    if (patron) {
        const t = { type: "patron", p: patron };
        if (dist(g.keeper.pos, patron.pos) <= 2.3) {
            use(t);
            return true;
        }
        const spot = nearestReachable(patron.pos, 2.0);
        if (spot)
            go(spot, `patron:${patron.id}`);
        return true;
    }
    const tx = Math.floor(p.x), ty = Math.floor(p.y);
    const sd = g.setDown.find((s) => s.x === tx && s.y === ty);
    if (sd) {
        if (dist(g.keeper.pos, { x: tx + 0.5, y: ty + 0.5 }) <= 1.5) {
            use({ type: "tray", t: sd });
            return true;
        }
        const spot = nearestReachable({ x: tx + 0.5, y: ty + 0.5 }, 1.4);
        if (spot)
            go(spot, `tray:${sd.id}`);
        return true;
    }
    const cr = g.crates.find((c) => c.x === tx && c.y === ty);
    if (cr) {
        if (dist(g.keeper.pos, { x: tx + 0.5, y: ty + 0.5 }) <= 1.4) {
            use({ type: "crate", c: cr });
            return true;
        }
        const spot = nearestReachable({ x: tx + 0.5, y: ty + 0.5 }, 1.3);
        if (spot)
            go(spot, `crate:${cr.id}`);
        return true;
    }
    const sp = g.spills.find((s) => s.x === tx && s.y === ty);
    if (sp) {
        if (dist(g.keeper.pos, { x: tx + 0.5, y: ty + 0.5 }) > 1.1)
            walkTo({ x: tx, y: ty }, null);
        return true;
    }
    if (g.world.windows.some((w) => w.x === tx && w.y === ty)) {
        if (dist(g.keeper.pos, { x: tx + 0.5, y: ty + 0.5 }) <= TUNING.windowReach) {
            faceTowards({ x: tx + 0.5, y: ty + 0.5 });
            use({ type: "window", x: tx, y: ty });
            return true;
        }
        const spot = nearestReachable({ x: tx + 0.5, y: ty + 0.5 }, TUNING.windowReach - 0.05);
        if (spot)
            go(spot, `window:${tx},${ty}`);
        return true;
    }
    // On a touch screen a finger is less exact than a mouse: a tap just off a table's edge counts as on it.
    const off = (t) => Math.hypot(Math.max(t.x - p.x, 0, p.x - (t.x + 1)), Math.max(t.y - p.y, 0, p.y - (t.y + 1)));
    const f = g.world.furniture.find((ff) => ff.tiles.some((t) => t.x === tx && t.y === ty)) ??
        (slop > 0
            ? g.world.furniture
                .filter((ff) => ff.kind === "table" && ff.tiles.some((t) => off(t) <= slop))
                .sort((a, b) => Math.min(...a.tiles.map(off)) - Math.min(...b.tiles.map(off)))[0]
            : undefined);
    if (f) {
        const near = f.tiles.some((t) => dist(g.keeper.pos, { x: t.x + 0.5, y: t.y + 0.5 }) <= 1.45);
        if (near) {
            faceTowards({ x: tx + 0.5, y: ty + 0.5 });
            use({ type: "furniture", f });
            return true;
        }
        const spots = g.world.approachTiles(f).sort((a, b) => dist(a, g.keeper.pos) - dist(b, g.keeper.pos));
        for (const s of spots) {
            if (keeperPath(s)) {
                go(s, f.id);
                return true;
            }
        }
        return true;
    }
    return false;
}
function faceTowards(p) {
    const k = g.keeper;
    const d = dist(p, k.pos) || 1;
    k.facing = { x: (p.x - k.pos.x) / d, y: (p.y - k.pos.y) / d };
}
// One handler for mouse, touch and pen.
let touchHolding = false;
let mouseHeld = false; // the left button is down: holding it on a mess cleans it
let mouseAt = { x: 0, y: 0 };
/** The mess under the mouse, if it's in reach: a spill (or one you stand on) or a dirty table. */
function messAt(p) {
    const tx = Math.floor(p.x), ty = Math.floor(p.y);
    const sp = g.spills.find((s) => s.x === tx && s.y === ty);
    if (sp) {
        const t = { type: "spill", s: sp };
        return inReach(t) ? t : null;
    }
    const f = g.world.furniture.find((ff) => ff.kind === "table" && ff.tiles.some((t) => t.x === tx && t.y === ty));
    if (f) {
        const t = { type: "furniture", f };
        return inReach(t) && cleanable(g, t) ? t : null;
    }
    return null;
}
canvas.addEventListener("pointerdown", (e) => {
    unlockAudio();
    if (menuOpen() || g.paused)
        return;
    if (g.arranging) {
        e.preventDefault();
        if (e.button === 2)
            arrangeCancel(g);
        else
            arrangeClick(g, toTile(e));
        return;
    }
    if (e.pointerType === "mouse") {
        // One button, like touch: click the floor to walk, click a thing or person to use it,
        // double-click to run, hold on a mess to clean it. Right-click stops.
        if (e.button === 2) {
            stopKeeper();
            return;
        }
        if (e.button !== 0)
            return;
        const p = toTile(e);
        mouseHeld = true;
        mouseAt = p;
        holdSince = performance.now();
        if (!clickAt(p))
            walkToPoint(p);
        return;
    }
    // Touch: tap a thing to use it, tap the floor to walk, double tap to run.
    e.preventDefault();
    if (fingers.size > 1)
        return; // a pinch, not a tap
    holdSince = performance.now();
    document.getElementById("touchhint")?.remove(); // the hint goes once you've got the idea
    const p = toTile(e);
    const near = dist(g.keeper.pos, p) <= 1.6;
    if (near)
        faceTowards(p);
    const handled = clickAt(p, TOUCH_SLOP);
    if (!handled)
        walkToPoint(p);
    // Holding a finger on something close by works like holding Space (hurry cooking, clean).
    if (near) {
        touchHolding = true;
        g.holdingSpace = true;
    }
});
const endTouch = () => {
    mouseHeld = false;
    release();
    if (touchHolding) {
        touchHolding = false;
        g.holdingSpace = false;
    }
};
canvas.addEventListener("pointermove", (e) => {
    pointerAt = { clientX: e.clientX, clientY: e.clientY };
    if (g.arranging)
        arrangeHover(g, toTile(e));
    if (mouseHeld)
        mouseAt = toTile(e);
});
canvas.addEventListener("pointerleave", () => {
    pointerAt = null;
});
window.addEventListener("pointerup", () => {
    mouseHeld = false;
    release();
});
// The wheel zooms (a trackpad's small steps zoom a little; a mouse notch about 15%).
canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (menuOpen())
        return;
    const steps = e.deltaMode === 1 ? e.deltaY / 3 : e.deltaY / 100; // lines or pixels, in mouse notches
    setZoom(zoom() * Math.pow(ZOOM_STEP, -steps));
}, { passive: false });
// Two fingers pinch to zoom. The first finger's tap already went; the second calls it off.
const fingers = new Map();
let pinchFrom = 0;
const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
};
canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch")
        return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) {
        stopKeeper();
        touchHolding = false;
        g.holdingSpace = false;
        release();
        pinchFrom = spread();
    }
}, { capture: true });
canvas.addEventListener("pointermove", (e) => {
    if (!fingers.has(e.pointerId))
        return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2 && pinchFrom > 0) {
        const now = spread();
        setZoom(zoom() * (now / pinchFrom), false);
        pinchFrom = now;
    }
});
const liftFinger = (e) => {
    fingers.delete(e.pointerId);
    if (fingers.size < 2)
        pinchFrom = 0;
};
canvas.addEventListener("pointerup", liftFinger);
canvas.addEventListener("pointercancel", liftFinger);
canvas.addEventListener("pointerup", endTouch);
canvas.addEventListener("pointercancel", endTouch);
canvas.addEventListener("pointerleave", endTouch);
// On-screen buttons (shown on touch screens; they work with a mouse too).
function bindButton(id, fn) {
    const el = document.getElementById(id);
    if (el)
        el.addEventListener("click", (e) => {
            e.preventDefault();
            unlockAudio();
            fn();
        });
}
bindButton("tb-pause", () => {
    if (g.paused)
        resume();
    else if (!menuOpen())
        openPause();
});
bindButton("tb-slower", () => {
    g.speedIndex = Math.max(0, g.speedIndex - 1);
});
bindButton("tb-faster", () => {
    g.speedIndex = Math.min(TUNING.speeds.length - 1, g.speedIndex + 1);
});
bindButton("tb-objectives", () => {
    g.showObjectives = !g.showObjectives;
    document.body.classList.add("panel-open");
});
bindButton("tb-card", () => {
    if (!menuOpen())
        offerUnasked(g, target);
});
// The controller: it presses the same keys and clicks as you would (gamepad.ts).
const HAND = ["card"]; // the cards in hand, as their buttons' ids: just "offer unasked" for now
let handIndex = 0;
function showHandPick() {
    HAND.forEach((id, i) => document.getElementById(id)?.classList.toggle("picked", i === handIndex && padActive()));
}
initPad({
    menuOpen: () => menuOpen() || dealOpen(),
    arranging: () => !!g.arranging,
    paused: () => g.paused,
    setWalk: (v, run) => {
        padWalk = v;
        padRun = run;
    },
    zoomBy: (f) => {
        setZoom(zoom() * f, false);
    },
    insight: (mode) => {
        holdInsight("pad", mode);
    },
    cardStep: (by) => {
        handIndex = (handIndex + by + HAND.length) % HAND.length;
        showHandPick();
        const el = document.getElementById(HAND[handIndex]);
        el?.classList.remove("nudge");
        el?.offsetWidth;
        el?.classList.add("nudge");
    },
    playCard: () => {
        if (!menuOpen()) {
            showHandPick();
            offerUnasked(g, target);
        }
    },
    keeperOnScreen: () => {
        const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
        const q = P(view, g.keeper.pos.x, g.keeper.pos.y);
        return { x: r.left + q.x / dpr, y: r.top + q.y / dpr };
    },
    canvas,
});
bindButton("card", () => {
    if (!menuOpen())
        offerUnasked(g, target);
});
bindButton("tb-setdown", () => {
    if (!menuOpen())
        putDownHere(g, target);
});
bindButton("tb-empty", () => {
    if (!menuOpen())
        emptyHere(g, target);
});
bindButton("tb-journal", () => {
    if (!menuOpen())
        openJournal(g);
});
document.getElementById("status")?.addEventListener("click", () => {
    if (!menuOpen() && !g.modal)
        openCalendar(g);
});
bindButton("tb-sound", () => {
    g.say(toggleMute() ? "Sound off." : "Sound on.");
});
bindButton("tb-debug", () => {
    toggleDebug();
});
bindButton("tb-panel", () => document.body.classList.toggle("panel-open"));
// ---------------------------------------------------------------------------
// Tap or hold. Pressing on something that holding would clean (a dirty table, a spill) waits a moment:
// let go quickly and it's a tap (serve, snacks); keep holding and you clean it.
const HOLD_MS = 260;
let holdSince = 0; // when the current press (Space, mouse or finger) started
let pressed = null; // a tap waiting to be decided
function press(t) {
    holdSince = performance.now();
    if (!t)
        return;
    if (cleanable(g, t)) {
        pressed = { id: targetId(t), at: holdSince };
        return;
    }
    interact(g, t);
}
function release() {
    const p = pressed;
    pressed = null;
    if (!p || performance.now() - p.at >= HOLD_MS)
        return; // it was a hold: the cleaning already happened
    const t = resolveTarget(p.id);
    if (t && !menuOpen() && !g.paused)
        interact(g, t);
}
/** Held long enough to count as holding, not a tap. */
function holding() {
    return performance.now() - holdSince >= HOLD_MS;
}
// Several things in reach: the best is chosen, unless you've picked another with Tab.
let candidates = [];
let pickedId = null;
function cyclePick(dir) {
    if (candidates.length < 2)
        return;
    const i = Math.max(0, candidates.findIndex((c) => targetId(c) === targetId(target)));
    pickedId = targetId(candidates[(i + dir + candidates.length) % candidates.length]);
}
function chooseTarget() {
    candidates = findTargets(g);
    const picked = pickedId ? candidates.find((c) => targetId(c) === pickedId) : undefined;
    if (!picked)
        pickedId = null;
    return picked ?? candidates[0] ?? null;
}
const touchScreen = window.matchMedia("(pointer: coarse)").matches;
function choiceHint() {
    if (candidates.length < 2 || touchScreen)
        return "";
    const others = candidates
        .filter((c) => targetId(c) !== targetId(target))
        .slice(0, 3)
        .map(targetName);
    return ` · Tab: ${others.join(", ")}${candidates.length > 4 ? "…" : ""}`;
}
function nearestReachable(pos, range) {
    const cands = [];
    for (let y = Math.floor(pos.y - range); y <= Math.ceil(pos.y + range); y++) {
        for (let x = Math.floor(pos.x - range); x <= Math.ceil(pos.x + range); x++) {
            const t = g.world.tile(x, y);
            if (t?.keeperWalk &&
                dist({ x: x + 0.5, y: y + 0.5 }, pos) <= range &&
                dist({ x: x + 0.5, y: y + 0.5 }, pos) > 0.6)
                cands.push({ x, y });
        }
    }
    cands.sort((a, b) => dist(a, g.keeper.pos) - dist(b, g.keeper.pos));
    return cands.find((c) => keeperPath(c)) ?? null;
}
/** Tiles where guests are standing or sitting: the keeper walks round them when there's a way. */
function guestTiles() {
    const out = new Set();
    for (const p of g.patrons)
        out.add(`${Math.floor(p.pos.x)},${Math.floor(p.pos.y)}`);
    for (const s of g.world.seats)
        if (s.occupant !== null)
            out.add(`${s.tile.x},${s.tile.y}`);
    return out;
}
/** The keeper's way to a tile: round the guests if possible, straight through the gaps if not. */
function keeperPath(tile) {
    return g.world.path(g.keeper.pos, tile, "keeper", guestTiles()) ?? g.world.path(g.keeper.pos, tile, "keeper");
}
function walkTo(tile, interactWith) {
    const path = keeperPath(tile);
    if (!path)
        return;
    replans = 0;
    walkGoal = tile;
    g.keeper.path = path;
    g.keeper.pendingInteract = interactWith;
    clickDest = { x: tile.x + 0.5, y: tile.y + 0.5 };
}
// ---------------------------------------------------------------------------
// Keeper movement (real time: mood and speed settings never touch the player's hands)
const R = 0.3;
function walkable(x, y) {
    for (const [cx, cy] of [
        [x - R, y - R],
        [x + R, y - R],
        [x - R, y + R],
        [x + R, y + R],
    ]) {
        if (!g.world.tile(Math.floor(cx), Math.floor(cy))?.keeperWalk)
            return false;
    }
    return true;
}
/** Guests are solid: a step may not bring the keeper into one (stepping away is always fine). */
const BODY = 0.6; // keeper and guest centres stay at least this far apart
const TOUCH_SLOP = 0.4; // tiles: how far off a table's edge a tap still counts as on it
function bumpsGuest(from, to) {
    for (const p of g.patrons) {
        const d = dist(to, p.pos);
        if (d < BODY && d < dist(from, p.pos))
            return true;
    }
    return false;
}
function canStep(from, x, y) {
    return walkable(x, y) && !bumpsGuest(from, { x, y });
}
/** Is a target close enough to use from where the keeper stands? */
function inReach(t) {
    const k = g.keeper.pos;
    if (t.type === "patron")
        return dist(t.p.pos, k) <= 2.3;
    if (t.type === "tray")
        return dist({ x: t.t.x + 0.5, y: t.t.y + 0.5 }, k) <= 1.5;
    if (t.type === "crate")
        return dist({ x: t.c.x + 0.5, y: t.c.y + 0.5 }, k) <= 1.4;
    if (t.type === "spill")
        return dist({ x: t.s.x + 0.5, y: t.s.y + 0.5 }, k) <= 1.2;
    if (t.type === "window")
        return dist({ x: t.x + 0.5, y: t.y + 0.5 }, k) <= TUNING.windowReach;
    return t.f.tiles.some((tt) => dist({ x: tt.x + 0.5, y: tt.y + 0.5 }, k) <= 1.45);
}
function targetPos(t) {
    return t.type === "patron" ? t.p.pos : t.type === "furniture" ? t.f.center : spotOf(t);
}
/** Arrived (or close enough): face the thing and use it. */
function arriveAndUse() {
    const k = g.keeper;
    const id = k.pendingInteract;
    k.path = [];
    k.pendingInteract = null;
    k.running = false;
    clickDest = null;
    if (!id)
        return;
    const t = resolveTarget(id);
    if (!t)
        return;
    const tp = targetPos(t);
    const d = dist(tp, k.pos) || 1;
    k.facing = { x: (tp.x - k.pos.x) / d, y: (tp.y - k.pos.y) / d };
    if (mouseHeld && cleanable(g, t))
        return; // still holding the mouse on a mess: that's cleaning
    interact(g, t);
}
/** Stop where you are: right-click, or a guest in the way for too long. */
function stopKeeper() {
    const k = g.keeper;
    k.path = [];
    k.pendingInteract = null;
    k.running = false;
    clickDest = null;
    cancelPour(g);
}
let blockedFor = 0;
let replans = 0; // fresh routes tried since someone got in the way
let walkGoal = null;
let padWalk = null; // the controller's left stick, in screen directions
let padRun = false;
function moveKeeper(dt) {
    const k = g.keeper;
    if (menuOpen() || g.paused || g.modal)
        return;
    let dx = 0, dy = 0;
    if (keys.has("w") || keys.has("arrowup"))
        dy -= 1;
    if (keys.has("s") || keys.has("arrowdown"))
        dy += 1;
    if (keys.has("a") || keys.has("arrowleft"))
        dx -= 1;
    if (keys.has("d") || keys.has("arrowright"))
        dx += 1;
    let pace = 1; // the stick can walk slowly; keys walk at full pace
    if (!dx && !dy && padWalk) {
        dx = padWalk.x;
        dy = padWalk.y;
        pace = Math.min(1, Math.hypot(dx, dy));
    }
    const run = keys.has("shift") || (padRun && !!padWalk);
    if ((dx || dy) && view.iso)
        ({ x: dx, y: dy } = screenDir(view, dx, dy)); // isometric: up on screen is up
    if (dx || dy) {
        k.path = [];
        k.pendingInteract = null;
        clickDest = null;
        const len = Math.hypot(dx, dy);
        const sp = (run ? TUNING.keeperRun : TUNING.keeperWalk) * dt * pace;
        const nx = k.pos.x + (dx / len) * sp, ny = k.pos.y + (dy / len) * sp;
        if (canStep(k.pos, nx, k.pos.y))
            k.pos.x = nx;
        if (canStep(k.pos, k.pos.x, ny))
            k.pos.y = ny;
        k.facing = { x: dx / len, y: dy / len };
        return;
    }
    if (k.path.length) {
        let step = (k.running ? TUNING.keeperRun : TUNING.keeperWalk) * dt;
        let moved = false;
        while (step > 0 && k.path.length) {
            const t = k.path[0];
            const ddx = t.x - k.pos.x, ddy = t.y - k.pos.y;
            const d = Math.hypot(ddx, ddy);
            if (d > 0.001)
                k.facing = { x: ddx / d, y: ddy / d };
            const next = d <= step ? { ...t } : { x: k.pos.x + (ddx / d) * step, y: k.pos.y + (ddy / d) * step };
            if (bumpsGuest(k.pos, next))
                break; // someone's in the way: wait for them
            moved = true;
            if (d <= step) {
                k.pos = next;
                k.path.shift();
                step -= d;
            }
            else {
                k.pos = next;
                step = 0;
            }
        }
        if (!k.path.length) {
            blockedFor = 0;
            arriveAndUse();
            return;
        }
        if (moved) {
            blockedFor = 0;
            return;
        }
        // Waiting on a guest. If what we're going to is already in reach, just use it from here.
        blockedFor += dt;
        const t = k.pendingInteract ? resolveTarget(k.pendingInteract) : null;
        if (t && inReach(t)) {
            blockedFor = 0;
            arriveAndUse();
            return;
        }
        // Someone stepped into the way: after a moment, find a way round them. Only give up if there's none.
        if (blockedFor > 0.3 && walkGoal) {
            blockedFor = 0;
            const round = g.world.path(k.pos, walkGoal, "keeper", guestTiles());
            if (round && replans++ < 8) {
                k.path = round;
                return;
            }
            if (replans > 8 || !round) {
                stopKeeper();
                g.say("Someone's in the way.");
            }
        }
    }
}
function resolveTarget(id) {
    if (id.startsWith("window:")) {
        const [x, y] = id.slice(7).split(",").map(Number);
        return g.world.windows.some((w) => w.x === x && w.y === y) ? { type: "window", x, y } : null;
    }
    if (id.startsWith("spill:")) {
        const sp = g.spills.find((x) => x.id === Number(id.slice(6)));
        return sp ? { type: "spill", s: sp } : null;
    }
    if (id.startsWith("crate:")) {
        const c = g.crates.find((x) => x.id === Number(id.slice(6)));
        return c ? { type: "crate", c } : null;
    }
    if (id.startsWith("tray:")) {
        const t = g.setDown.find((x) => x.id === Number(id.slice(5)));
        return t ? { type: "tray", t } : null;
    }
    if (id.startsWith("patron:")) {
        const p = g.patron(Number(id.slice(7)));
        return p ? { type: "patron", p } : null;
    }
    const [fid, partId] = id.split("#part:");
    const f = g.world.furniture.find((x) => x.id === fid);
    const part = partId ? f?.slots?.find((s) => s.id === partId) : undefined;
    return f ? { type: "furniture", f, part } : null;
}
// ---------------------------------------------------------------------------
// Main loop
// Watchdog: anything that leaves the trays without a known reason gets reported in the log.
let carried = new Map();
function watchTrays() {
    const now = new Map();
    for (const t of [...g.keeper.trays, ...g.setDown.map((s) => s.tray)])
        for (const i of t.items)
            now.set(i.id, i.name);
    for (const [id, name] of carried) {
        if (!now.has(id) && !g.accountedFor.has(id)) {
            g.say(`⚠ Bug: ${name} vanished from your trays. Please send Claude the lines just above this one.`);
            console.warn("Item vanished", id, name, JSON.parse(JSON.stringify(g.keeper.trays)));
        }
    }
    g.accountedFor.clear();
    carried = now;
}
// ---------------------------------------------------------------------------
// Settings (kept in this browser): sound volumes and UI size.
const SETTINGS_KEY = "travelling-inn-settings";
let settings = {};
try {
    settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
}
catch {
    /* defaults */
}
settings.iso ??= true;
if (settings.stoppedLook !== "dim")
    settings.stoppedLook = "glass";
let uiChoice = settings.ui ?? "auto";
/** The look behind a menu that stops the clock (veil.ts). */
const STOPPED_LOOKS = [
    { id: "glass", name: "stained glass" },
    { id: "dim", name: "dimmed" },
];
const applyStoppedLook = () => {
    document.getElementById("menu").dataset.look = settings.stoppedLook;
    if (settings.stoppedLook === "glass")
        prepareVeil(canvas);
};
applyStoppedLook();
document.body.classList.toggle("side-folded", !!settings.sideFolded);
requestAnimationFrame(resize);
document.getElementById("sidetab").addEventListener("click", (e) => {
    settings.sideFolded = !settings.sideFolded;
    document.body.classList.toggle("side-folded", settings.sideFolded);
    e.currentTarget.blur();
    saveSettings();
    resize();
});
function saveSettings() {
    settings.ui = uiChoice;
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
    catch {
        /* fine */
    }
}
function volume(k) {
    const v = settings[k];
    return v === false ? 0 : v === true || v === undefined ? 1 : v;
}
const pct = (v) => (v === 0 ? "off" : `${Math.round(v * 100)}%`);
function applySound() {
    setBusVolume("cue", volume("cues"));
    setBusVolume("ambience", volume("atmosphere"));
    setBusVolume("music", volume("music"));
}
applySound();
/** Straight down or isometric (V, or the pause screen's Display tab). Only the drawing changes. */
function toggleIso() {
    settings.iso = !settings.iso;
    saveSettings();
    showView(settings.iso ? "Isometric" : "Top-down");
}
// Zoom (wheel, pinch, [ and ]) and the isometric camera's corner (, and .), each kept per view.
const ZOOM_STEP = 1.15;
const ZOOM_MIN = 0.5, ZOOM_MAX = 3;
function zoom() {
    return (settings.iso ? settings.zoomIso : settings.zoomFlat) ?? 1;
}
/** `snap`: a step (wheel, keys) lands on "fits the inn" when it passes close; the stick's smooth zoom doesn't. */
function setZoom(z, snap = true) {
    z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
    if (snap && Math.abs(z - 1) < 0.03)
        z = 1;
    if (settings.iso)
        settings.zoomIso = z;
    else
        settings.zoomFlat = z;
    saveSettings();
    showView(`Zoom ${Math.round(z * 100)}%`);
}
const CORNERS = ["south-east", "north-east", "north-west", "south-west"];
function turnCamera(by) {
    if (!settings.iso) {
        showView("Turning works in the isometric view (V)");
        return;
    }
    settings.rot = ((((settings.rot ?? 0) + by) % 4) + 4) % 4;
    saveSettings();
    showView(`Looking from the ${CORNERS[settings.rot]}`);
}
/** A note over the map for a moment: the zoom level, or where the camera is. */
let viewNote = { text: "", until: 0 };
function showView(text) {
    viewNote = { text, until: performance.now() + 1400 };
}
function drawViewNote() {
    const left = viewNote.until - performance.now();
    if (left <= 0)
        return;
    const dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.globalAlpha = Math.min(1, left / 300);
    ctx.font = `600 ${Math.round(14 * dpr * uiScale())}px system-ui, sans-serif`;
    const w = ctx.measureText(viewNote.text).width + 28 * dpr;
    const x = canvas.width / 2 - w / 2, y = canvas.height - 64 * dpr * uiScale();
    ctx.fillStyle = "rgba(22,17,13,0.85)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, 30 * dpr * uiScale(), 8 * dpr);
    ctx.fill();
    ctx.fillStyle = "#f3e6d0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(viewNote.text, canvas.width / 2, y + 15 * dpr * uiScale());
    ctx.restore();
}
function autoUi() {
    // 1 on laptops and phones, larger on big high-resolution screens (a 4K screen at 100% gets about 2).
    return Math.max(1, Math.min(2.5, Math.round((window.innerWidth / 1700) * 4) / 4));
}
function uiScale() {
    return uiChoice === "auto" ? autoUi() : uiChoice;
}
function applyUi() {
    document.documentElement.style.setProperty("--ui", String(uiScale()));
    requestAnimationFrame(resize);
}
applyUi();
window.addEventListener("resize", () => {
    if (uiChoice === "auto")
        applyUi();
});
function resume() {
    closeAll();
    g.paused = false;
    g.bus.emit({ type: "Resumed" });
}
const PAUSE_TABS = [
    { id: "game", label: "▶ Game" },
    { id: "sound", label: "🔊 Sound" },
    { id: "display", label: "🔍 Display" },
];
let pauseTab = "game";
/** Which row of the pause screen the keys and controller are on: -1 is none (Enter resumes). */
let pauseFocus = -1;
/** The options row or button last pointed at, by its label: a redraw under a still pointer stays quiet. */
let pauseHovered = "";
const hoverTick = () => {
    g.bus.emit({ type: "MenuSound", sound: "hover" });
};
let settingTickAt = 0;
/** A setting changed: the castanet, spaced out while a slider is dragged. */
const settingTick = () => {
    const now = performance.now();
    if (now - settingTickAt < SOUND_TUNING.settingTickMs)
        return;
    settingTickAt = now;
    g.bus.emit({ type: "MenuSound", sound: "setting" });
};
function slider(key, icon, name, sub, value, min, max, step, shown) {
    return `<label class="set-row"><span class="set-name">${icon} ${name}<small>${sub}</small></span>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-set="${key}">
    <b class="set-val" data-val="${key}">${shown}</b></label>`;
}
/** `fromTitle`: the options from the title screen, before any play: nothing to pause, no starting over, Back to the title. */
function openPause(fromTitle = false) {
    pauseFocus = -1;
    if (!fromTitle) {
        g.paused = true;
        g.bus.emit({ type: "Paused" });
    }
    const build = () => {
        const redraw = () => {
            replaceMenu(build());
        };
        let panel = "";
        if (pauseTab === "game") {
            panel = `<div class="set-list">
        ${fromTitle ? "" : `<button class="set-btn" data-pick="objectives">📋 Today's list in the log <small>${g.showObjectives ? "shown now" : "hidden now"}</small></button>`}
        <button class="set-btn" data-pick="howto">❔ How to play</button>
        <button class="set-btn" data-pick="keys">⌨️ Keys and controls <small>keybind: H</small></button>
        ${fromTitle ? "" : `<button class="set-btn" data-pick="restart">🗑️ Start Over? <small>all your progress will be erased</small></button>`}
      </div>`;
        }
        else if (pauseTab === "sound") {
            panel = `<div class="set-list">
        <button class="set-btn" data-pick="mute">${isMuted() ? "🔇 Sound is off" : "🔊 Sound is on"} <small>${isMuted() ? "turn it on" : "mute everything (M)"}</small></button>
        ${slider("cues", "🔔", "Sound effects", "orders, outcomes, the bell, pouring", Math.round(volume("cues") * 100), 0, 100, 5, pct(volume("cues")))}
        ${slider("music", "🎵", "Music", "the gramophone and background music", Math.round(volume("music") * 100), 0, 100, 5, pct(volume("music")))}
        ${slider("atmosphere", "🌧", "Background", "crowd, rain, wind, fire, cooking, the street", Math.round(volume("atmosphere") * 100), 0, 100, 5, pct(volume("atmosphere")))}
      </div>`;
        }
        else {
            panel = `<div class="set-list">
        ${slider("ui", "🔍", "UI size", "panels, cards, pop-ups and tickets", Math.round(uiScale() * 100), 75, 250, 5, `${Math.round(uiScale() * 100)}%`)}
        <button class="set-btn" data-pick="iso">${settings.iso ? "◆ Isometric view" : "▦ Top-down view"} <small>switch to ${settings.iso ? "top-down" : "isometric"} (V)</small></button>
        ${slider("zoom", "🔎", "Zoom", `${settings.iso ? "isometric" : "top-down"} view · wheel, pinch, [ ]`, Math.round(zoom() * 100), ZOOM_MIN * 100, ZOOM_MAX * 100, 5, `${Math.round(zoom() * 100)}%`)}
        ${settings.iso ? `<button class="set-btn" data-pick="turn">🧭 Looking from the ${CORNERS[settings.rot ?? 0]} <small>turn the camera ( , and . )</small></button>` : ""}
        <button class="set-btn" data-pick="look">🪟 Behind menus: ${STOPPED_LOOKS.find((l) => l.id === settings.stoppedLook)?.name} <small>how the inn looks while a menu stops the clock</small></button>
        <button class="set-btn" data-pick="uiauto">${uiChoice === "auto" ? "☑" : "☐"} Automatic <small>size to fit the screen (${Math.round(autoUi() * 100)}% here)</small></button>
      </div>`;
        }
        return {
            title: fromTitle ? "Options" : "Paused",
            subtitle: fromTitle ? "Sound, display, and how to play" : "The clock is stopped. Change a setting, or resume",
            modal: true,
            tabs: {
                list: PAUSE_TABS.map((t) => ({ id: t.id, label: t.label })),
                current: pauseTab,
                pick: (id) => {
                    pauseTab = id;
                    pauseFocus = -1;
                    redraw();
                },
            },
            cards: panel,
            onPick: (v) => {
                const [k] = v.split(":");
                settingTick();
                if (k === "objectives") {
                    g.showObjectives = !g.showObjectives;
                    redraw();
                }
                else if (k === "keys")
                    openKeys(true);
                else if (k === "restart")
                    askChoice({
                        title: "Start over?",
                        body: `<p>The inn, the purse, the journal and every regular you've met are forgotten, and a new game begins.</p><p class="muted">This can't be undone.</p>`,
                        confirm: "Start over",
                        cancel: "Keep playing",
                        danger: true,
                        onConfirm: resetAndReload,
                        onCancel: () => {
                            back();
                        },
                    });
                else if (k === "howto")
                    openMenu({
                        title: "How to play",
                        body: welcomeBody(),
                        items: [
                            {
                                label: "Back",
                                button: "secondary",
                                cancel: true,
                                action: () => {
                                    back();
                                },
                            },
                        ],
                    });
                else if (k === "mute") {
                    toggleMute();
                    redraw();
                }
                else if (k === "iso") {
                    toggleIso();
                    redraw();
                }
                else if (k === "turn") {
                    turnCamera(1);
                    redraw();
                }
                else if (k === "look") {
                    const i = STOPPED_LOOKS.findIndex((l) => l.id === settings.stoppedLook);
                    settings.stoppedLook = STOPPED_LOOKS[(i + 1) % STOPPED_LOOKS.length].id;
                    saveSettings();
                    applyStoppedLook();
                    redraw();
                }
                else if (k === "uiauto") {
                    uiChoice = uiChoice === "auto" ? uiScale() : "auto";
                    saveSettings();
                    applyUi();
                    redraw();
                }
            },
            onKey: (e) => {
                const root = document.getElementById("menu");
                const rows = [...root.querySelectorAll(".set-list > *")];
                const row = rows[pauseFocus];
                const slider = row?.querySelector("input[type=range]");
                const show = () => {
                    rows.forEach((r, i) => r.classList.toggle("focus", i === pauseFocus));
                };
                switch (e.key) {
                    case "ArrowDown":
                    case "s":
                    case "S": {
                        const to = Math.min(rows.length - 1, pauseFocus + 1);
                        if (to !== pauseFocus)
                            hoverTick();
                        pauseFocus = to;
                        show();
                        return true;
                    }
                    case "ArrowUp":
                    case "w":
                    case "W": {
                        const to = Math.max(-1, pauseFocus - 1);
                        if (to !== pauseFocus && to >= 0)
                            hoverTick();
                        pauseFocus = to;
                        show();
                        return true;
                    }
                    case "ArrowLeft":
                    case "ArrowRight":
                    case "a":
                    case "A":
                    case "d":
                    case "D": {
                        if (!slider)
                            return true;
                        const dir = e.key === "ArrowLeft" || e.key.toLowerCase() === "a" ? -1 : 1;
                        const v = Math.max(Number(slider.min), Math.min(Number(slider.max), Number(slider.value) + dir * Number(slider.step || 1)));
                        slider.value = String(v);
                        slider.dispatchEvent(new Event("input"));
                        slider.dispatchEvent(new Event("change"));
                        return true;
                    }
                    case " ":
                    case "Enter":
                        if (!row || slider)
                            return e.key === " "; // nothing picked: Enter (□) resumes
                        row.click();
                        return true;
                }
                return false;
            },
            onMount: (root) => {
                root
                    .querySelectorAll(".set-list > *")
                    .forEach((r, i) => r.classList.toggle("focus", i === pauseFocus));
                root.querySelectorAll(".set-list > *, .menu-btn").forEach((el) => {
                    const id = el.dataset.pick ?? el.querySelector("[data-set]")?.dataset.set ?? el.textContent ?? "";
                    el.addEventListener("pointerenter", () => {
                        if (id !== pauseHovered)
                            hoverTick();
                        pauseHovered = id;
                    });
                    el.addEventListener("pointerleave", () => {
                        pauseHovered = "";
                    });
                });
                root.querySelectorAll("input[data-set]").forEach((el) => {
                    const key = el.dataset.set;
                    const label = root.querySelector(`[data-val="${key}"]`);
                    el.oninput = () => {
                        const v = Number(el.value) / 100;
                        settingTick();
                        if (key === "ui") {
                            if (label)
                                label.textContent = `${Math.round(v * 100)}%`;
                            return;
                        } // applied on release: resizing mid-drag jumps the slider
                        if (key === "zoom") {
                            setZoom(v);
                            if (label)
                                label.textContent = `${Math.round(zoom() * 100)}%`;
                            return;
                        }
                        settings[key] = v;
                        if (label)
                            label.textContent = pct(v);
                        applySound();
                    };
                    el.onchange = () => {
                        if (key === "ui") {
                            uiChoice = Number(el.value) / 100;
                            applyUi();
                        }
                        saveSettings();
                        el.blur(); // so P and Esc reach the game again
                        if (key === "ui")
                            redraw();
                    };
                });
            },
            confirm: fromTitle
                ? {
                    label: "Back",
                    run: () => {
                        closeAll();
                        openTitle();
                    },
                }
                : {
                    label: "Resume",
                    run: () => {
                        resume();
                    },
                },
            cancel: false,
        };
    };
    openMenu(build());
}
// Every key and control in one place (H, or the pause screen). The side panel keeps just a line.
const KEYS = [
    {
        group: "Getting about",
        rows: [
            ["Click / tap the floor", "walk there (double: run)"],
            ["Right-click", "stop"],
            ["WASD or arrows", "walk"],
            ["Shift", "run"],
            ["Hold Alt", "Innsight: read the room (Shift+Alt: with what only a debugger sees)"],
        ],
    },
    {
        group: "Using things",
        rows: [
            ["Click / tap a thing or person", "go and use it"],
            ["Space", "use what's in reach: serve, pick up, pour, cook"],
            ["Tab", "pick between things in reach · in menus: switch tabs (PageUp/PageDown: the tabs inside)"],
            ["Hold Space / hold the mouse", "hurry cooking · clean a mess"],
            ["Hold F", "hurry what's cooking (Tab picks one part of a stove: the hob, the kettle)"],
        ],
    },
    {
        group: "Serving",
        rows: [
            ["E", "garnish a drink (at the counter)"],
            ["C", "offer something unasked"],
            ["R (or Q)", "put down: a dish back where you picked it up, or else a tray on the nearest spot"],
            ["X", "empty a pot, urn or kettle"],
        ],
    },
    {
        group: "Arranging the inn",
        rows: [
            ["G", "start placing hardware (from anywhere)"],
            ["Click", "pick up a piece, then click where it goes"],
            ["Wheel · pointer at the edge", "zoom · pan the view"],
            ["B", "buy something else"],
            ["A", "another of what you just placed"],
            ["Delete", `sell the piece in hand (${SELL_BACK_SHARE_WORDS} its price)`],
            ["Esc", "put it back · finish"],
        ],
    },
    {
        group: "Looking",
        rows: [
            ["Wheel / pinch / [ ]", "zoom"],
            ["V", "top-down or isometric"],
            [", .", "turn the isometric camera"],
        ],
    },
    {
        group: "Controller (PS5 or similar)",
        rows: [
            ["Left stick", "walk (all the way: run)"],
            ["Hold L2", "Innsight: read the room (R2: with what only a debugger sees)"],
            ["✕", "use, like Space (hold: hurry, clean)"],
            ["L1 / R1", "pick between things in reach · menu tabs"],
            ["D-pad ← →, ↑", "choose a card, play it"],
            ["D-pad ↓ / hold ↓", "put down (a dish back, or a tray) / empty a pot"],
            ["Right stick", "zoom ↑↓ · turn the camera ←→"],
            [
                "In menus",
                "D-pad over the cards · ✕ pick · □ confirm (Cook, Send order…) · △ the other button · ○ cancel, back or close · L3 take one off",
            ],
            ["L1 / R1 · L2 / R2", "in menus: tabs · the tabs inside them (the meals)"],
            ["R3 · Options · touchpad or Create", "isometric · pause · this list"],
            ["L3", "start placing hardware"],
            [
                "Arranging",
                "left stick moves the cursor (to the edge: pans) · right stick zooms · ✕ click · □ buy · △ what's waiting · L2 sell it",
            ],
        ],
    },
    {
        group: "The day",
        rows: [
            ["J", "journal"],
            ["K", "calendar"],
            ["O", "today's list in the log"],
            ["− / =", "slower / faster"],
            ["M", "sound on or off"],
            ["P / Esc", "pause and settings"],
            ["H", "this list"],
            ["` / F2", "debug"],
        ],
    },
];
function openKeys(fromPause = false) {
    const html = `<div class="keys">${KEYS.map((k) => `<div class="keys-group"><h4>${padText(k.group)}</h4>${k.rows.map(([key, what]) => `<div class="keys-row"><b>${padText(key)}</b><span>${padText(what)}</span></div>`).join("")}</div>`).join("")}</div>`;
    openMenu({
        title: "⌨️ Keys and controls",
        subtitle: "Every key and button, in one place",
        holdsClock: true,
        cards: html,
        cancel: {
            label: fromPause ? "Back" : "Close",
            run: () => {
                if (fromPause)
                    back();
                else
                    closeAll();
            },
        },
    });
}
// A welcome before anything moves. The clock starts when the player presses Start.
const touch = window.matchMedia("(pointer: coarse)").matches;
function basicsCards() {
    return [
        {
            pick: "order",
            icon: "🧾",
            name: "Guests Order",
            fact: "Food at tables, drinks at the counter",
            body: `<div class="desc">Cook it in the kitchen, pour it at the taps, carry it over on your two trays.</div>`,
        },
        {
            pick: "tastes",
            icon: "🎭",
            name: "Hidden Tastes",
            fact: "What goes in decides how it lands",
            body: `<div class="desc">Watch how people react. Your journal remembers; hold ${padActive() ? "L2" : "Alt"} to read the room.</div>`,
        },
        {
            pick: "coin",
            icon: "🪙",
            name: "Coin",
            fact: "They pay for what they order",
            body: `<div class="desc">A delighted guest tips. Spend it at the desk on supplies and equipment.</div>`,
        },
        {
            pick: "rush",
            icon: "🌿",
            name: "No Rush",
            fact: "Nothing burns, nothing is ruined",
            body: `<div class="desc">The Today list on the left shows where to start.</div>`,
        },
    ];
}
function dayOutline() {
    const day = [
        ["🌅", "6:00", "wake up"],
        ["📜", "", "choose the menu"],
        ["🍲", "", "start the pots"],
        ["🚪", "", "open the door"],
        ["🍺", "", "serve"],
        ["🔔", "", "last call"],
        ["🌙", "2:00", "turn in"],
    ]
        .map(([icon, time, what]) => `<li><span class="wd-ic">${icon}</span><b>${time}</b><span>${what}</span></li>`)
        .join("");
    return `<ol class="wl-day">${day}</ol>`;
}
function keysLine() {
    const keys = touch
        ? [
            ["Tap", "walk · use"],
            ["Double tap", "run"],
            ["Hold", "hurry · clean"],
        ]
        : padActive()
            ? [
                ["Left stick", "walk"],
                ["✕", "use"],
                ["□", "hurry"],
                ["L1 R1", "pick"],
                ["L2", "read the room"],
                ["Options", "pause"],
            ]
            : [
                ["WASD", "walk"],
                ["Space", "use"],
                ["F", "hurry"],
                ["Tab", "pick"],
                ["Alt", "read the room"],
                ["P", "pause"],
                ["H", "all keys"],
            ];
    return `<div class="wl-keys">${keys.map(([k, what]) => `<span><kbd>${padGlyphs(k)}</kbd>${what}</span>`).join("")}</div>`;
}
/** How to play, from the pause menu: a day in outline, the basics, the keys. */
function welcomeBody() {
    return `<div class="welcome">
    <p class="wl-date">${longDate(g.date)}. You're the keeper.</p>
    ${dayOutline()}
    ${grid(basicsCards(), { cols: 4 })}
    ${keysLine()}
  </div>`;
}
// Starting up: the title screen (continue, a new game, options). A new game says what the game is about, then
// deals the setup as cards; the basics come once the game's under way: straight after the setup, or when the
// tutorial's done.
/** Set just before a save is reset and the page reloads: the page then opens on setting up the new inn, not the note before it. */
const RESET_FLAG = "inn-reset";
function resetAndReload() {
    resetSave();
    try {
        sessionStorage.setItem(RESET_FLAG, "1");
    }
    catch {
        /* storage off */
    }
    location.reload();
}
/** Play has begun: the outside (weather, street) is heard from here on, not over the title and the setup. */
let inTavern = false;
function enterTavern() {
    inTavern = true;
    document.body.classList.remove("starting");
}
setCardSound((sound) => {
    g.bus.emit({ type: "MenuSound", sound });
});
/** The basics, as cards to keep: once the setup's done (here you go), or when the tutorial ends (well done). */
function openBasics(afterTutorial) {
    g.modal = true;
    openSpread({
        kicker: afterTutorial ? "The tutorial's done" : `${longDate(g.date)} · ${g.loc.name}`,
        title: afterTutorial ? "Well done, keeper!" : "Here you go: the inn is yours",
        subtitle: afterTutorial
            ? "You've served your first guest, and the rest is yours to find out. Here's the short version, to keep; it's under How to play in the pause menu too."
            : "Here's how a day goes, in short. It's under How to play in the pause menu whenever you want it.",
        above: dayOutline(),
        cards: [
            ...basicsCards(),
            {
                pick: "go",
                icon: afterTutorial ? "🍀" : "🔑",
                name: afterTutorial ? "Carry on" : "Start the day",
                fact: afterTutorial ? "Back to your inn" : "The doors are yours to open",
                body: `<div class="desc">${afterTutorial ? "Try new dishes, mind the weather, and keep striving for a Delight." : "Set the bill of fare at the desk, start a pot, and open the front door."}</div>`,
            },
        ],
        focus: 4,
        playable: ["go"],
        hint: afterTutorial ? "Play Carry on when you're ready" : "Play Start the day when you're ready",
        below: keysLine(),
        onPlay: () => {
            g.modal = false;
        },
    });
}
/** What the game is about, before choosing the inn's details. */
function openAbout(dealAfterMs = 0) {
    g.modal = true;
    openSpread({
        dealAfterMs,
        kicker: "A new game",
        title: "The Travelling Inn (prototype)",
        subtitle: "A cosy game about keeping an inn, soup to nuts: cook, pour and serve—getting to know whoever comes through your doors.",
        above: `<ul class="ab-pillars">${[
            ["🍲", "Cook and serve", "Stew on the hob, tea in the kettle, ale at the tap. Carry it out on your two trays."],
            [
                "🎭",
                "Learn your guests",
                "Everyone has their own tastes, and nobody tells you outright. Watch, remember, delight them.",
            ],
            [
                "⛅",
                "Weather the year",
                "Rain, snow and summer heat change who comes in, what they want, and how warm to keep the room.",
            ],
            ["🪙", "Grow the place", "Spend what you earn on supplies, better hardware, and a snugger old inn."],
        ]
            .map(([icon, name, line]) => `<li><span class="ab-ic">${icon}</span><b>${name}</b><span>${line}</span></li>`)
            .join("")}</ul>`,
        cards: [
            {
                pick: "deal",
                icon: "🗺️",
                name: "Set up your inn",
                fact: "Where, which, when",
                body: `<div class="desc">You'll be dealt a few cards: where your inn stands, its size, the season you open in, and a guided first day if you like.</div>`,
            },
        ],
        hint: "Play the card to set up your inn",
        onBack: openTitle,
        onPlay: () => {
            openDeal(settle, openTitle);
        },
    });
}
/** The setup's done: the place, the inn, the season; the tutorial, or the basics straight away. */
function settle(d) {
    g.modal = false;
    enterTavern();
    g.location = d.location;
    g.calendarStart = d.season;
    g.setInn(d.inn);
    wearInStartingPieces(g);
    buildRooms(g); // sound carries through this inn's rooms
    g.weather = newWeather(g.date.season, g.loc);
    g.log.length = 0;
    beginDay(g); // the morning again, at the chosen place and season
    save(g);
    g.modal = true;
    openNewspaper(g, {
        guided: d.guided,
        foldTo: "start the day",
        onDone: () => {
            g.modal = false;
            if (d.guided) {
                startWalkthrough(g);
                save(g);
            }
            else
                openBasics(false);
        },
    });
}
/** Back to the inn as it was saved, with the tutorial picked up if it was under way. */
function carryOn() {
    g.modal = false;
    enterTavern();
    enterTheInn();
    const step = savedTutorialStep;
    if (step === undefined)
        return;
    askChoice({
        title: "Carry on with the tutorial?",
        body: `<p>You were on step ${step + 1} of ${STEPS.length}. Pick it up where you left off, or carry on without it.</p>`,
        confirm: "Yes, carry on",
        cancel: "No, skip it",
        onConfirm: () => {
            startWalkthrough(g, step);
            save(g);
            closeAll();
        },
        onCancel: () => {
            save(g);
            closeAll();
        },
    });
}
/** A new game: with an inn saved, after asking (the page starts afresh, on setting up the new inn). */
function newGame() {
    if (!g.location) {
        openAbout(SOUND_TUNING.newGameDealAfterMs);
        return;
    }
    g.modal = true;
    askChoice({
        title: "Start a new game?",
        body: `<p>Your inn at the ${g.loc.name.toLowerCase()}, its purse, the journal and every regular you've met are forgotten.</p><p class="muted">This can't be undone.</p>`,
        confirm: "Start a new game",
        cancel: "Keep my inn",
        danger: true,
        onConfirm: resetAndReload,
        onCancel: () => {
            closeAll();
            openTitle();
        },
    });
}
/** The title screen: carry on with the saved inn, start a new game, or the options. */
function openTitle() {
    g.modal = true;
    const saved = !!g.location;
    openTitleScreen({
        kicker: "Welcome to",
        title: "The Travelling Inn",
        subtitle: saved ? `Your inn at the ${g.loc.name.toLowerCase()} is waiting.` : "A cosy inn-keeping game.",
        buttons: [
            ...(saved ? [{ pick: "continue", label: "Continue", note: `Day ${g.day} · ${shortDate(g.date)}` }] : []),
            {
                pick: "new",
                label: "New game",
                note: saved ? "Start afresh; your saved inn is forgotten" : "Open your own inn",
                sound: saved ? undefined : "newGame",
                hover: "hoverSpecial",
            },
            { pick: "options", label: "Options", note: "Sound, display and keys" },
        ],
        onPick: (pick) => {
            unlockAudio();
            if (pick === "continue")
                carryOn();
            else if (pick === "new")
                newGame();
            else {
                g.modal = true;
                openPause(true);
            }
        },
    });
}
let justReset = false;
try {
    justReset = sessionStorage.getItem(RESET_FLAG) === "1";
    sessionStorage.removeItem(RESET_FLAG);
}
catch {
    /* storage off */
}
if (justReset)
    openAbout();
else
    openPressAnyKey({
        kicker: "Welcome to",
        title: "The Travelling Inn",
        note: [
            "Hei! Thanks for trying this out.\nThis is a very very early prototype—no art, but plenty of sounds, for example.\nThe goal is to test the systems, and find out if the loops I envision are fun to go through.",
            "Right now, it's a small experience filled with systems you might not realize at first.\nYou cook, you clean, you choose the menu, you decide the open hours, order supplies in, arrange tables, etc. Even warmth is something to consider.",
            "I hope you have fun—even for a little bit. That would've made it worth it already.\nIf you do—have fun, that is—let me know!",
            "Cheers and good luck, Inn Keeper =D",
        ],
        ready: () => soundsReady(SETUP_SOUNDS, SOUND_TUNING.pressAnyKeyWaitMs),
        onGo: openTitle,
    });
let last = performance.now();
let hudTimer = 0;
function frame(now) {
    const realDt = Math.min(0.1, (now - last) / 1000);
    last = now;
    pollPad(realDt);
    moveKeeper(realDt);
    target = chooseTarget();
    // Cleaning is a hold (Space, mouse or finger) on something dirty; a quick tap does the other thing.
    // A wipe under way keeps going on the same thing, even if a guest there starts wanting something.
    const wiping = g.cleaning && holding() ? findTargets(g).find((t) => targetId(t) === g.cleaning.targetId) : undefined;
    const cleaningWhat = !holding()
        ? null
        : (wiping ?? (mouseHeld ? messAt(mouseAt) : null) ?? (g.holdingSpace ? target : null));
    if (cleaningWhat && !g.paused && !g.modal && !menuOpen() && cleanable(g, cleaningWhat))
        cleanStep(g, cleaningWhat, realDt);
    else if (g.cleaning && (!cleaningWhat || targetId(cleaningWhat) !== g.cleaning.targetId))
        g.cleaning = null;
    if (!g.paused)
        updatePour(g, realDt);
    updateWinding(g, realDt);
    updateMending(g, realDt);
    const sim = simDelta(g, realDt);
    if (sim > 0) {
        updateCrafting(g, sim, target?.type === "furniture" ? target : null);
        updatePatrons(g, sim);
        updateNeeds(g, sim);
        updateWeather(g, sim);
        updateTracks(g, sim);
        updateLamps(g);
        updateUpkeep(g, sim);
        updateRoom(g, sim);
        stuffyRoom(g);
        updateCarter(g);
        updateWorld(g);
        updateTinker(g);
        updateFrontDoor(g, now);
        updateClock(g, sim, () => {
            forcedTurnIn(g);
        });
    }
    watchTrays();
    updateWalkthrough(g);
    sayWalkthroughDone();
    watchSkills(g);
    updateMenuGuide(g);
    watchObjectives(g);
    soundscape(g, realDt, inTavern);
    const lens = updateInsight(realDt);
    edgePan(realDt);
    view = settings.iso
        ? computeIsoView(canvas, g, 34, statusClearance(), zoom() * lens, settings.rot ?? 0, pan)
        : computeView(canvas, g, 22, statusClearance(), zoom() * lens, pan);
    if (pan.x || pan.y) {
        // Only as far as the map goes: what the edge stopped doesn't build up.
        const still = settings.iso
            ? computeIsoView(canvas, g, 34, statusClearance(), zoom() * lens, settings.rot ?? 0)
            : computeView(canvas, g, 22, statusClearance(), zoom() * lens);
        pan.x = still.ox - view.ox;
        pan.y = still.oy - view.oy;
    }
    (view.iso ? drawIso : draw)(ctx, g, view, g.arranging ? null : target, clickDest);
    drawArrange(ctx, g, view);
    drawViewNote();
    drawVeil(ctx, canvas, settings.stoppedLook ?? "glass", (g.modal || g.paused) && menuOpen(), realDt);
    updateTickets(g);
    hudTimer -= realDt;
    if (hudTimer <= 0) {
        hudTimer = 0.15;
        updateHud(g, padGlyphs(promptFor(g, target) + choiceHint()));
    }
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
