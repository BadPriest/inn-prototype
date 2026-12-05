// The morning paper: a forecast and town news, read at the desk.
//
// The forecast is made by quietly running the day's weather ahead once and describing it. The real
// day rolls its own, so the forecast is a likely future, and sometimes wrong. Town news comes from
// NEWS in data.ts: market day, the calendar season, last night's weather, and a little gossip.

import { pick } from "./core.js";
import {
  NEWS,
  NEWS_STORIES,
  PAPER_TUNING,
  TUNING,
  WEATHER,
  timeOfDayAt,
  type PaperTags,
  type PaperWeather,
  type TimeOfDay,
} from "./data.js";
import type { Game } from "./game.js";
import { foresee } from "./weather.js";
import { roadsNews } from "./roads.js";

/** How a part of the day is forecast to look: the sky's look, the paper's woodcut for it. */
export type Sky = "clear" | "fair" | "grey" | "rain" | "snow" | "storm" | "blizzard";
/** One part of the day in the forecast: its sky and its temperature step (WEATHER.temperature.steps). */
export interface Outlook {
  part: TimeOfDay;
  sky: Sky;
  temp: number;
}

export interface Paper {
  day: number;
  forecast: string;
  outlook?: Outlook[];
  news: string[];
  read: boolean;
}

const PARTS: { id: TimeOfDay; name: string }[] = [
  { id: "morning", name: "in the morning" },
  { id: "midday", name: "around midday" },
  { id: "afternoon", name: "in the afternoon" },
  { id: "evening", name: "in the evening" },
  { id: "night", name: "overnight" },
];

/** "Rain in the afternoon and evening, heavy at times. Cold first thing, mild by the afternoon." from a run of the day's weather. */
function describe(g: Game, outlook: Outlook[]): string {
  const temp = { morning: -1, afternoon: -1 };
  const sky = describeSky(g, temp, outlook);
  const name = (i: number) => WEATHER.temperature.steps[i].name;
  if (temp.morning === temp.afternoon) return `${sky} ${name(temp.morning)} all day.`;
  return `${sky} ${name(temp.morning)} morning, ${name(temp.afternoon).toLowerCase()} by the afternoon.`;
}

function describeSky(g: Game, temp: { morning: number; afternoon: number }, outlook: Outlook[]): string {
  const parts = new Map<
    TimeOfDay,
    { n: number; rain: number; snow: number; storm: number; clear: number; grey: number; temp: number }
  >();
  let snowy = 0,
    rainy = 0;
  foresee(g, TUNING.dayLengthMinutes, (minute, w) => {
    const hour = Math.floor((TUNING.dayStartHour * 60 + minute) / 60) % 24;
    if (temp.morning < 0) temp.morning = w.tempStep;
    if (hour >= 13 && hour < 17) temp.afternoon = Math.max(temp.afternoon, w.tempStep);
    const tod = timeOfDayAt(hour);
    const p = parts.get(tod) ?? { n: 0, rain: 0, snow: 0, storm: 0, clear: 0, grey: 0, temp: 0 };
    p.n++;
    p.temp += w.tempStep;
    if (w.sky === "rain") {
      p.rain++;
      if (w.snow) {
        snowy++;
        p.snow++;
      } else rainy++;
    }
    if (w.band === "storm") p.storm++;
    if (w.sky === "clear") p.clear++;
    if (w.sky === "overcast") p.grey++;
    parts.set(tod, p);
  });
  for (const part of PARTS) {
    const x = parts.get(part.id);
    if (!x || part.id === "night") continue;
    const snow = x.snow * 2 > x.rain;
    const sky: Sky =
      x.storm / x.n > 0.2
        ? snow
          ? "blizzard"
          : "storm"
        : x.rain / x.n > 0.35
          ? snow
            ? "snow"
            : "rain"
          : x.clear / x.n > 0.5
            ? "clear"
            : x.grey / x.n > 0.5
              ? "grey"
              : "fair";
    outlook.push({ part: part.id, sky, temp: Math.round(x.temp / x.n) });
  }
  const wet = PARTS.filter((p) => {
    const x = parts.get(p.id);
    return x && x.rain / x.n > 0.35;
  });
  const stormy = PARTS.filter((p) => {
    const x = parts.get(p.id);
    return x && x.storm / x.n > 0.2;
  });
  const list = (ps: typeof PARTS) =>
    ps.length === 1
      ? ps[0].name
      : `${ps
          .slice(0, -1)
          .map((p) => p.name)
          .join(", ")} and ${ps[ps.length - 1].name}`;
  if (snowy > rainy) {
    if (stormy.length)
      return `A blizzard likely ${list(stormy)}, ${wet.length > 2 ? "with snow on and off most of the day" : "and snow around it"}.`;
    if (wet.length >= 4) return pick(["Snow for most of the day.", "A snowy day, start to finish."]);
    if (wet.length) return `Snow ${list(wet)}${wet.length === 1 ? ", dry otherwise" : ""}.`;
  }
  if (stormy.length)
    return `Storms likely ${list(stormy)}, ${wet.length > 2 ? "with rain on and off most of the day" : "and rain around them"}.`;
  if (wet.length >= 4) return pick(["Rain for most of the day.", "A wet day, start to finish."]);
  if (wet.length) return `Rain ${list(wet)}${wet.length === 1 ? ", dry otherwise" : ""}.`;
  const all = [...parts.values()].reduce(
    (a, p) => ({ n: a.n + p.n, clear: a.clear + p.clear, grey: a.grey + p.grey }),
    { n: 0, clear: 0, grey: 0 },
  );
  if (all.clear / all.n > 0.5)
    return pick(["Fine and dry, sun for much of the day.", "Clear skies, by the look of it."]);
  if (all.grey / all.n > 0.5) return pick(["Grey and dry.", "Overcast, but the rain should hold off."]);
  return pick(["Cloud and sun by turns; dry.", "Changeable, but dry."]);
}

/** Is today market day where the inn stands? */
export function marketDay(g: Game): boolean {
  return !!g.loc.marketDay && g.date.weekday === g.loc.marketDay;
}

/** Take the next batch in print order, wrapping when the pool runs out. */
function rotatePaperPieces<T>(pool: readonly T[], day: number, limit: number): T[] {
  const count = Math.min(limit, pool.length);
  const start = (day - 1) * count;
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length]);
}

const tempStep = (id: string) => WEATHER.temperature.steps.findIndex((s) => s.id === id);

/** The weather words today's forecast answers to, for pieces that wait on the weather (`when`). */
export function paperWeather(outlook: readonly Outlook[] = []): PaperWeather[] {
  const words = new Set<PaperWeather>();
  for (const o of outlook) {
    if (o.sky === "rain" || o.sky === "storm") words.add("rain");
    if (o.sky === "snow" || o.sky === "blizzard") words.add("snow");
    if (o.temp >= tempStep("warm")) words.add("hot");
    if (o.temp <= tempStep("cold")) words.add("cold");
  }
  return [...words];
}

/**
 * The day's pieces from a pool, in print order. Pieces for other places are left out. A piece that waits on the
 * weather is held back until a day the forecast brings it, leads its column that day, and rests a season before it
 * can lead again.
 */
export function printPieces<T>(
  g: Game,
  weather: readonly PaperWeather[],
  pool: readonly T[],
  turn: number,
  count: number,
  read: (piece: T) => { key: string; tags: PaperTags },
): T[] {
  const here = pool.filter((p) => read(p).tags.where?.includes(g.loc.id) ?? true);
  const ordinary = rotatePaperPieces(
    here.filter((p) => !read(p).tags.when),
    turn,
    count,
  );
  const rested = (key: string) => {
    const last = g.paperPrinted[key];
    return last === undefined || last === g.day || g.day - last >= PAPER_TUNING.weatherRestDays;
  };
  const due = here.filter((p) => read(p).tags.when?.some((w) => weather.includes(w)) && rested(read(p).key));
  const lead = due.find((p) => g.paperPrinted[read(p).key] === g.day) ?? due[0];
  if (!lead) return ordinary;
  g.paperPrinted[read(lead).key] = g.day;
  return [lead, ...ordinary].slice(0, Math.max(count, 1));
}

const newsTags = (line: string) => ({ key: line, tags: NEWS_STORIES[line] ?? {} });

/** Each morning: a fresh paper. */
export function deliverPaper(g: Game, stormLastNight: boolean): void {
  const news: string[] = [];
  if (marketDay(g)) news.push(NEWS.market);
  else if (g.day === 1 && g.loc.marketDay) news.push(NEWS.marketSoon.replace("{day}", g.loc.marketDay));
  const roads = roadsNews(g);
  if (roads) news.push(roads);
  const outlook: Outlook[] = [];
  const forecast = describe(g, outlook);
  const weather = paperWeather(outlook);
  if (stormLastNight) news.push(...printPieces(g, weather, NEWS.afterStorm, g.day, 1, newsTags));
  news.push(...printPieces(g, weather, NEWS.seasons[g.date.season], g.date.dayOfSeason, 1, newsTags));
  news.push(...printPieces(g, weather, NEWS.gossip, g.day, 2, newsTags));
  g.paper = { day: g.day, forecast, outlook, news, read: false };
}
