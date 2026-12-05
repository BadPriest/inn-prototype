// Sounds: what plays when. Which files, how loud: SOUNDS in data.ts.
//   sound/engine.ts     loading, evening out loudness, playing from places (distance, pan, walls)
//   sound/loops.ts      kettle and stew, while they're cooking
//   sound/footsteps.ts  a step per stride, keeper and guests
//   sound/crowd.ts      the taproom murmur, by headcount
//   sound/fire.ts       the fire: catches, roars, settles; embers when put out
//   sound/weather.ts    rain indoors, through the open door, and at the windows, mixed by intensity
//   sound/gramophone.ts records from the gramophone, a few per winding
//   sound/bgm.ts        background music when the gramophone has been quiet a while
// This file listens to game events and calls soundscape() every frame. M mutes; pause silences everything.
import { BGM, DOOR_TUNING, OUTCOME_SOUND, SOUND_TUNING as T } from "./data.js";
import { attach, dawn, enterAtmosphere, hasSound, hushAtmosphere, output, play, ready, resume, ringsOut, stop, suspend, updateVoices, vary, } from "./sound/engine.js";
import { cookingLoops } from "./sound/loops.js";
import { footsteps } from "./sound/footsteps.js";
import { crowd } from "./sound/crowd.js";
import { fire } from "./sound/fire.js";
import { thunder, weatherSound } from "./sound/weather.js";
import { gramophoneSound } from "./sound/gramophone.js";
import { bgmSound, hushBgm } from "./sound/bgm.js";
export { isMuted, toggleMute, unlockAudio } from "./sound/engine.js";
/** Into a saved inn (no morning to wake to): the room's sounds fade in rather than start at full. */
export function enterTheInn() {
    enterAtmosphere(T.enterSeconds);
}
/** Call every frame with real seconds. */
/** `inTavern`: play has begun. Until then (the title, the setup) only the music plays, starting straight away: no weather, street, fire or crowd. */
export function soundscape(g, realDt, inTavern = true) {
    if (!ready())
        return;
    cookingLoops(g);
    footsteps(g, realDt);
    if (inTavern) {
        crowd(g);
        fire(g, realDt);
        weatherSound(g, realDt);
    }
    gramophoneSound(g, realDt);
    bgmSound(g, realDt, !inTavern);
    updateVoices();
}
// The door makes one sound at a time: opening and closing never overlap.
let doorSound = null;
function door(g, state, quick) {
    const at = { x: g.world.frontDoor.x + 0.5, y: g.world.frontDoor.y + 0.5 };
    stop(doorSound, DOOR_TUNING.fadeMs);
    const rate = quick ? DOOR_TUNING.quickRate : 1;
    doorSound = play(state === "opening" ? "doorOpens" : "doorCloses", at, { rate });
    // The bell hangs on the door: it rings as the door swings, and isn't cut off by it.
    if (state === "opening")
        setTimeout(() => play("bell", at, { rate }), DOOR_TUNING.bellDelayMs / rate);
}
// Serving reactions play one after the other, like someone playing chords: each rings out,
// then a breath, then the next. A whole table served at once queues up.
const reactions = [];
let reacting = false;
function reaction(sound) {
    reactions.push(sound);
    if (!reacting)
        nextReaction();
}
function nextReaction() {
    if (reactions.length && !ready()) {
        setTimeout(nextReaction, 200);
        return;
    } // paused: wait, don't pile up
    const sound = reactions.shift();
    if (!sound) {
        reacting = false;
        return;
    }
    reacting = true;
    const v = play(sound, null);
    const breath = T.outcomeBreathMs + (Math.random() * 2 - 1) * T.outcomeBreathJitterMs;
    setTimeout(nextReaction, ringsOut(v) * 1000 + breath);
}
// A guest paying us. A tip (paid on the way out) is the Delight coins if anything that visit delighted
// them, else the coin purse for a bigger one and the small tip sound for a few pennies. An order goes by
// the biggest coin in it: a few pennies, a handful, silver, or crowns. A table paying at once clinks one
// after another.
function coinSound(paid, tip, delight) {
    if (tip)
        return delight ? "coinsDelight" : tip >= T.bigTipPence ? "coinsTip" : "coinsTipSmall";
    if (paid >= 100)
        return "coinsCrowns";
    if (paid >= 10)
        return "coinsSilver";
    return paid <= 3 ? "coinsPennies" : "coinsPayment";
}
let nextCoinAt = 0;
function coin(paid, tip, delight) {
    const now = performance.now();
    const at = Math.max(now + T.coinDelayMs, nextCoinAt);
    nextCoinAt = at + T.coinGapMs;
    const key = coinSound(paid, tip, delight);
    setTimeout(() => {
        if (ready())
            play(key, null);
    }, at - now);
}
// Paper: ticking the checklist, the bill of fare, a new journal note. Two at once sound as one.
let lastPaper = 0;
function paper() {
    const t = performance.now();
    if (t - lastPaper < T.paperGapMs)
        return;
    lastPaper = t;
    play("paper", null);
}
// One pour at a time; its sound stops when the pour does (done or walked away).
const pours = new Map();
// ---------------------------------------------------------------------------
// Synthesised placeholders (not from anywhere: these are the game talking to you)
function tone(freq, start, dur, vol, type = "sine") {
    const o = output();
    if (!o)
        return;
    const t0 = o.ac.currentTime + start;
    const osc = o.ac.createOscillator();
    const gn = o.ac.createGain();
    osc.type = type;
    osc.frequency.value = vary(freq, 0.04);
    gn.gain.setValueAtTime(0, t0);
    gn.gain.linearRampToValueAtTime(vary(vol, 0.15), t0 + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gn).connect(o.out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
}
const synth = {
    moment: () => {
        tone(659, 0, 0.6, 0.05);
        tone(880, 0.12, 0.8, 0.05);
        tone(1319, 0.24, 1.2, 0.04);
    },
    leave: () => {
        tone(330, 0, 0.25, 0.03, "sine");
    },
    snap: () => {
        tone(1800, 0, 0.035, 0.035, "triangle");
        tone(900, 0.012, 0.05, 0.03, "triangle");
    },
};
// The in-world menus. Opening the desk is two sounds: you sit, then shuffle the papers.
const MENU_KEY = {
    tick: "menuTick",
    pageTurn: "menuPageTurn",
    journal: "menuJournal",
    paperOpen: "menuPaperOpen",
    paperClose: "menuPaperClose",
    calendar: "menuCalendar",
    billOfFare: "menuBillOfFare",
    prices: "menuPrices",
    coins: "menuCoins",
    penClick: "menuPenClick",
    tableTap: "menuTableTap",
    cardDealt: "cardDealt",
    cardsAsk: "cardsAsk",
    cardPlayed: "cardPlayed",
    cardChosen: "cardChosen",
    cardLanded: "cardLanded",
    cardSetDown: "cardSetDown",
    cardHover: "cardHover",
    cardRemoved: "cardRemoved",
    setting: "menuSetting",
    hover: "menuHover",
    hoverSpecial: "menuHoverSpecial",
};
/** The first click switches sound on and starts decoding: a sound asked for then waits a moment for its file. */
function once(key, fn, waited = 0) {
    if (ready() && hasSound(key)) {
        fn();
        return;
    }
    if (waited < T.soundWaitMs)
        setTimeout(() => {
            once(key, fn, waited + 50);
        }, 50);
}
/** Resolves once these sounds are decoded and can play, or after `maxMs`, whichever comes first. */
export function soundsReady(keys, maxMs) {
    return new Promise((done) => {
        const started = performance.now();
        const check = () => {
            if ((ready() && keys.every(hasSound)) || performance.now() - started >= maxMs)
                done();
            else
                setTimeout(check, 50);
        };
        check();
    });
}
let paperOpening = null;
function menuSound(s) {
    if (s === "newGame") {
        once("newGameChord", () => play("newGameChord", null));
        return;
    }
    if (s === "openInn") {
        once("newGameLatch", () => {
            play("newGameLatch", null);
            setTimeout(() => play("newGameChord", null), T.newGameChordAfterMs);
        });
        return;
    }
    if (s === "desk") {
        play("menuSit", null);
        setTimeout(() => play("menuShuffle", null), T.deskShuffleAfterMs);
        return;
    }
    if (s === "paperClose") {
        stop(paperOpening, 150);
        paperOpening = null;
    } // folded up before it finished opening
    const v = play(MENU_KEY[s], null);
    if (s === "paperOpen")
        paperOpening = v;
}
export function initSound(g) {
    attach(g);
    g.bus.on((e) => {
        switch (e.type) {
            // Opening and closing the inn: no sound yet.
            case "FrontDoor":
                door(g, e.state, e.quick);
                break;
            case "PourStarted":
                pours.set(e.id, play(e.from === "urn" ? "urnPour" : "pour", { ...g.keeper.pos }));
                break;
            case "PourEnded":
                stop(pours.get(e.id), e.done ? 250 : 120);
                pours.delete(e.id);
                break;
            case "OrderPlaced": {
                // Heard anywhere, panned toward whoever ordered.
                const o = g.order(e.orderId);
                const p = o && g.patrons.find((x) => x.id === o.patronId);
                play("order", p ? { ...p.pos } : null);
                setTimeout(() => {
                    synth.snap();
                }, 60); // the ticket snapping into place up top
                break;
            }
            case "ServeOutcome": {
                const s = OUTCOME_SOUND[e.outcome];
                if (s)
                    reaction(s);
                break;
            }
            case "Paper":
                paper();
                break;
            case "Reward":
                synth.moment();
                setTimeout(() => play("coinsSilver", null), 300);
                break;
            case "LevelUp":
                play("levelUp", null);
                break;
            case "CoinPaid":
                coin(e.paid, e.tip, e.delight);
                break;
            case "DayStarted":
                hushBgm(BGM.dawnHushMs);
                dawn(T.firstLightSeconds, T.wakeSeconds);
                play("firstLight", null);
                break; // first light: the room waits for it
            case "Thunder":
                thunder(e.near);
                break;
            case "Confirmed":
                if (T.confirmSound)
                    play("confirm", null);
                break;
            case "MenuSound":
                menuSound(e.sound);
                break;
            case "TurnedIn":
                hushBgm();
                hushAtmosphere();
                play("turnIn", null);
                break; // The Last Candle, in a quiet room (until morning)
            case "PatronLeft":
                if (e.early)
                    synth.leave();
                break;
            case "Log":
                if (e.text.startsWith("✦"))
                    setTimeout(() => {
                        synth.moment();
                    }, 350);
                break;
            case "Paused": {
                const v = play("menuPause", null);
                suspend(v ? ringsOut(v) * 1000 + 50 : 0);
                break;
            } // the latch, then quiet
            case "Resumed":
                resume();
                break;
        }
    });
}
