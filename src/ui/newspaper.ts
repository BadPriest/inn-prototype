// The morning paper: a landscape broadsheet read at the desk, and on the first morning before the day starts. The
// front carries the news (on day one, the inn's opening); the back the day's weather and the standing columns.

import type { Game } from "../game.js";
import { longDate } from "../calendar.js";
import {
  INNS,
  NEWS_STORIES,
  PAPER_PIECES,
  WEATHER,
  lineText,
  type PaperLetter,
  type PaperLine,
  type PaperPiece,
} from "../data.js";
import { paperWeather, printPieces, type Outlook, type Sky } from "../newspaper.js";
import { openFrontPage } from "./deal.js";

/** The paper's name, after the place: The Town Courier, The Dockside Courier. */
const paperTitle = (g: Game) => `The ${g.loc.name === "Town centre" ? "Town" : g.loc.name} Courier`;
const DISCLAIMER = "The day's weather, as best we can tell. Forecasts may be wrong.";

const SKY_WORD: Record<Sky, string> = {
  clear: "Fine",
  fair: "Fair",
  grey: "Grey",
  rain: "Rain",
  snow: "Snow",
  storm: "Storms",
  blizzard: "Blizzard",
};
const PART_NAME: Record<string, string> = {
  morning: "Morning",
  midday: "Midday",
  afternoon: "Afternoon",
  evening: "Evening",
};
const SKY_WEIGHT: Sky[] = ["clear", "fair", "grey", "rain", "snow", "storm", "blizzard"];

const CLOUD = `<path d="M9 28a6 6 0 0 1 1.5-11.8 8.5 8.5 0 0 1 16-2.2 6.5 6.5 0 0 1 4.5 14z" fill="#efe4c6"/>`;
const CLOUD_HIGH = `<path d="M9 22a6 6 0 0 1 1.5-11.8 8.5 8.5 0 0 1 16-2.2 6.5 6.5 0 0 1 4.5 14z" fill="#efe4c6"/>`;
const SUN = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}"/>${[0, 45, 90, 135, 180, 225, 270, 315]
    .map((a) => {
      const c = Math.cos((a * Math.PI) / 180),
        s = Math.sin((a * Math.PI) / 180);
      return `<line x1="${(x + c * (r + 2.5)).toFixed(1)}" y1="${(y + s * (r + 2.5)).toFixed(1)}" x2="${(x + c * (r + 6)).toFixed(1)}" y2="${(y + s * (r + 6)).toFixed(1)}"/>`;
    })
    .join("")}`;
const DROPS = `<line x1="13" y1="27" x2="10" y2="34"/><line x1="20" y1="27" x2="17" y2="34"/><line x1="27" y1="27" x2="24" y2="34"/>`;
const FLAKES = [
  [12, 30],
  [20, 33],
  [28, 30],
]
  .map(
    ([x, y]) =>
      `<path d="M${x - 2.5} ${y}h5M${x} ${y - 2.5}v5M${x - 1.8} ${y - 1.8}l3.6 3.6M${x + 1.8} ${y - 1.8}l-3.6 3.6"/>`,
  )
  .join("");
const BOLT = `<path d="M21 23l-4 6h4l-3 6 7-8h-4l3-4z" fill="#2b2117"/>`;
const SKY_ART: Record<Sky, string> = {
  clear: SUN(20, 20, 7),
  fair: `${SUN(14, 13, 5)}${CLOUD}`,
  grey: `<path d="M14 18a5 5 0 0 1 1-9.8 7 7 0 0 1 13-1.6 5 5 0 0 1 3.5 11.4z" fill="#d8c9a4"/>${CLOUD}`,
  rain: `${CLOUD_HIGH}${DROPS}`,
  snow: `${CLOUD_HIGH}${FLAKES}`,
  storm: `${CLOUD_HIGH.replace("#efe4c6", "#bfae88")}${BOLT}<line x1="11" y1="26" x2="8" y2="33"/><line x1="31" y1="26" x2="28" y2="33"/>`,
  blizzard: `${CLOUD_HIGH.replace("#efe4c6", "#bfae88")}${FLAKES}<path d="M4 25h8M30 24h7M2 36h9"/>`,
};
/** A woodcut-style glyph for the sky: ink lines on the paper, no colour. */
const skyGlyph = (sky: Sky, cls = "") =>
  `<svg class="fp-glyph ${cls}" viewBox="0 0 40 40" fill="none" stroke="#2b2117" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${SKY_WORD[sky]}">${SKY_ART[sky]}</svg>`;

/** A placeholder where a woodcut will go: a hatched block with a line saying what it shows. */
const woodcut = (what: string, cls = "") =>
  `<figure class="fp-cut ${cls}"><div class="fp-cut-art"><span>${what}</span></div></figure>`;

const byHead = (p: PaperPiece) => ({ key: p.head, tags: p });
const byLetter = (p: PaperLetter) => ({ key: p.body, tags: p });
const byLine = (p: PaperLine) => ({ key: lineText(p), tags: typeof p === "string" ? {} : p });

/** Today's pieces from a standing column (newspaper.ts printPieces). */
const pieces = (g: Game, pool: readonly PaperPiece[], count: number) =>
  printPieces(g, paperWeather(g.paper?.outlook), pool, g.day, count, byHead);
const lines = (g: Game, pool: readonly PaperLine[], turn: number, count: number) =>
  printPieces(g, paperWeather(g.paper?.outlook), pool, turn, count, byLine).map(lineText);

interface Story {
  head: string;
  body?: string;
  line: string;
}
function stories(g: Game): Story[] {
  return g.paper!.news.map((line) => {
    const s = NEWS_STORIES[line];
    return s ? { head: s.head ?? line, body: s.body, line } : { head: line, line };
  });
}

const article = (s: {
  head: string;
  body: string[];
  level: 1 | 2 | 3;
  kicker?: string;
  deck?: string;
  cut?: string;
  cap?: boolean;
}) =>
  `<article class="fp-art l${s.level}${s.cap ? " cap" : ""}">${s.kicker ? `<div class="fp-kick">${s.kicker}</div>` : ""}<h3>${s.head}</h3>${s.deck ? `<p class="fp-deck">${s.deck}</p>` : ""}${s.cut ?? ""}<div class="fp-body">${s.body.map((p) => `<p>${p}</p>`).join("")}</div></article>`;
const story = (s: Story, level: 2 | 3, cap = false) =>
  article({ head: s.head, body: s.body ? [s.body] : [], level, cap });
const section = (name: string) => `<h4 class="fp-sec">${name}</h4>`;
const ORNAMENT = `<div class="fp-orn">❦</div>`;
const briefs = (ss: Story[]) =>
  ss.length ? `${section("In brief")}<ul class="fp-briefs">${ss.map((s) => `<li>${s.line}</li>`).join("")}</ul>` : "";
/** A piece the page can do without: dropped when its column runs out of room. */
const fill = (html: string) => `<div class="fp-fill">${html}</div>`;
const col = (html: string, span = 1) => `<div class="fp-col${span > 1 ? ` span${span}` : ""}">${html}</div>`;

/** The sky most worth a glance today: the wettest or wildest part of the day. */
function daySky(outlook: Outlook[]): Sky {
  return outlook.reduce<Sky>((a, o) => (SKY_WEIGHT.indexOf(o.sky) > SKY_WEIGHT.indexOf(a) ? o.sky : a), "clear");
}
const firstSentence = (s: string) => s.replace(/^(.*?[.!?])\s.*$/, "$1");

/** The masthead's left ear: today's weather in a line, always in the same place. */
function weatherEar(g: Game): string {
  const p = g.paper!;
  return `<div class="fp-ear">${p.outlook?.length ? skyGlyph(daySky(p.outlook), "ear") : ""}<div><b>Today's weather</b>${firstSentence(p.forecast)}<i>${DISCLAIMER} Full forecast overleaf.</i></div></div>`;
}

/** The back's almanac band: each part of the day with its woodcut, sky and warmth, then the forecast in words. */
function weatherBand(g: Game): string {
  const p = g.paper!;
  const parts = (p.outlook ?? [])
    .map(
      (o) =>
        `<div class="fp-part"><span class="pn">${PART_NAME[o.part] ?? o.part}</span>${skyGlyph(o.sky)}<span class="sk">${SKY_WORD[o.sky]}</span><span class="tp">${WEATHER.temperature.steps[o.temp]?.name ?? ""}</span></div>`,
    )
    .join("");
  return `<section class="fp-weather"><div class="fp-wtext">${section("The Day's Weather")}<p>${p.forecast}</p><p class="fp-disc">${DISCLAIMER}</p></div>${parts ? `<div class="fp-parts">${parts}</div>` : ""}</section>`;
}

function front(g: Game, body: string): string {
  return `<header class="fp-top">${weatherEar(g)}<div class="fp-mast">${paperTitle(g)}</div><div class="fp-ear right"><div><b>Est. 1838</b>All the news of the town, and some of the gossip.</div></div></header>
    <div class="fp-line"><span>No. ${g.day}</span><span>${longDate(g.date)}</span><span>One penny</span></div>
    <div class="fp-grid">${body}</div>`;
}

/** The back: a running header, the weather, then whatever news the front had no room for and the standing columns. */
function back(g: Game, rest: Story[]): string {
  const [hearth] = pieces(g, PAPER_PIECES.hearth, 1);
  const letters = printPieces(g, paperWeather(g.paper?.outlook), PAPER_PIECES.letters, g.day, 2, byLetter);
  const ads = lines(g, PAPER_PIECES.classifieds, g.day, 4);
  const [trade] = pieces(g, PAPER_PIECES.trade, 1);
  const [almanac] = lines(g, PAPER_PIECES.almanac[g.date.season], g.date.dayOfSeason, 1);
  const [, notice] = lines(g, PAPER_PIECES.notices, g.day, 2);
  const first =
    (rest.length ? section("Around Town") + rest.map((s) => story(s, 3)).join("") : "") +
    (notice
      ? fill(`${(rest.length ? ORNAMENT : "") + section("Town Notices")}<ul class="fp-briefs"><li>${notice}</li></ul>`)
      : "");
  return `<header class="fp-run"><span>${paperTitle(g)}</span><span>${longDate(g.date)}</span><span>Page 2</span></header>
    ${weatherBand(g)}
    <div class="fp-grid">
      ${col(first + fill(`${ORNAMENT + section("The Almanac")}<p class="fp-alm">${almanac}</p>`))}
      ${col(
        section("The Hearth & Table") +
          article({
            head: hearth.head,
            body: hearth.body,
            level: 2,
            cut: woodcut("A cook at the hearth", "small"),
            cap: true,
          }) +
          section("Trade & Commerce") +
          article({ head: trade.head, body: trade.body, level: 3 }),
      )}
      ${col(
        `${
          section("Letters to the Editor") +
          letters
            .map((l, i) =>
              (i ? fill : (h: string) => h)(
                `<blockquote class="fp-letter">${l.body}<cite>${l.from}</cite></blockquote>`,
              ),
            )
            .join("") +
          section("The Classifieds")
        }<div class="fp-ads">${ads.map((a, i) => (i < 3 ? `<p>${a}</p>` : fill(`<p>${a}</p>`))).join("")}</div>`,
      )}
    </div>`;
}

function frontNotice(g: Game): string {
  const [notice] = lines(g, PAPER_PIECES.notices, g.day, 2);
  return notice ? `<div class="fp-notice plain"><b>Town notices</b>${notice}</div>` : "";
}

/** Day one: the inn's opening across two columns, the town's news beside it; with `guided`, a notice pointing to the Today list. */
function openingEdition(g: Game, guided: boolean): string[] {
  const inn = INNS.find((i) => i.id === g.inn) ?? INNS[0];
  const ss = stories(g);
  const told = ss.filter((s) => s.body);
  const lead = article({
    kicker: "Local affairs",
    head: `A new tavern opens ${g.loc.at}`,
    level: 1,
    cap: true,
    deck: "The doors open this morning under a new keeper; the fire is laid and the ale is tapped.",
    cut: woodcut("The tavern, its door open", "wide"),
    body: [
      inn.blurb,
      "The house has been shut some while. Neighbours report the shutters down, the floor swept and a pot already on the hob.",
      "Those who remember the place in its better days speak of a warm room, an honest measure and a cook who would not be hurried. We wish the new keeper well, and expect to be served before long.",
    ],
  });
  const notice = guided
    ? `<div class="fp-notice"><b>Notice to the new keeper</b><p>Today's work is pinned up on the left, under <b>Today</b>. Take it one step at a time; each step done puts a little coin in the purse.</p></div>`
    : "";
  const side = told.slice(0, 2);
  const [town] = pieces(g, PAPER_PIECES.town, 3);
  const frontPage = front(
    g,
    col(lead + notice, 2) +
      col(
        section("Around Town") +
          side.map((s) => story(s, 3)).join("") +
          briefs(ss.filter((s) => !s.body)) +
          frontNotice(g) +
          (town ? fill(article({ ...town, level: 3 })) : ""),
      ),
  );
  return [frontPage, back(g, told.slice(2))];
}

/** An ordinary day: the town's news in modest headlines of the same weight, nothing shouted; standing town pieces fill a thin day. */
function quietEdition(g: Game): string[] {
  const ss = stories(g);
  const told = ss.filter((s) => s.body);
  const [a, b, c, ...rest] = told;
  const [firstTown = "", secondTown = "", thirdTown = ""] = pieces(g, PAPER_PIECES.town, 3).map((piece) =>
    article({ ...piece, level: 3 }),
  );
  const body =
    col(
      section("Around Town") +
        (a ? story(a, 2, true) : "") +
        woodcut("The square on a quiet morning", "small") +
        firstTown,
    ) +
    col((b ? story(b, 2) : "") + frontNotice(g) + secondTown) +
    col((c ? story(c, 2) : "") + briefs(ss.filter((s) => !s.body)) + ORNAMENT + thirdTown);
  return [front(g, body), back(g, rest)];
}

/**
 * Read the day's paper (marking it read). The clock stops while it's open. On day one it's the opening edition;
 * E switches between the opening and the ordinary edition, to compare them.
 */
export function openNewspaper(g: Game, s: { guided?: boolean; foldTo?: string; onDone?: () => void } = {}): void {
  const p = g.paper;
  if (!p) return;
  p.read = true;
  const held = g.modal;
  g.modal = true;
  const editions = [quietEdition(g), openingEdition(g, !!s.guided)];
  if (g.day === 1) editions.reverse();
  openFrontPage({
    editions,
    foldTo: s.foldTo ?? "go back to the desk",
    onDone: () => {
      g.modal = held;
      (s.onDone ?? (() => {}))();
    },
  });
}
