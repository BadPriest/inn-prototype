// Convert a sound file to .opus the way the game's files are made, and report what matters about it.
//
//   node prepare-sound.mjs <input> <output.opus> --kind cue|sfx|loop|record|bgm [--soft | --attack ms] [--lowpass Hz] [--variants N]
//   node prepare-sound.mjs <input> --info          (report only, no conversion)
//
// The standard treatment (the same for every file, so nothing needs tweaking by hand afterwards):
//   cue, sfx  silence before the sound is cut; a short fade in (5 ms, against clicks; --soft: 30 ms, a swell; --attack ms: longer, for a sound that should rise in)
//             and a fade to silence over the last 300 ms (at most a quarter of the sound)
//   all but record and bgm: the level is set so the audible part sits at the engine's target loudness
//             (SOUND_TUNING.targetLoudness), its peak at most -1 dB: the engine's evening-out then does almost
//             nothing, and the SOUNDS volume is the mix level alone
//   --lowpass Hz   takes the edge off a knocking or bright sound
//   --variants N   N files: the source and N-1 made from it (pitch and tone shifted a little), named -2, -3, ...
// The source is kept in assets/sounds/originals/<folder>/ (not packed, not committed), always as .opus: an opus
// source is moved there when it sits in assets/ (copied otherwise); any other format is kept as a 256 kbps opus
// (no audible loss), so every sound file in the project is .opus.
//
// Kinds (bitrates match the existing files: ~160k stereo for effects, ~56k mono for gramophone copies):
//   cue, sfx, loop  48 kHz, 160 kbps (stereo) / 96 kbps (mono source), channels as the source
//   record          48 kHz, 64 kbps mono: the gramophone narrows it to a horn's band anyway
//   bgm             48 kHz, 112 kbps stereo: background music is heard clean
//
// Report: duration, channels, peak and mean level, silence at the start and end (a cue with a gap
// before it lands late; a loop with silence at either end gaps when it repeats), file size, and how much
// it adds to standalone.html (base64, about 4/3 of the file).

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync, mkdirSync, copyFileSync, renameSync, unlinkSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

function findTool(name) {
  const exe = process.platform === "win32" ? `${name}.exe` : name;
  if (spawnSync(name, ["-version"], { stdio: "ignore" }).status === 0) return name;
  // winget installs Gyan.FFmpeg under LocalAppData without always putting it on PATH for open shells.
  const pkgs = join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WinGet", "Packages");
  if (existsSync(pkgs)) {
    for (const pkg of readdirSync(pkgs).filter((d) => d.toLowerCase().includes("ffmpeg"))) {
      for (const sub of readdirSync(join(pkgs, pkg))) {
        const p = join(pkgs, pkg, sub, "bin", exe);
        if (existsSync(p)) return p;
      }
    }
  }
  console.error(`${name} not found. Install it: winget install --id Gyan.FFmpeg -e`);
  process.exit(2);
}

const args = process.argv.slice(2);
const flag = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const infoOnly = args.includes("--info");
const kind = flag("--kind");
const VALUED = ["--kind", "--lowpass", "--variants", "--attack"];
const positional = args.filter((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1] ?? ""));
let [input, output] = positional;
if (!input || (!infoOnly && (!output || !kind))) {
  console.error(
    "usage: node prepare-sound.mjs <input> <output.opus> --kind cue|sfx|loop|record|bgm\n       node prepare-sound.mjs <input> --info",
  );
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`not found: ${input}`);
  process.exit(1);
}

const ffmpeg = findTool("ffmpeg");
const ffprobe = findTool("ffprobe");

function probe(file) {
  const out = execFileSync(
    ffprobe,
    [
      "-v",
      "error",
      "-select_streams",
      "a:0",
      "-show_entries",
      "stream=channels,sample_rate:format=duration",
      "-of",
      "json",
      file,
    ],
    { encoding: "utf8" },
  );
  const j = JSON.parse(out);
  return {
    channels: j.streams?.[0]?.channels ?? 0,
    rate: Number(j.streams?.[0]?.sample_rate ?? 0),
    duration: Number(j.format?.duration ?? 0),
  };
}

function levels(file, duration) {
  const run = (af) =>
    spawnSync(ffmpeg, ["-hide_banner", "-nostats", "-i", file, "-af", af, "-f", "null", "-"], { encoding: "utf8" })
      .stderr ?? "";
  const vol = run("volumedetect");
  const num = (re, text) => {
    const m = text.match(re);
    return m ? Number(m[1]) : null;
  };
  const peak = num(/max_volume: (-?[\d.]+) dB/, vol);
  // "Silence" is 40 dB under this file's own peak, so a quiet ambience isn't mistaken for silence.
  const floor = Math.max(-70, (peak ?? -10) - 40);
  const log = run(`silencedetect=noise=${floor}dB:d=0.05`);
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const lead = starts.length && starts[0] < 0.01 ? (ends[0] ?? duration) : 0;
  const lastStart = starts.length ? starts[starts.length - 1] : null;
  const tail = lastStart !== null && ends.length < starts.length ? duration - lastStart : 0;
  return { peak, mean: num(/mean_volume: (-?[\d.]+) dB/, vol), lead, tail };
}

function report(file, label) {
  const p = probe(file);
  const l = levels(file, p.duration);
  const bytes = statSync(file).size;
  const kb = (b) => `${(b / 1024).toFixed(0)} KB`;
  console.log(`${label}: ${file}`);
  console.log(
    `  ${p.duration.toFixed(2)} s · ${p.channels === 1 ? "mono" : p.channels === 2 ? "stereo" : `${p.channels} ch`} · ${p.rate} Hz · ${kb(bytes)} (adds ~${kb((bytes * 4) / 3)} to standalone.html)`,
  );
  console.log(
    `  peak ${l.peak} dB · mean ${l.mean} dB${l.peak !== null && l.peak >= -0.1 ? "  ⚠ touches 0 dB: may be clipped" : ""}`,
  );
  const warn = [];
  if (l.lead > 0.03) warn.push(`${l.lead.toFixed(2)} s of silence at the start`);
  if (l.tail > 0.3) warn.push(`${l.tail.toFixed(2)} s of silence at the end`);
  console.log(`  ${warn.length ? `⚠ ${warn.join("; ")}` : "no long silence at either end"}`);
  return { ...p, ...l, bytes };
}

report(input, "source");
if (infoOnly) process.exit(0);

// Keep the source.
const assetsRoot = resolve("assets") + sep;
const originals = resolve("assets", "sounds", "originals");
const inputAbs = resolve(input);
if (!inputAbs.startsWith(originals + sep)) {
  const folder = (resolve(output).split(resolve("assets", "sounds") + sep)[1] ?? "").split(sep).slice(0, -1).join(sep);
  const stem = (name) => name.replace(/\.[^.]+$/, "");
  const dir = join(originals, folder);
  const kept = existsSync(dir) ? readdirSync(dir).find((n) => stem(n) === stem(basename(input))) : undefined;
  const keep = join(dir, kept ?? `${stem(basename(input))}.opus`);
  const shown = keep.replace(resolve(".") + sep, "").replace(/\\/g, "/");
  if (existsSync(keep)) {
    if (inputAbs !== resolve(output)) {
      console.error(`${shown} is already kept: rename the new file, or treat the kept one`);
      process.exit(1);
    }
    console.log(`treating the kept source again: ${shown}`);
  } else {
    mkdirSync(dirname(keep), { recursive: true });
    if (!/\.opus$/i.test(input)) {
      const enc = spawnSync(
        ffmpeg,
        [
          "-hide_banner",
          "-loglevel",
          "error",
          "-i",
          input,
          "-map",
          "0:a:0",
          "-ar",
          "48000",
          "-c:a",
          "libopus",
          "-b:a",
          "256k",
          "-vbr",
          "on",
          "-application",
          "audio",
          keep,
        ],
        { encoding: "utf8" },
      );
      if (enc.status !== 0) {
        console.error(enc.stderr);
        process.exit(1);
      }
      if (inputAbs.startsWith(assetsRoot)) unlinkSync(input);
    } else if (inputAbs.startsWith(assetsRoot)) renameSync(input, keep);
    else copyFileSync(input, keep);
    console.log(`source kept: ${shown}`);
  }
  input = keep;
}

const src = probe(input);
const settings = {
  cue: { ch: src.channels, br: src.channels === 1 ? "96k" : "160k" },
  sfx: { ch: src.channels, br: src.channels === 1 ? "96k" : "160k" },
  loop: { ch: src.channels, br: src.channels === 1 ? "96k" : "160k" },
  record: { ch: 1, br: "64k" },
  bgm: { ch: 2, br: "112k" },
}[kind];
if (!settings) {
  console.error(`unknown --kind ${kind}`);
  process.exit(1);
}

/** The engine's target for the audible part of a sound (SOUND_TUNING.targetLoudness in src/data.ts). */
const TARGET_LOUDNESS = 0.12;
const PEAK_CEILING = 10 ** (-1 / 20);
/** How each variant after the first is made from the source: a little lower and darker, higher and thinner, ... */
const VARIANTS = [
  "asetrate=45120,aresample=48000,treble=g=-2.5",
  "asetrate=51360,aresample=48000,bass=g=-3",
  "asetrate=47040,aresample=48000,equalizer=f=2200:t=q:w=1.2:g=-4,treble=g=1.5",
  "asetrate=49920,aresample=48000,treble=g=-1.5,bass=g=1.5",
  "asetrate=46080,aresample=48000,equalizer=f=900:t=q:w=1:g=-3",
];

const shaped = kind === "cue" || kind === "sfx";
const evened = kind !== "record" && kind !== "bgm";
const lowpass = flag("--lowpass");
const variants = Math.max(1, Number(flag("--variants") ?? 1));
if (variants > VARIANTS.length + 1) {
  console.error(`at most ${VARIANTS.length + 1} variants`);
  process.exit(1);
}
const source = levels(input, src.duration);

function chain(variant) {
  const f = [];
  if (variant) f.push(variant);
  if (shaped) {
    const lead = source.lead > 0.01 ? Math.max(0, source.lead - 0.005) : 0;
    const length = Math.max(0.05, src.duration - lead);
    if (lead) f.push(`atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS`);
    f.push(
      `afade=t=in:d=${flag("--attack") ? Number(flag("--attack")) / 1000 : args.includes("--soft") ? 0.03 : 0.005}:curve=qsin`,
    );
    const out = Math.min(0.3, length / 4);
    f.push(`afade=t=out:st=${(length - out).toFixed(3)}:d=${out.toFixed(3)}:curve=qsin`);
  }
  if (lowpass) f.push(`lowpass=f=${Number(lowpass)}:width_type=q:w=0.5`);
  if (settings.ch === 1 && src.channels > 1)
    f.push(
      `pan=mono|c0=${Array.from({ length: src.channels }, (_, i) => `${(1 / src.channels).toFixed(4)}*c${i}`).join("+")}`,
    );
  return f;
}

/** The engine's measure: RMS of 50 ms windows of the first channel, leaving out the quiet ones (40 dB under the loudest, so a very quiet source is measured too); and the peak. */
function measure(filters) {
  const pcm = execFileSync(
    ffmpeg,
    ["-v", "error", "-i", input, "-af", [...filters, "aresample=48000"].join(","), "-f", "f32le", "-"],
    { maxBuffer: 1 << 30 },
  );
  const d = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
  const ch = settings.ch === 1 ? 1 : Math.min(2, src.channels);
  let peak = 0;
  for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  const win = 2400,
    rms = [];
  for (let i = 0; i + win * ch <= d.length; i += win * ch) {
    let sum = 0;
    for (let j = i; j < i + win * ch; j += ch) sum += d[j] * d[j];
    rms.push(Math.sqrt(sum / win));
  }
  const loud = rms.filter((r) => r > Math.max(...rms) * 0.01);
  const loudness = loud.length ? loud.reduce((a, b) => a + b, 0) / loud.length : 0;
  return { loudness, peak };
}

mkdirSync(dirname(output), { recursive: true });
const outputs = [];
for (let v = 0; v < variants; v++) {
  const file = v === 0 ? output : output.replace(/\.opus$/, `-${v + 1}.opus`);
  const filters = chain(v === 0 ? "" : VARIANTS[v - 1]);
  if (evened) {
    const m = measure(filters);
    const gain =
      m.loudness > 0
        ? Math.min(TARGET_LOUDNESS / m.loudness, PEAK_CEILING / m.peak)
        : Math.min(1, PEAK_CEILING / m.peak);
    filters.push(`volume=${gain.toFixed(4)}`);
    const short = m.loudness > 0 && TARGET_LOUDNESS / m.loudness > PEAK_CEILING / m.peak;
    console.log(
      `level: ${(20 * Math.log10(gain)).toFixed(1)} dB${short ? ` (held by the peak: ${(20 * Math.log10(TARGET_LOUDNESS / m.loudness / gain)).toFixed(1)} dB under the target; the engine makes up the rest)` : ""}`,
    );
  }
  const enc = spawnSync(
    ffmpeg,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      input,
      "-map",
      "0:a:0",
      "-map_metadata",
      "-1",
      ...(filters.length ? ["-af", filters.join(",")] : []),
      ...(settings.ch === 1 ? ["-ac", "1"] : ["-ac", String(Math.min(2, src.channels))]),
      "-ar",
      "48000",
      "-c:a",
      "libopus",
      "-b:a",
      settings.br,
      "-vbr",
      "on",
      "-application",
      "audio",
      file,
    ],
    { encoding: "utf8" },
  );
  if (enc.status !== 0) {
    console.error(enc.stderr);
    process.exit(enc.status ?? 1);
  }
  outputs.push(file);
  const out = report(file, "opus");
  if (kind === "loop" && (out.lead > 0.03 || out.tail > 0.3))
    console.log(
      "  ⚠ a loop with silence at either end will gap each time it repeats: trim the source, or ask for a cleaner file",
    );
}

const rel = (o) => o.replace(/\\/g, "/").split("assets/sounds/")[1];
if (outputs.every(rel))
  console.log(
    `  files: [${outputs.map((o) => `SND + "${rel(o)}"`).join(", ")}]${shaped ? "  (no trim needed: the silence is cut)" : ""}`,
  );
