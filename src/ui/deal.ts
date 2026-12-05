// A new game, dealt as cards (inn#119): each decision is a hand, under the question and the table. The player
// plays one card; it flies up into its slot on the table, while the rest of the hand is lowered away; then the
// next hand is dealt. At the end the table holds the hand they played: the summary. A card can be taken back.

import { INNS, LOCATIONS, SEASONAL_TASTES, WEATHER, type InnId, type LocationId } from "../data.js";
import type { TemperatureId } from "../gamedata.js";
import type { MenuSound } from "../core.js";
import { card, followPointer, type CardSpec } from "./cards.js";
import { meters, yearBar } from "./location.js";
import { padActive, padGlyphs } from "../gamepad.js";

export interface Dealt {
  location: LocationId;
  inn: InnId;
  season: number;
  guided: boolean;
}

/** `back`: what's on the back of its card in the hand (F, right-click or its tab turns it over). */
interface Choice {
  id: string;
  spec: CardSpec;
  slot: { icon: string; name: string; fact: string };
  back?: string;
}
interface Step {
  key: keyof Dealt;
  slot: string;
  title: string;
  subtitle: string;
  choices: (d: Partial<Dealt>) => Choice[];
  start: (d: Partial<Dealt>) => number;
}

const SEASONS = [
  { id: "spring", name: "Spring", icon: "🌱", text: "Lambs and blossom. Mild days and cold nights, and showers." },
  {
    id: "summer",
    name: "Summer",
    icon: "☀️",
    text: "Long light evenings and thirsty guests. Mind the fire on a hot day.",
  },
  { id: "autumn", name: "Autumn", icon: "🍂", text: "Harvest, wind and leaves. The nights draw in." },
  {
    id: "winter",
    name: "Winter",
    icon: "❄️",
    text: "Short days and long nights. Guests come in from the cold: keep them warm.",
  },
] as const;
const tempName = (id: TemperatureId) => WEATHER.temperature.steps.find((s) => s.id === id)?.name.toLowerCase() ?? id;
const desc = (text: string) => `<div class="desc">${text}</div>`;

const STEPS: Step[] = [
  {
    key: "location",
    slot: "Where",
    title: "Where is your inn located?",
    subtitle:
      "This choice affects the kind and number of patrons visiting your tavern, the weather, available supplies and delivery times.",
    choices: () =>
      LOCATIONS.map((l) => ({
        id: l.id,
        slot: { icon: l.icon, name: l.name, fact: l.traits.join(" · ") },
        spec: {
          pick: l.id,
          icon: l.icon,
          name: l.name,
          body: yearBar(l.days) + meters(l.traffic, l.shelter),
          tags: l.traits,
        },
        back: `<p>${l.blurb}</p>${l.back ? `<p>${l.back}</p>` : ""}`,
      })),
    start: () => 0,
  },
  {
    key: "inn",
    slot: "Inn",
    title: "Which inn is yours?",
    subtitle:
      "Its size sets how many tables you'll serve, what the kitchen starts with, and how hard the first days are. The small one is the gentlest start.",
    choices: () =>
      INNS.map((inn) => ({
        id: inn.id,
        slot: { icon: inn.icon, name: inn.name, fact: inn.traits.join(" · ") },
        spec: { pick: inn.id, icon: inn.icon, name: inn.name, body: desc(inn.blurb), tags: inn.traits },
        back: `<p>${inn.back}</p>`,
      })),
    start: () =>
      Math.max(
        0,
        INNS.findIndex((i) => i.id === "small"),
      ),
  },
  {
    key: "season",
    slot: "Season",
    title: "Which season do you open in?",
    subtitle:
      "It sets the weather of your first days, what your guests crave, the available supplies, and how long until the year turns.",
    choices: (d) => {
      const loc = LOCATIONS.find((l) => l.id === d.location) ?? LOCATIONS[0];
      return SEASONS.map((s, i) => {
        const c = loc.climate[s.id];
        const [lo, hi] = c.temperature.map(tempName);
        const temps = lo === hi ? lo : `${lo} to ${hi}`;
        const wet = c.rain >= 1.2 ? "☔ wet" : c.rain <= 0.8 ? "🌤 dry" : "🌦 some rain";
        return {
          id: String(i),
          slot: { icon: s.icon, name: s.name, fact: temps },
          spec: {
            pick: String(i),
            icon: s.icon,
            name: s.name,
            fact: `${loc.days[i]} days at the ${loc.name.toLowerCase()}`,
            status: `🌡 ${temps} · ${wet}`,
            body: `${desc(s.text)}<div class="flav">Guests fancy: ${SEASONAL_TASTES.inSeason[s.id].join(", ")}</div>`,
          },
        };
      });
    },
    start: () => 0,
  },
  {
    key: "guided",
    slot: "Tutorial",
    title: "Would you like a guided first day?",
    subtitle:
      "Nine small steps through your first morning: the bill of fare, a pot of stew, your first guest served and a first buy. Each one puts a little coin in the purse.",
    choices: () => [
      {
        id: "yes",
        slot: { icon: "🧭", name: "Guided", fact: "a guided first day" },
        spec: {
          pick: "yes",
          icon: "🧭",
          name: "Show me",
          fact: "A guided first day",
          body: desc(
            "One step at a time, with the next thing to do always on screen. You can stop it whenever you like.",
          ),
        },
      },
      {
        id: "no",
        slot: { icon: "🗝️", name: "On my own", fact: "no tutorial" },
        spec: {
          pick: "no",
          icon: "🗝️",
          name: "Find my own way",
          fact: "No tutorial",
          body: desc(
            "The Today list shows what's next, and the desk has the rest. For keepers who've done this before.",
          ),
        },
      },
    ],
    start: () => 0,
  },
];

/** The default start, played for you: each step's card, by id. */
const DEFAULTS: Record<keyof Dealt, string> = { location: "town", inn: "small", season: "0", guided: "yes" };
const DEFAULT_WORDS = "Town centre · small tavern · spring · guided first day";

/** The hand played, in a line: the morning the inn opens on. */
function tale(d: Dealt): string {
  const loc = LOCATIONS.find((l) => l.id === d.location) ?? LOCATIONS[0];
  const inn = INNS.find((i) => i.id === d.inn) ?? INNS[0];
  const season = SEASONS[d.season] ?? SEASONS[0];
  const chill = tempName(loc.climate[season.id].temperature[0]);
  const innName = inn.name.replace(/^(a|the)\s+/i, "").toLowerCase();
  return `A ${chill} ${season.name.toLowerCase()} morning ${loc.at}, and the ${innName} opens its doors. ${d.guided ? "Your first day comes with a guide." : "The day is yours to find your way."}`;
}

const valueOf = (key: keyof Dealt, id: string): Dealt[keyof Dealt] =>
  (key === "season" ? Number(id) : key === "guided" ? id === "yes" : id) as Dealt[keyof Dealt];

const W = { hand: 224, gap: 18, table: 96 };
/** The deal's motion, in ms: answering the press is quick; arranging the table takes its time, one thing after another. */
/** The card set down on the table: its sound's contact comes this far in, so it starts that long before the card lands; the landing's bell follows the contact by `bellAfter`. */
const SET_DOWN = { contact: 310, bellAfter: 70 };
const FLY = {
  up: 420,
  lower: 460,
  deal: 480,
  stagger: 110,
  formed: 300,
  press: 110,
  clear: 240,
  glide: 640,
  settle: 180,
  beat: 160,
  comeBack: 620,
};
/** "Press any key": the prompt's answer to the press, at least this long, then the screen's fade. */
const PRESS = { ack: 450, leave: 500 };
/**
 * The paper: spinning in, turning over (each half), folding away, then the screen behind it fading. The sheet's
 * size (px, as in index.html's .fp); zoomed in, how much bigger, how fast it eases there (per second), and how fast
 * the right stick moves across it (sheet widths per second).
 */
const PAPER = {
  in: 1100,
  out: 380,
  fade: 300,
  turn: 140,
  sheetW: 1200,
  sheetH: 780,
  zoom: 1.75,
  ease: 12,
  stickPan: 1.2,
  keyPan: 0.35,
};
/** Turning a card over in the hand: how long it takes to narrow to its edge (and as long to widen again). */
const TURN_MS = 130;
/** A card landing on the table:the halo's spread (px) and length, then the sheen across the card, starting a little after. */
const SHINE = { reach: 34, halo: 900, sheen: 650, sheenAfter: 60 };
/** How far the focused card in the deal's hand rises (the hand sits partly below the screen's edge). */
const LIFT = 40;
/** A title button pressed with a moment of its own: its fill and the ring across the screen, the rest fading, then the screen. */
const WAVE = {
  fill: 560,
  solid: 0.68,
  ring: 1900,
  othersAfter: 280,
  others: 520,
  hold: 1200,
  leave: 600,
  glints: 16,
  glint: 900,
};

let dealing: ReturnType<typeof setTimeout>[] = [];
/** Each card's sound as it flies in (it lands as the card settles), one after another; then, if the hand asks something, the question. */
function soundTheDeal(cards: number, asks: boolean, after = 0): void {
  hushTheDeal();
  for (let i = 0; i < cards; i++)
    dealing.push(
      setTimeout(
        () => {
          sound("cardDealt");
        },
        after + i * FLY.stagger,
      ),
    );
  if (asks)
    dealing.push(
      setTimeout(
        () => {
          sound("cardsAsk");
        },
        after + Math.max(0, cards - 1) * FLY.stagger + FLY.deal + FLY.formed,
      ),
    );
}
function hushTheDeal(): void {
  dealing.forEach(clearTimeout);
  dealing = [];
}

interface Flight {
  from: DOMRect;
  to: DOMRect;
  ms: number;
  /** Going up (to the table): it rises first, then glides across. Coming down: across first, then down. */
  up: boolean;
  /** Fades out as the flight begins: the card it lifts off, when that looks different (a card on the table). */
  leave?: HTMLElement;
  /** Fades in as the flight lands: the card it becomes. */
  becomes?: HTMLElement;
}

/**
 * A copy of a card flies from one place on screen to another on a gentle curve, scaled to fit each end, and
 * crossfades into the card it becomes. Across, up-and-down and the little turn are separate layers, so each
 * eases on its own and the path stays smooth.
 */
function fly(cardEl: HTMLElement, f: Flight): Promise<void> {
  const across = document.createElement("div");
  across.className = "dl-c dl-fly";
  across.innerHTML = `<div class="dl-fly-y"><div class="dl-fly-turn">${cardEl.outerHTML}</div></div>`;
  const face = across.querySelector<HTMLElement>(".icard")!;
  face.style.visibility = "visible";
  face.classList.remove("focus", "turned");
  face.querySelector(".dl-flip")?.remove();
  root!.appendChild(across);
  const k = (r: DOMRect) => r.width / W.hand;
  const opt = (easing: string): KeyframeAnimationOptions => ({ duration: f.ms, easing, fill: "forwards" });
  const flown = across.animate(
    [{ transform: `translateX(${f.from.left}px)` }, { transform: `translateX(${f.to.left}px)` }],
    opt(f.up ? "cubic-bezier(.5,0,.3,1)" : "cubic-bezier(.3,0,.5,1)"),
  ).finished;
  across.firstElementChild!.animate(
    [
      { transform: `translateY(${f.from.top}px) scale(${k(f.from)})` },
      { transform: `translateY(${f.to.top}px) scale(${k(f.to)})` },
    ],
    opt(f.up ? "cubic-bezier(.25,.1,.25,1)" : "cubic-bezier(.6,0,.5,1)"),
  );
  face.parentElement!.animate(
    [
      { transform: "rotate(0)", easing: "ease-in-out" },
      { transform: "rotate(-3deg)", easing: "ease-in-out" },
      { transform: "rotate(0)" },
    ],
    { duration: f.ms, fill: "forwards" },
  );
  const fades: Keyframe[] = [
    { opacity: f.leave ? 0 : 1 },
    { opacity: 1, offset: 0.3 },
    { opacity: 1, offset: 0.62 },
    { opacity: f.becomes ? 0 : 1 },
  ];
  across.animate(fades, { duration: f.ms, fill: "forwards" });
  f.leave?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: f.ms * 0.3, easing: "ease-in-out", fill: "forwards" });
  f.becomes?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1 }], { duration: f.ms });
  return flown.then(() => {
    across.remove();
  });
}

/** A card touching its place on the table: a gold halo breathes out from the slot's edge while a sheen crosses the card. */
function shine(well: HTMLElement, pace: (ms: number) => number): void {
  const halo = document.createElement("span");
  halo.className = "dl-halo";
  const sheen = document.createElement("span");
  sheen.className = "dl-sheen";
  sheen.innerHTML = "<i></i>";
  well.append(halo, sheen);
  const scale = (by: number) =>
    `scale(${(well.offsetWidth + by) / well.offsetWidth}, ${(well.offsetHeight + by) / well.offsetHeight})`;
  halo
    .animate(
      [
        { transform: "none", opacity: 0 },
        { transform: scale(6), opacity: 1, offset: 0.18 },
        { transform: scale(SHINE.reach), opacity: 0 },
      ],
      { duration: pace(SHINE.halo), easing: "cubic-bezier(.2,.6,.35,1)", fill: "forwards" },
    )
    .finished.then(() => {
      halo.remove();
    });
  sheen
    .firstElementChild!.animate(
      [{ transform: "translateX(-120%) skewX(-18deg)" }, { transform: "translateX(240%) skewX(-18deg)" }],
      { duration: pace(SHINE.sheen), delay: pace(SHINE.sheenAfter), easing: "cubic-bezier(.45,0,.3,1)", fill: "both" },
    )
    .finished.then(() => {
      sheen.remove();
    });
}

let root: HTMLElement | null = null;
let onKey: ((e: KeyboardEvent) => void) | null = null;
let sound: (s: MenuSound) => void = () => {};
/** How the cards make their sounds (main.ts hands over the bus). */
export function setCardSound(fn: (s: MenuSound) => void): void {
  sound = fn;
}

/** Is the deal on screen? Keys and the controller go to it. */
export const dealOpen = (): boolean => !!root;
/** A key while the deal is on screen. */
export function dealKey(e: KeyboardEvent): void {
  onKey?.(e);
}
let onStick: ((x: number, y: number) => boolean) | null = null;
/** The right stick while the deal is on screen: true if it used it (moving round the paper zoomed in), so it doesn't tilt it too. */
export function dealStick(x: number, y: number): boolean {
  return onStick?.(x, y) ?? false;
}

/** Deal the new game. `onDone` gets what was played. */
/** `onBack`: Esc or Backspace on the first hand, with nothing played yet. */
export function openDeal(onDone: (d: Dealt) => void, onBack?: () => void): void {
  closeDeal();
  const played: Partial<Dealt> = {};
  const picks: (Choice | undefined)[] = [];
  let step = 0,
    focus = 0,
    busy = false,
    hurrying = false,
    hand: Choice[] = [];
  /** Durations, halved while the default start plays itself through. */
  const pace = (ms: number) => (hurrying ? ms * 0.5 : ms);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  root = document.createElement("div");
  root.id = "deal";
  root.innerHTML = `<div class="dl-in">
      <div class="dl-head"><div class="dl-step"></div><h2></h2><p></p></div>
      <div class="dl-gap"></div>
      <div class="dl-tablerow">
        <div class="dl-table">${STEPS.map((s, i) => `<div class="dl-slot" data-slot="${i}"><span class="dl-label">${s.slot}</span><div class="dl-well"></div></div>`).join("")}</div>
        <button class="dl-quick" data-act="quick"><b>⚡ Default start</b><span>${DEFAULT_WORDS}</span><small></small></button>
      </div>
      <div class="dl-hint"></div>
      <div class="dl-hand"></div>
      <div class="dl-done"><button class="menu-btn primary" data-act="open"></button><button class="menu-btn secondary" data-act="back"></button></div>
    </div>`;
  document.body.appendChild(root);
  const $ = <T extends HTMLElement>(sel: string) => root!.querySelector<T>(sel)!;
  const handEl = $(".dl-hand");

  const fit = () => {
    const s = Math.min(1, window.innerHeight / 940, window.innerWidth / 1000);
    root!.style.setProperty("--s", String(s));
  };
  fit();
  window.addEventListener("resize", fit);

  const carousel = () =>
    hand.length * (W.hand + W.gap) > (window.innerWidth * 0.94) / Number(root!.style.getPropertyValue("--s") || 1);

  const keyGlyph = (k: string) => (padActive() ? padGlyphs(k) : k);
  const hintFor = () => {
    const pad = padActive();
    const play = pad ? `${padGlyphs("Space")} plays it` : "Enter plays it";
    const move = pad ? "◀ ▶ choose" : "← → choose";
    const back =
      step > 0
        ? ` · ${pad ? "○" : "Backspace"} takes back your last card`
        : onBack
          ? ` · ${pad ? "○" : "Esc"} back to the title`
          : "";
    const flip = hand[focus]?.back ? ` · ${pad ? "R3" : "F"} turns it over` : "";
    return `<span><b>Click a card to play it</b>${carousel() ? " (click one to the side to bring it forward)" : ""} · ${move} · ${play}${flip}${back}</span>`;
  };

  /** Lay the hand out: in a row if it fits, else a carousel with the focused card in front. */
  const layout = () => {
    const cards = [...handEl.children] as HTMLElement[];
    const car = carousel();
    cards.forEach((el, i) => {
      const d = i - focus;
      const x = car ? d * W.hand * 0.42 : (i - (hand.length - 1) / 2) * (W.hand + W.gap);
      const sc = car ? Math.max(0.7, 1 - 0.1 * Math.abs(d)) : 1;
      const lift = i === focus ? -LIFT : 0;
      el.style.transform = `translateX(${x}px) translateY(${lift}px) scale(${sc})`;
      el.style.zIndex = String(car ? 20 - Math.abs(d) : i === focus ? 20 : 10);
      el.style.opacity = car && Math.abs(d) > 2 ? "0" : "1";
      el.classList.toggle("focused", i === focus);
      el.querySelector(".icard")?.classList.toggle("focus", i === focus);
    });
    $(".dl-hint").innerHTML = hintFor();
  };

  const header = () => {
    const done = step >= STEPS.length;
    $(".dl-step").textContent = done ? "Your hand" : `${step + 1} of ${STEPS.length}`;
    $("h2").textContent = done ? "This is your inn" : STEPS[step].title;
    $(".dl-head p").innerHTML = done
      ? `<span class="dl-tale">${tale(played as Dealt)}</span>Open the inn, or take a card back to change it.`
      : STEPS[step].subtitle;
    root!.classList.toggle("finished", done);
    $<HTMLButtonElement>("[data-act=open]").innerHTML = `Open the inn <small>${keyGlyph("Enter")}</small>`;
    $<HTMLButtonElement>("[data-act=back]").innerHTML =
      `Take a card back <small>${padActive() ? "○" : "Backspace"}</small>`;
    $(".dl-quick small").textContent = padActive() ? "△" : "1";
    root!.querySelectorAll<HTMLElement>(".dl-slot").forEach((s, i) => s.classList.toggle("next", i === step));
  };

  /**
   * Deal the hand for the current step: the cards rise from below into place, one after another. With `returning`,
   * the focused card is on its way back from the table (it isn't dealt), and the rest rise once it's home.
   * Gives the focused card.
   */
  const deal = (focusId?: string, returning = 0): HTMLElement | null => {
    header();
    handEl.innerHTML = "";
    if (step >= STEPS.length) {
      hushTheDeal();
      hand = [];
      $(".dl-hint").innerHTML = "";
      return null;
    }
    hand = STEPS[step].choices(played);
    if (hurrying) hushTheDeal();
    else soundTheDeal(returning ? hand.length - 1 : hand.length, true, returning);
    focus = focusId
      ? Math.max(
          0,
          hand.findIndex((c) => c.id === focusId),
        )
      : STEPS[step].start(played);
    hand.forEach((c, i) => {
      const wrap = document.createElement("div");
      wrap.className = "dl-c";
      wrap.dataset.i = String(i);
      wrap.innerHTML = card({ ...c.spec, open: true });
      if (c.back) {
        wrap.firstElementChild!.insertAdjacentHTML(
          "beforeend",
          `<div class="dl-back"><div class="bk-name">${c.spec.icon} ${c.spec.name}</div><div class="bk-text">${c.back}</div></div><button class="dl-flip" title="Turn it over (F, right-click)"><span class="fa">↻</span><span class="fk">${padActive() ? "R3" : "F"}</span></button>`,
        );
        wrap.querySelector(".dl-flip")!.addEventListener("click", (e) => {
          e.stopPropagation();
          focus = i;
          layout();
          turnOver();
        });
        wrap.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          if (busy) return;
          focus = i;
          layout();
          turnOver();
        });
      }
      handEl.appendChild(wrap);
      followPointer(wrap.firstElementChild as HTMLElement);
    });
    layout();
    const rising = ([...handEl.children] as HTMLElement[]).filter((_, i) => !(returning && i === focus));
    rising.forEach((el, i) => {
      el.firstElementChild?.animate(
        [
          { transform: "translateY(60vh) rotate(4deg)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: pace(FLY.deal),
          delay: returning + i * pace(FLY.stagger),
          easing: "cubic-bezier(.2,.8,.3,1)",
          fill: "backwards",
        },
      );
    });
    return handEl.children[focus]?.firstElementChild as HTMLElement | null;
  };

  const slotCard = (i: number, c: Choice) => {
    const well = root!.querySelectorAll<HTMLElement>(".dl-well")[i];
    well.innerHTML = card({
      pick: `slot-${i}`,
      icon: c.slot.icon,
      name: c.slot.name,
      body: `<div class="desc">${c.slot.fact}</div>`,
      on: true,
    });
    followPointer(well.firstElementChild as HTMLElement);
    return well.firstElementChild as HTMLElement;
  };

  /**
   * Play the focused card, one thing after another: it answers the press at once; the rest of the hand goes down
   * out of the way; it rises and glides into its slot on the table, becoming the table's card; it settles; a beat;
   * then the next hand is dealt.
   */
  const play = async () => {
    if (busy || step >= STEPS.length) return;
    busy = true;
    const c = hand[focus];
    picks[step] = c;
    (played as Record<string, unknown>)[STEPS[step].key] = valueOf(STEPS[step].key, c.id);
    const els = [...handEl.children] as HTMLElement[];
    const chosen = els[focus].firstElementChild as HTMLElement;
    if (!hurrying) sound("cardChosen");
    await chosen.animate([{ transform: "none" }, { transform: "translateY(-12px) scale(1.03)" }], {
      duration: FLY.press,
      easing: "ease-out",
      fill: "forwards",
    }).finished;
    await Promise.all(els.filter((_, i) => i !== focus).map((el) => clearAway(el)));
    const from = chosen.getBoundingClientRect();
    const placed = slotCard(step, c);
    chosen.style.visibility = "hidden";
    sound("cardPlayed");
    const glide = pace(FLY.glide);
    dealing.push(
      setTimeout(
        () => {
          sound("cardSetDown");
        },
        Math.max(0, glide - SET_DOWN.contact),
      ),
    );
    await fly(chosen, { from, to: placed.getBoundingClientRect(), ms: glide, up: true, becomes: placed });
    if (!hurrying)
      dealing.push(
        setTimeout(() => {
          sound("cardLanded");
        }, SET_DOWN.bellAfter),
      );
    shine(placed.parentElement!, pace);
    await placed.animate([{ transform: "scale(1.04)" }, { transform: "none" }], {
      duration: pace(FLY.settle),
      easing: "cubic-bezier(.3,.7,.4,1)",
    }).finished;
    await wait(pace(FLY.beat));
    step++;
    deal();
    busy = false;
  };

  /** A card in hand goes down out of the way. */
  const clearAway = (el: HTMLElement) =>
    el.firstElementChild!.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(45vh)", opacity: 0 },
      ],
      { duration: pace(FLY.clear), easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" },
    ).finished;

  /**
   * Take back the last card played, one thing after another: the hand goes down out of the way; the card lifts
   * off the table, turning into the hand's card as it goes, and comes down into the hand; then the rest of that hand is dealt.
   */
  const takeBack = async () => {
    if (busy || step === 0) return;
    busy = true;
    sound("cardRemoved");
    await Promise.all(([...handEl.children] as HTMLElement[]).map((el) => clearAway(el)));
    step--;
    const well = root!.querySelectorAll<HTMLElement>(".dl-well")[step];
    const placed = well.firstElementChild as HTMLElement | null;
    const id = picks[step]?.id;
    delete (played as Record<string, unknown>)[STEPS[step].key];
    const from = placed?.getBoundingClientRect();
    const ms = placed ? pace(FLY.comeBack) : 0;
    const home = deal(id, ms);
    if (placed && from && home) {
      home.style.visibility = "hidden";
      await fly(home, { from, to: home.getBoundingClientRect(), ms, up: false, leave: placed });
      home.style.visibility = "";
    }
    well.innerHTML = "";
    busy = false;
  };

  const rewindTo = async (i: number) => {
    while (step > i && !busy) await takeBack();
  };

  /** The default start: any cards already played are taken back, then the default card is played at every step. */
  const quick = async () => {
    if (busy) return;
    hurrying = true;
    if (STEPS.some((st, i) => i < step && picks[i]?.id !== DEFAULTS[st.key])) await rewindTo(0);
    while (step < STEPS.length) {
      const at = hand.findIndex((c) => c.id === DEFAULTS[STEPS[step].key]);
      focus = Math.max(0, at);
      layout();
      await play();
    }
    hurrying = false;
  };

  const close = () => {
    window.removeEventListener("resize", fit);
    closeDeal();
  };
  const leaveBack = () => {
    busy = true;
    sound("pageTurn");
    root!.classList.add("leaving");
    setTimeout(() => {
      close();
      onBack!();
    }, 350);
  };
  /** Open the inn: the New game moment again, a wave of gold from the button, then into the inn. */
  const finish = (at: { x: number; y: number } | null = null) => {
    if (busy || step < STEPS.length) return;
    busy = true;
    const d = played as Dealt;
    sound("openInn");
    void goldWave(root!, $("[data-act=open]"), at, ".dl-head, .dl-tablerow, .dl-done > :not(.pressed), .dl-hint").then(
      () => {
        close();
        onDone(d);
      },
    );
  };

  /** Turn the focused card over, or back: it narrows to its edge, shows its other side, and widens again. */
  const turnOver = () => {
    const el = handEl.children[focus]?.firstElementChild as HTMLElement | undefined;
    if (busy || !el?.querySelector(".dl-back") || el.classList.contains("squash")) return;
    sound("cardHover");
    el.classList.add("squash");
    setTimeout(() => {
      el.classList.toggle("turned");
      el.classList.remove("squash");
    }, TURN_MS);
  };

  const moveFocus = (by: number) => {
    if (busy || !hand.length) return;
    const to = Math.max(0, Math.min(hand.length - 1, focus + by));
    if (to === focus) return;
    focus = to;
    sound("cardHover");
    layout();
  };

  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const act = t.closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "open") {
      finish(e.detail ? { x: e.clientX, y: e.clientY } : null);
      return;
    }
    if (act === "back") return void takeBack();
    if (act === "quick") return void quick();
    const slot = t.closest<HTMLElement>(".dl-slot");
    if (slot && slot.querySelector(".icard")) return void rewindTo(Number(slot.dataset.slot));
    const c = t.closest<HTMLElement>(".dl-c");
    if (!c) return;
    const i = Number(c.dataset.i);
    if (i !== focus && carousel()) {
      focus = i;
      sound("cardHover");
      layout();
      return;
    }
    focus = i;
    void play();
  });
  $("[data-act=open]").addEventListener("pointerenter", () => {
    sound("hover");
    sound("hoverSpecial");
  });
  $("[data-act=back]").addEventListener("pointerenter", () => {
    sound("hover");
  });
  root.addEventListener("pointerover", (e) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>(".dl-c");
    if (!c || busy || carousel()) return;
    const i = Number(c.dataset.i);
    if (i !== focus) {
      focus = i;
      sound("cardHover");
      layout();
    }
  });

  onKey = (e) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") moveFocus(-1);
    else if (k === "ArrowRight" || k === "d" || k === "D") moveFocus(1);
    else if (k === "Enter" || k === " ") {
      if (e.repeat) return;
      if (step >= STEPS.length) finish();
      else void play();
    } else if (k === "Backspace" || k === "Escape") {
      if (e.repeat) return;
      if (step === 0 && !busy && onBack) leaveBack();
      else void takeBack();
    } else if (k === "1" && !e.repeat) void quick();
    else if ((k === "f" || k === "F") && !e.repeat) turnOver();
  };

  deal();
}

export interface Spread {
  kicker: string;
  title: string;
  subtitle: string;
  cards: CardSpec[];
  /** Under the title, over the cards: a day's outline, say. */
  above?: string;
  /** Under the cards: the keys, say. */
  below?: string;
  /** What playing a card does; `pick` is the card's. */
  onPlay: (pick: string) => void;
  /** Backspace, ○ or Esc, if anything. */
  onBack?: () => void;
  focus?: number;
  /** Hold the deal (cards and their sound) this long: another sound has the moment first. */
  dealAfterMs?: number;
  /** The cards that can be played; the rest are there to read. All, when left out. */
  playable?: string[];
  /** In place of "Click a card to play it". */
  hint?: string;
}

/**
 * One hand laid out in the deal's look, with nothing to play it onto: the title screen, what the game is
 * about, the basics at the start of play. The cards rise into place; clicking one (or Enter on it) plays it.
 */
export function openSpread(s: Spread): () => void {
  closeDeal();
  let focus = s.focus ?? 0;
  root = document.createElement("div");
  root.id = "deal";
  root.className = "spread";
  root.innerHTML = `<div class="dl-in">
      <div class="dl-head"><div class="dl-step">${s.kicker}</div><h2>${s.title}</h2><p>${s.subtitle}</p></div>
      ${s.above ?? ""}
      <div class="dl-hint"></div>
      <div class="dl-hand"></div>
      ${s.below ?? ""}
    </div>`;
  document.body.appendChild(root);
  const fit = () =>
    root?.style.setProperty("--s", String(Math.min(1, window.innerHeight / 940, window.innerWidth / 1000)));
  fit();
  window.addEventListener("resize", fit);
  const handEl = root.querySelector<HTMLElement>(".dl-hand")!;
  s.cards.forEach((c, i) => {
    const wrap = document.createElement("div");
    wrap.className = "dl-c";
    wrap.dataset.i = String(i);
    wrap.innerHTML = card({ ...c, open: true });
    handEl.appendChild(wrap);
    followPointer(wrap.firstElementChild as HTMLElement);
  });
  const layout = () => {
    ([...handEl.children] as HTMLElement[]).forEach((el, i) => {
      el.style.transform = `translateX(${(i - (s.cards.length - 1) / 2) * (W.hand + W.gap)}px) translateY(${i === focus ? -16 : 0}px)`;
      el.style.zIndex = String(i === focus ? 20 : 10);
      el.classList.toggle("focused", i === focus);
      el.querySelector(".icard")?.classList.toggle("focus", i === focus);
    });
    const pad = padActive();
    root!.querySelector(".dl-hint")!.innerHTML =
      `<b>${s.hint ?? "Click a card to play it"}</b> · ${pad ? "◀ ▶" : "← →"} choose · ${pad ? `${padGlyphs("Space")} plays it` : "Enter plays it"}${s.onBack ? ` · ${pad ? "○" : "Esc"} back` : ""}`;
  };
  layout();
  const after = s.dealAfterMs ?? 0;
  soundTheDeal(s.cards.length, false, after);
  ([...handEl.children] as HTMLElement[]).forEach((el, i) =>
    el.firstElementChild?.animate(
      [
        { transform: "translateY(70vh) rotate(4deg)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: FLY.deal, delay: after + i * FLY.stagger, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" },
    ),
  );
  let gone = false;
  const close = () => {
    if (gone) return;
    gone = true;
    window.removeEventListener("resize", fit);
    closeDeal();
  };
  const play = async (i: number) => {
    if (gone) return;
    focus = i;
    if (s.playable && !s.playable.includes(s.cards[i].pick)) {
      layout();
      handEl.children[i]?.firstElementChild?.animate(
        [
          { transform: "rotate(0)" },
          { transform: "rotate(-2deg)" },
          { transform: "rotate(2deg)" },
          { transform: "rotate(0)" },
        ],
        { duration: 260 },
      );
      return;
    }
    sound("cardPlayed");
    const els = [...handEl.children] as HTMLElement[];
    els.forEach((el, j) =>
      el.firstElementChild!.animate(
        [{ transform: "none" }, { transform: j === i ? "translateY(-110vh) rotate(-6deg)" : "translateY(75vh)" }],
        { duration: j === i ? FLY.up : FLY.lower, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" },
      ),
    );
    await new Promise((r) => setTimeout(r, FLY.up));
    close();
    s.onPlay(s.cards[i].pick);
  };
  root.addEventListener("click", (e) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>(".dl-c");
    if (c) void play(Number(c.dataset.i));
  });
  root.addEventListener("pointerover", (e) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>(".dl-c");
    if (c && Number(c.dataset.i) !== focus) {
      focus = Number(c.dataset.i);
      sound("cardHover");
      layout();
    }
  });
  onKey = (e) => {
    const k = e.key;
    if ((k === "ArrowLeft" || k === "a" || k === "A") && focus > 0) {
      focus--;
      sound("cardHover");
      layout();
    } else if ((k === "ArrowRight" || k === "d" || k === "D") && focus < s.cards.length - 1) {
      focus++;
      sound("cardHover");
      layout();
    } else if ((k === "Enter" || k === " ") && !e.repeat) void play(focus);
    else if ((k === "Backspace" || k === "Escape") && !e.repeat && s.onBack) {
      close();
      s.onBack();
    }
  };
  return close;
}

/**
 * `sound`: pressing it is a moment: this sound, a wave of gold from where it was pressed, and the screen fades into the next.
 * `hover`: played with the usual hover sound when it gets the focus.
 */
export interface TitleButton {
  pick: string;
  label: string;
  note: string;
  sound?: MenuSound;
  hover?: MenuSound;
}

/** Faint glints under the gold, each lit as the wave's edge reaches it from (`ox`, `oy`). */
function sparkle(btn: HTMLElement, ox: number, oy: number, reach: number): void {
  const w = btn.offsetWidth,
    h = btn.offsetHeight;
  for (let i = 0; i < WAVE.glints; i++) {
    const gx = 8 + Math.random() * (w - 16),
      gy = 6 + Math.random() * (h - 12);
    const glint = document.createElement("span");
    glint.className = "tt-glint";
    Object.assign(glint.style, { left: `${gx}px`, top: `${gy}px` });
    btn.appendChild(glint);
    const reached = Math.pow(Math.hypot(gx - ox, gy - oy) / reach, 1.8) * WAVE.fill * 0.7;
    glint.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.3 },
        { opacity: 0, transform: "translate(-50%,-50%) scale(.6)" },
      ],
      {
        duration: WAVE.glint * (0.75 + Math.random() * 0.5),
        delay: reached + Math.random() * 120,
        easing: "ease-out",
        fill: "both",
      },
    );
  }
}

/** Gold spreads from `at` through the button and on across the screen; the `others` fade; then the screen goes. */
async function goldWave(
  screen: HTMLElement,
  btn: HTMLElement,
  at: { x: number; y: number } | null,
  others: string,
): Promise<void> {
  const r = btn.getBoundingClientRect();
  const x = at?.x ?? r.left + r.width / 2,
    y = at?.y ?? r.top + r.height / 2;
  const k = btn.offsetWidth / r.width;
  const fill = document.createElement("span");
  fill.className = "tt-fill";
  const reach = Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y)) * k;
  const d = (2 * reach) / WAVE.solid;
  Object.assign(fill.style, {
    left: `${(x - r.left) * k}px`,
    top: `${(y - r.top) * k}px`,
    width: `${d}px`,
    height: `${d}px`,
  });
  btn.prepend(fill);
  sparkle(btn, (x - r.left) * k, (y - r.top) * k, reach);
  btn.classList.add("pressed");
  const ring = document.createElement("span");
  ring.className = "tt-ring";
  const big = 2 * Math.hypot(window.innerWidth, window.innerHeight);
  Object.assign(ring.style, { left: `${x}px`, top: `${y}px`, width: `${big}px`, height: `${big}px` });
  screen.appendChild(ring);
  fill.animate([{ transform: "translate(-50%,-50%) scale(0)" }, { transform: "translate(-50%,-50%) scale(1)" }], {
    duration: WAVE.fill,
    easing: "cubic-bezier(.2,.7,.3,1)",
    fill: "forwards",
  });
  ring.animate(
    [
      { transform: "translate(-50%,-50%) scale(0)", opacity: 0.9 },
      { opacity: 0.75, offset: 0.45 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
    ],
    { duration: WAVE.ring, easing: "cubic-bezier(.3,.45,.4,1)", fill: "forwards" },
  );
  screen.querySelectorAll<HTMLElement>(others).forEach((el) =>
    el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: WAVE.others,
      delay: WAVE.othersAfter,
      easing: "ease-out",
      fill: "forwards",
    }),
  );
  await new Promise((res) => setTimeout(res, WAVE.hold));
  await screen.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: WAVE.leave,
    easing: "ease-in-out",
    fill: "forwards",
  }).finished;
}

/** The title screen: the name, a line, and a column of buttons (↑ ↓ choose, Enter or a click picks). */
export function openTitleScreen(s: {
  kicker: string;
  title: string;
  subtitle: string;
  buttons: TitleButton[];
  onPick: (pick: string) => void;
}): void {
  closeDeal();
  /** Nothing has the focus until the pointer or a key gives it. */
  let focus = -1;
  root = document.createElement("div");
  root.id = "deal";
  root.className = "title";
  root.innerHTML = `<div class="dl-in">
      <div class="dl-head"><div class="dl-step">${s.kicker}</div><h2>${s.title}</h2><p>${s.subtitle}</p></div>
      <div class="tt-buttons">${s.buttons.map((b, i) => `<button class="tt-btn" data-i="${i}"><b>${b.label}</b><span>${b.note}</span></button>`).join("")}</div>
      <div class="dl-hint"></div>
    </div>`;
  document.body.appendChild(root);
  const fit = () =>
    root?.style.setProperty("--s", String(Math.min(1, window.innerHeight / 860, window.innerWidth / 1000)));
  fit();
  window.addEventListener("resize", fit);
  const btns = [...root.querySelectorAll<HTMLElement>(".tt-btn")];
  const layout = () => {
    btns.forEach((b, i) => b.classList.toggle("focused", i === focus));
    const pad = padActive();
    root!.querySelector(".dl-hint")!.innerHTML =
      `${pad ? "▲ ▼" : "↑ ↓"} choose · ${pad ? padGlyphs("Space") : "Enter"} picks`;
  };
  layout();
  let gone = false;
  const focusOn = (i: number) => {
    if (gone || i === focus) return;
    focus = i;
    sound("hover");
    const extra = s.buttons[i].hover;
    if (extra) sound(extra);
    layout();
  };
  const pick = (i: number, at: { x: number; y: number } | null = null) => {
    if (gone) return;
    gone = true;
    const b = s.buttons[i];
    const screen = root!;
    const leave = () => {
      window.removeEventListener("resize", fit);
      if (root === screen) closeDeal();
      s.onPick(b.pick);
    };
    if (!b.sound) {
      leave();
      return;
    }
    sound(b.sound);
    void goldWave(screen, btns[i], at, ".dl-head, .tt-btn:not(.pressed), .dl-hint").then(leave);
  };
  btns.forEach((b, i) => {
    b.addEventListener("click", (e) => {
      pick(i, e.detail ? { x: e.clientX, y: e.clientY } : null);
    });
    b.addEventListener("pointerenter", () => {
      focusOn(i);
    });
  });
  onKey = (e) => {
    const k = e.key;
    if ((k === "ArrowUp" || k === "w" || k === "W") && focus !== 0) focusOn(Math.max(0, focus - 1));
    else if ((k === "ArrowDown" || k === "s" || k === "S") && focus < btns.length - 1) focusOn(focus + 1);
    else if ((k === "Enter" || k === " ") && !e.repeat) {
      e.preventDefault();
      if (focus < 0) focusOn(0);
      else pick(focus);
    }
  };
}

/**
 * The paper: it spins in from afar until it fills the view, waits to be read, and folds away on Enter or a click,
 * then `onDone`. Columns drop their `.fp-fill` pieces, last first, until they fit. F (R3), a right-click or its tab turns it over. Z, L2 or the wheel zooms in; zoomed, the pointer,
 * the right stick or the arrows move round the page, and Backspace (○) or a click zooms out. E shows the next of
 * `editions`. `foldTo` ends the hint ("start the day", "back to the desk").
 */
export function openFrontPage(s: { editions: string[][]; foldTo: string; onDone: () => void }): void {
  closeDeal();
  root = document.createElement("div");
  root.id = "deal";
  root.className = "paper-screen";
  const pad = padActive();
  root.innerHTML = `<div class="fp-fit"><div class="fp"><div class="fp-side">${s.editions[0][0]}</div><button class="fp-turn" title="Turn it over (F, right-click)"><span class="fa">↻</span><span class="fk">${pad ? "R3" : "F"}</span></button></div><div class="fp-hint"></div></div>`;
  document.body.appendChild(root);
  const screen = root;
  const fitEl = screen.querySelector<HTMLElement>(".fp-fit")!;
  const paper = screen.querySelector<HTMLElement>(".fp")!;
  const side = screen.querySelector<HTMLElement>(".fp-side")!;
  const hint = screen.querySelector<HTMLElement>(".fp-hint")!;
  hint.textContent = `${pad ? "R3" : "F"} turns it over · ${pad ? "L2" : "Z or the wheel"} zooms in · ${pad ? padGlyphs("Space") : "Enter"} or a click: fold it up and ${s.foldTo}`;
  let ready = false,
    gone = false,
    edition = 0,
    showing = 0;
  const fitColumns = () => {
    side.querySelectorAll<HTMLElement>(".fp-col").forEach((c) => {
      let extra: HTMLElement | undefined;
      while (c.scrollHeight > c.clientHeight + 1 && (extra = [...c.querySelectorAll<HTMLElement>(".fp-fill")].pop()))
        extra.remove();
    });
  };
  fitColumns();
  const view = { z: 1, zoomTo: 1, x: 0, y: 0, toX: 0, toY: 0, stickX: 0, stickY: 0 };
  const fitScale = () => Math.min(1, (window.innerHeight - 60) / PAPER.sheetH, (window.innerWidth - 40) / PAPER.sheetW);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const place = () => {
    const k = fitScale() * view.z;
    const reachX = Math.max(0, (PAPER.sheetW * k - window.innerWidth) / 2 + 30);
    const reachY = Math.max(0, (PAPER.sheetH * k - window.innerHeight) / 2 + 30);
    fitEl.style.transform = `translate(${(-view.x * reachX).toFixed(1)}px, ${(-view.y * reachY).toFixed(1)}px) scale(${k.toFixed(4)})`;
  };
  place();
  window.addEventListener("resize", place);
  let last = performance.now();
  const frame = (now: number) => {
    if (root !== screen) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (view.zoomTo > 1 && (view.stickX || view.stickY)) {
      view.toX = clamp(view.toX + view.stickX * PAPER.stickPan * dt * 2);
      view.toY = clamp(view.toY + view.stickY * PAPER.stickPan * dt * 2);
    }
    const t = Math.min(1, dt * PAPER.ease);
    view.z += (view.zoomTo - view.z) * t;
    view.x += (view.toX - view.x) * t;
    view.y += (view.toY - view.y) * t;
    place();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  const zoomed = () => view.zoomTo > 1;
  const zoom = (on: boolean, at: { x: number; y: number } | null = null) => {
    if (!ready || on === zoomed()) return;
    view.zoomTo = on ? PAPER.zoom : 1;
    if (on && at) {
      view.toX = clamp((at.x / window.innerWidth) * 2 - 1);
      view.toY = clamp((at.y / window.innerHeight) * 2 - 1);
    }
    if (!on) {
      view.toX = 0;
      view.toY = 0;
    }
    paper.classList.toggle("zoomed", on);
    hint.classList.toggle("shown", !on);
    sound("pageTurn");
  };
  onStick = (x, y) => {
    if (!zoomed()) return false;
    view.stickX = x;
    view.stickY = y;
    return true;
  };
  sound("paperOpen");
  const flyIn = paper.animate(
    [
      { transform: "translateY(-30vh) scale(.04) rotate(-540deg)", opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: "scale(1.03) rotate(-1deg)", offset: 0.85 },
      { transform: "scale(1) rotate(-1.5deg)", opacity: 1 },
    ],
    { duration: PAPER.in, easing: "cubic-bezier(.2,.7,.25,1)", fill: "both" },
  );
  void flyIn.finished.then(() => {
    flyIn.cancel();
    followPointer(paper);
    ready = true;
    hint.classList.add("shown");
  });
  const swap = async (next: () => void) => {
    if (!ready || gone) return;
    ready = false;
    sound("pageTurn");
    await paper.animate([{ transform: "rotate(-1.5deg) scaleX(1)" }, { transform: "rotate(-1.5deg) scaleX(0)" }], {
      duration: PAPER.turn,
      easing: "ease-in",
    }).finished;
    next();
    side.innerHTML = s.editions[edition][showing];
    paper.classList.toggle("back", showing > 0);
    fitColumns();
    await paper.animate([{ transform: "rotate(-1.5deg) scaleX(0)" }, { transform: "rotate(-1.5deg) scaleX(1)" }], {
      duration: PAPER.turn,
      easing: "ease-out",
    }).finished;
    ready = true;
  };
  const turnOver = () =>
    swap(() => {
      showing = (showing + 1) % s.editions[edition].length;
    });
  const nextEdition = () =>
    swap(() => {
      edition = (edition + 1) % s.editions.length;
      showing = 0;
    });
  const fold = async () => {
    if (!ready || gone) return;
    gone = true;
    onStick = null;
    sound("paperClose");
    hint.classList.remove("shown");
    await paper.animate(
      [
        { transform: "scale(1) rotate(-1.5deg)", opacity: 1 },
        { transform: "translateY(20vh) scale(.6) rotate(4deg)", opacity: 0 },
      ],
      { duration: PAPER.out, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" },
    ).finished;
    await screen.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: PAPER.fade,
      easing: "ease-out",
      fill: "forwards",
    }).finished;
    window.removeEventListener("resize", place);
    if (root === screen) closeDeal();
    s.onDone();
  };
  screen.querySelector(".fp-turn")!.addEventListener("click", (e) => {
    e.stopPropagation();
    void turnOver();
  });
  screen.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    void turnOver();
  });
  screen.addEventListener("click", () => {
    if (zoomed()) zoom(false);
    else void fold();
  });
  screen.addEventListener("pointermove", (e) => {
    if (!zoomed() || !e.isTrusted) return;
    view.toX = clamp((e.clientX / window.innerWidth) * 2.4 - 1.2);
    view.toY = clamp((e.clientY / window.innerHeight) * 2.4 - 1.2);
  });
  screen.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(e.deltaY < 0, { x: e.clientX, y: e.clientY });
    },
    { passive: false },
  );
  const nudge = (dx: number, dy: number) => {
    view.toX = clamp(view.toX + dx * PAPER.keyPan);
    view.toY = clamp(view.toY + dy * PAPER.keyPan);
  };
  onKey = (e) => {
    const k = e.key;
    if (zoomed()) {
      if (k === "ArrowLeft" || k === "a" || k === "A") {
        nudge(-1, 0);
        return;
      }
      if (k === "ArrowRight" || k === "d" || k === "D") {
        nudge(1, 0);
        return;
      }
      if (k === "ArrowUp" || k === "w" || k === "W") {
        nudge(0, -1);
        return;
      }
      if (k === "ArrowDown" || k === "s" || k === "S") {
        nudge(0, 1);
        return;
      }
    }
    if (e.repeat) return;
    if (k === "f" || k === "F") void turnOver();
    else if (k === "e" || k === "E") void nextEdition();
    else if (k === "z" || k === "Z" || k === "PageUp") zoom(!zoomed());
    else if (k === "PageDown") zoom(false);
    else if (zoomed() && (k === "Backspace" || k === "Escape")) {
      e.preventDefault();
      zoom(false);
    } else if (["Enter", " ", "Escape", "Backspace"].includes(k)) {
      e.preventDefault();
      void fold();
    }
  };
}

/**
 * Before the title: the name and "press any key". That first press is what lets the browser play sound, so the
 * screen waits for `ready` (the title's sounds decoded) before it fades into `onGo`.
 */
/** `note`: a few paragraphs under the name, a letter to whoever is playing (a line break inside one keeps its line). */
export function openPressAnyKey(s: {
  kicker: string;
  title: string;
  note?: string[];
  ready: () => Promise<void>;
  onGo: () => void;
}): void {
  closeDeal();
  root = document.createElement("div");
  root.id = "deal";
  root.className = "title";
  root.innerHTML = `<div class="dl-in">
      <div class="dl-head"><div class="dl-step">${s.kicker}</div><h2>${s.title}</h2></div>
      ${s.note ? `<div class="pk-note">${s.note.map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("")}</div>` : ""}
      <div class="pk-prompt"></div>
    </div>`;
  document.body.appendChild(root);
  const screen = root;
  const fit = () => {
    screen.style.setProperty("--s", String(Math.min(1, window.innerHeight / 860, window.innerWidth / 1000)));
  };
  fit();
  window.addEventListener("resize", fit);
  const prompt = screen.querySelector<HTMLElement>(".pk-prompt")!;
  prompt.textContent = padActive() ? "Press any button" : "Press any key";
  let gone = false;
  const go = async () => {
    if (gone) return;
    gone = true;
    prompt.classList.add("pressed");
    await Promise.all([s.ready(), new Promise((r) => setTimeout(r, PRESS.ack))]);
    await screen.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: PRESS.leave,
      easing: "ease-in-out",
      fill: "forwards",
    }).finished;
    window.removeEventListener("resize", fit);
    if (root === screen) closeDeal();
    s.onGo();
  };
  screen.addEventListener("pointerdown", () => void go());
  onKey = (e) => {
    if (!e.repeat) void go();
  };
}

function closeDeal(): void {
  hushTheDeal();
  root?.remove();
  root = null;
  onKey = null;
  onStick = null;
}
