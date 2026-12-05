// A controller (a PS5 DualSense, an Xbox pad, or anything the browser maps to the standard layout): read
// each frame and turned into what the keyboard and mouse already do, so every screen works without knowing
// about it. Buttons below are named the PlayStation way; an Xbox pad has the same places (✕ A, ○ B,
// □ X, △ Y, L1/R1 LB/RB, L2/R2 LT/RT, Options Menu, touchpad View), and prompts name its own buttons.
//
// Playing:  left stick walk (all the way runs) · hold L2 Innsight (R2 with the debug layer) · ✕ use (hold: hurry, clean; garnishes at the
//           counter) · L1/R1 pick between things in reach · D-pad ←/→ choose a card, ↑ play it,
//           ↓ put down (a dish back where it came from, or else a tray; hold ↓: empty a pot) · right
//           stick zoom (↑↓) and turn the isometric camera (←→) · R3 top-down or isometric · Options
//           pause · touchpad the keys · □ hold: hurry (F). ○ and △ are free while playing.
// Menus:    D-pad or left stick move over the cards · ✕ pick (like Space: a card, an item) · the buttons under a card
//           screen: □ confirm (Enter), △ the alternative (1), ○ cancel, else back or close (Backspace) · L3 take one off
//           (Delete: a pack off the slip) · R3 turn the card in hand over (F) · right stick tilt it · L1/R1 switch tabs, L2/R2 the tabs inside them
//           The paper: L2 zooms in, then the right stick moves round it
// Kitchen:  left stick moves a cursor · ✕ pick up / place · ○ put back or finish · □ buy · △ another ·
//           L2 get rid of the piece in hand

import type { Vec } from "./world.js";
import { padAlt, padCancel, padConfirm } from "./ui/menu.js";
import { padTilt } from "./ui/cards.js";
import { dealStick } from "./ui/deal.js";

/** What the game lends the controller: where things are and what's going on. */
export interface PadHooks {
  menuOpen: () => boolean;
  arranging: () => boolean;
  paused: () => boolean;
  /** The keeper's walk from the stick, in screen directions (x right, y down), 0..1 long; null when idle. */
  setWalk: (v: Vec | null, run: boolean) => void;
  zoomBy: (factor: number) => void;
  /** Innsight while L2 is held; R2 adds the debug layer. */
  insight: (mode: "on" | "debug" | null) => void;
  /** The cards in hand (just "offer unasked" for now): move the selection, play the selected one. */
  cardStep: (by: number) => void;
  playCard: () => void;
  /** Where the keeper is on screen (client pixels), for the cursor to start from. */
  keeperOnScreen: () => Vec;
  canvas: HTMLCanvasElement;
}

// Standard mapping (what Chrome and Edge give a DualSense or an Xbox pad). `share` is Create on a DualSense, View on Xbox.
const B = {
  cross: 0,
  circle: 1,
  square: 2,
  triangle: 3,
  l1: 4,
  r1: 5,
  l2: 6,
  r2: 7,
  share: 8,
  options: 9,
  l3: 10,
  r3: 11,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
  ps: 16,
  touchpad: 17,
};
const DEAD = 0.22; // stick dead zone
const MENU_STICK = 0.5; // in menus the stick moves the focus only when pushed this far: a resting stick that drifts doesn't
const HOLD = 0.5; // seconds: a long press
const CURSOR_SPEED = 900; // client pixels a second at full tilt

let hooks: PadHooks | null = null;
let prev: boolean[] = [];
let downAt: number[] = [];
let longFired: boolean[] = [];
let active = false; // the controller was the last thing used: prompts show its buttons
/** Which buttons to name: PlayStation (✕ ○ □ △) or Xbox (A B X Y). Anything not recognised as a PlayStation pad shows Xbox. */
export type PadKind = "ps" | "xbox";
let kind: PadKind = "ps";
let lastIndex = -1;
// Menus: the D-pad and left stick repeat like a held arrow key.
let stickDir = "";
let stickNext = 0;
// Kitchen: the cursor, in client pixels.
let cursor: Vec | null = null;
let cursorEl: HTMLElement | null = null;
// Menus: the right stick is tilting a card.
let tilting = false;
// Right stick: one camera turn per push.
let turned = false;

export function initPad(h: PadHooks): void {
  hooks = h;
  window.addEventListener("gamepadconnected", () => {
    setActive(true);
  });
  // Anything from the keyboard or mouse hands the prompts back to them.
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.isTrusted) setActive(false);
    },
    true,
  );
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.isTrusted) setActive(false);
    },
    true,
  );
}

/** The controller is in use: buttons show its glyphs (body.pad). */
function setActive(on: boolean): void {
  if (on === active) return;
  active = on;
  document.body.classList.toggle("pad", on);
}

/** Whether to show controller buttons in the prompts. */
export function padActive(): boolean {
  return active;
}

/** Which controller's buttons the prompts name. */
export function padKind(): PadKind {
  return kind;
}

function kindOf(id: string): PadKind {
  return /054c|playstation|dualsense|dualshock|wireless controller/i.test(id) ? "ps" : "xbox";
}

const XBOX: [RegExp, string][] = [
  [/\btouchpad or Create\b/g, "View"],
  [/✕/g, "A"],
  [/○/g, "B"],
  [/□/g, "X"],
  [/△/g, "Y"],
  [/\bL1\b/g, "LB"],
  [/\bR1\b/g, "RB"],
  [/\bL2\b/g, "LT"],
  [/\bR2\b/g, "RT"],
  [/\bL3\b/g, "LS"],
  [/\bR3\b/g, "RS"],
  [/\bOptions\b/g, "Menu"],
  [/\btouchpad\b/g, "View"],
  [/\bPS5 or similar\b/g, "Xbox or similar"],
];
/** Text written with PlayStation buttons, in the buttons of the controller in use. */
export function padText(text: string): string {
  return kind === "xbox" ? XBOX.reduce((t, [re, to]) => t.replace(re, to), text) : text;
}

/** The keyboard's prompt, in controller buttons. */
export function padGlyphs(text: string): string {
  if (!active) return text;
  return padText(
    text
      .replace(/\bSpace or E\b/g, "✕")
      .replace(/\bhold Space\b/gi, "hold ✕")
      .replace(/\bSpace\b/g, "✕")
      .replace(/\bR: /g, "↓: ")
      .replace(/\bX: /g, "hold ↓: ")
      .replace(/\bC: /g, "↑: ")
      .replace(/\bTab\b/g, "L1/R1")
      .replace(/\bDelete\b/g, "L3")
      .replace(/\bPgUp\/PgDn\b/g, "L2/R2"),
  );
}

function key(k: string, opts: { shift?: boolean; up?: boolean; down?: boolean } = {}): void {
  const init = { key: k, bubbles: true, cancelable: true, shiftKey: !!opts.shift };
  if (opts.down !== false) window.dispatchEvent(new KeyboardEvent("keydown", init));
  if (opts.up !== false) window.dispatchEvent(new KeyboardEvent("keyup", init));
}

function pointer(type: "pointermove" | "pointerdown" | "pointerup", at: Vec): void {
  const ev = new PointerEvent(type, {
    clientX: at.x,
    clientY: at.y,
    button: 0,
    pointerType: "mouse",
    bubbles: true,
    cancelable: true,
  });
  (type === "pointerup" ? window : hooks!.canvas).dispatchEvent(ev);
}

const stick = (x: number, y: number): Vec | null => {
  const m = Math.hypot(x, y);
  if (m < DEAD) return null;
  const k = Math.min(1, (m - DEAD) / (1 - DEAD)) / m;
  return { x: x * k, y: y * k };
};

/** Each frame: read the controller and act. */
export function pollPad(dt: number): void {
  if (!hooks) return;
  const pads = navigator.getGamepads?.() ?? [];
  const pad =
    [...pads].find((p) => p && p.connected && p.mapping === "standard") ??
    [...pads].find((p) => p && p.connected) ??
    null;
  if (!pad) {
    if (lastIndex >= 0) {
      hooks.setWalk(null, false);
      lastIndex = -1;
    }
    hideCursor();
    return;
  }
  if (pad.index !== lastIndex) {
    prev = [];
    downAt = [];
    longFired = [];
    lastIndex = pad.index;
    kind = kindOf(pad.id);
    document.body.classList.toggle("pad-xbox", kind === "xbox");
  }
  const now = performance.now() / 1000;
  const btn = pad.buttons.map((b) => b.pressed);
  const pressed = (i: number) => btn[i] && !prev[i];
  const released = (i: number) => !btn[i] && prev[i];
  btn.forEach((b, i) => {
    if (b && !prev[i]) {
      downAt[i] = now;
      longFired[i] = false;
    }
  });
  const heldFor = (i: number) => (btn[i] ? now - (downAt[i] ?? now) : 0);
  const left = stick(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
  const right = stick(pad.axes[2] ?? 0, pad.axes[3] ?? 0);
  if (btn.some(Boolean) || left || right) setActive(true);

  if (hooks.menuOpen() || hooks.arranging()) hooks.insight(null);
  if (hooks.menuOpen()) {
    hooks.setWalk(null, false);
    hideCursor();
    // Move: the D-pad or the left stick, repeating like a held key.
    const dpad = btn[B.up]
      ? "ArrowUp"
      : btn[B.down]
        ? "ArrowDown"
        : btn[B.left]
          ? "ArrowLeft"
          : btn[B.right]
            ? "ArrowRight"
            : "";
    const firm = left && !dpad && Math.hypot(left.x, left.y) > MENU_STICK ? left : null;
    const dir =
      dpad ||
      (firm
        ? Math.abs(firm.x) > Math.abs(firm.y)
          ? firm.x > 0
            ? "ArrowRight"
            : "ArrowLeft"
          : firm.y > 0
            ? "ArrowDown"
            : "ArrowUp"
        : "");
    if (dir !== stickDir) {
      stickDir = dir;
      if (dir) {
        key(dir);
        stickNext = now + 0.35;
      }
    } else if (dir && now >= stickNext) {
      key(dir);
      stickNext = now + 0.12;
    }
    if (pressed(B.cross)) key(" ");
    // △ the alternative button under a card screen; L3 takes one off (supply slips).
    if (pressed(B.triangle) && !padAlt()) key("1");
    if (pressed(B.l3)) key("Delete");
    if (pressed(B.r3)) key("f");
    // The right stick tilts the card in hand, or moves round the paper zoomed in.
    if (right) {
      if (!dealStick(right.x, right.y)) padTilt(right.x, right.y);
      tilting = true;
    } else if (tilting) {
      dealStick(0, 0);
      padTilt(0, 0);
      tilting = false;
    }
    if (pressed(B.square)) padConfirm();
    if (pressed(B.circle) && !padCancel()) key(hooks.paused() ? "Escape" : "Backspace");
    // Tabs: L1/R1 the outer level, L2/R2 the inner one (the meals on the bill of fare).
    if (pressed(B.l1)) key("Tab", { shift: true });
    if (pressed(B.r1)) key("Tab");
    if (pressed(B.l2)) key("PageUp");
    if (pressed(B.r2)) key("PageDown");
    if (pressed(B.options)) key("Escape");
  } else if (hooks.arranging()) {
    hooks.setWalk(null, false);
    // The cursor: a mouse driven by the left stick.
    if (!cursor) cursor = hooks.keeperOnScreen();
    if (left) {
      const r = hooks.canvas.getBoundingClientRect();
      cursor = {
        x: Math.max(r.left, Math.min(r.right - 1, cursor.x + left.x * CURSOR_SPEED * dt)),
        y: Math.max(r.top, Math.min(r.bottom - 1, cursor.y + left.y * CURSOR_SPEED * dt)),
      };
      pointer("pointermove", cursor);
    }
    showCursor(cursor);
    if (pressed(B.cross)) {
      pointer("pointermove", cursor);
      pointer("pointerdown", cursor);
      pointer("pointerup", cursor);
    }
    if (pressed(B.circle)) key("Escape");
    if (pressed(B.square)) key("b");
    if (pressed(B.triangle)) key("a");
    if (pressed(B.l2)) key("Delete");
    if (right && Math.abs(right.y) > Math.abs(right.x)) hooks.zoomBy(Math.pow(1.8, -right.y * dt));
    if (pressed(B.options)) key("p");
  } else {
    hideCursor();
    cursor = null;
    // Walking: screen directions; all the way over runs.
    const run = left ? Math.hypot(left.x, left.y) > 0.95 : false;
    hooks.insight(btn[B.r2] ? "debug" : btn[B.l2] ? "on" : null);
    hooks.setWalk(left, run);
    // ✕ is Space: press and hold.
    if (pressed(B.cross)) key(" ", { up: false });
    if (released(B.cross)) key(" ", { down: false });
    if (pressed(B.l1)) key("Tab", { shift: true });
    if (pressed(B.r1)) key("Tab");
    // Square is F: hold to hurry what's cooking at the target.
    if (pressed(B.square)) key("f", { up: false });
    if (released(B.square)) key("f", { down: false });
    // The cards: ←/→ choose, ↑ plays. ↓ puts down: a tap puts a dish back (or a tray down), a hold empties a pot.
    if (pressed(B.left)) hooks.cardStep(-1);
    if (pressed(B.right)) hooks.cardStep(1);
    if (pressed(B.up)) hooks.playCard();
    if (btn[B.down] && !longFired[B.down] && heldFor(B.down) >= HOLD) {
      longFired[B.down] = true;
      key("x");
    }
    if (released(B.down) && !longFired[B.down]) key("r");
    // Right stick: zoom up and down; a push left or right turns the camera.
    if (right && Math.abs(right.y) > Math.abs(right.x)) hooks.zoomBy(Math.pow(1.8, -right.y * dt));
    if (right && Math.abs(right.x) > 0.7 && Math.abs(right.x) > Math.abs(right.y)) {
      if (!turned) {
        turned = true;
        key(right.x > 0 ? "." : ",");
      }
    } else if (!right || Math.abs(right.x) < 0.3) turned = false;
    if (pressed(B.r3)) key("v");
    if (pressed(B.l3)) key("g");
    if (pressed(B.options)) key("p");
    if (pressed(B.touchpad) || pressed(B.share)) key("h");
  }
  prev = btn;
}

function showCursor(at: Vec): void {
  if (!cursorEl) {
    cursorEl = document.createElement("div");
    cursorEl.id = "padcursor";
    document.body.appendChild(cursorEl);
  }
  cursorEl.style.display = "block";
  cursorEl.style.transform = `translate(${at.x}px, ${at.y}px)`;
}

function hideCursor(): void {
  if (cursorEl) cursorEl.style.display = "none";
}
