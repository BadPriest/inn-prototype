// The faces of the location cards, dealt when a save starts (deal.ts).

const SEASONS = [
  ["spring", "🌱"],
  ["summer", "☀️"],
  ["autumn", "🍂"],
  ["winter", "❄️"],
] as const;
/** The year as a bar: each season as long as its days. */
export const yearBar = (days: number[]): string =>
  `<div class="yearbar">${SEASONS.map(
    ([id, ic], i) =>
      `<span class="ys ys-${id}" style="flex:${days[i]}" title="${id}: ${days[i]} days"><i>${ic}</i>${days[i]}</span>`,
  ).join("")}</div>`;
const dots = (v: number, max: number): string => {
  const n = Math.max(1, Math.min(4, Math.round((v / max) * 4)));
  return `${"●".repeat(n)}<span class="off">${"●".repeat(4 - n)}</span>`;
};
/** Passing trade, and how much the rain drives in. */
export const meters = (traffic: number, shelter: number): string =>
  `<div class="meters"><span>👣 passers-by <b>${dots(traffic, 1.3)}</b></span><span>☔ rain brings in <b>${dots(shelter, 1.5)}</b></span></div>`;

/** The back of a card: what it is, then a little of what it's like. */
export const backHtml = (icon: string, name: string, blurb: string, back: string): string =>
  `<p class="place-back"><b>${icon} ${name}.</b> ${blurb}</p>${back ? `<p class="place-flav">${back}</p>` : ""}`;
