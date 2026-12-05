// A piece's whole name on the map (inn#120): wrapped and shrunk to fit over the piece, never cut short.

const MOST_LINES = 3;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draw `text` centred on (x, y), as large as fits `maxW` (from `ts * 0.3` down to `ts * 0.19`), wrapped onto up to three lines. */
export function drawName(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  ts: number,
  color = "#f3e6d0",
): void {
  let size = Math.floor(ts * 0.3),
    lines: string[] = [];
  for (; size >= Math.floor(ts * 0.19); size--) {
    ctx.font = `${size}px system-ui, sans-serif`;
    lines = wrap(ctx, text, maxW);
    if (lines.length <= MOST_LINES && lines.every((l) => ctx.measureText(l).width <= maxW)) break;
  }
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lh = size * 1.1,
    top = y - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillText(l, x + 1, top + i * lh + 1);
    ctx.fillStyle = color;
    ctx.fillText(l, x, top + i * lh);
  });
  ctx.restore();
}
