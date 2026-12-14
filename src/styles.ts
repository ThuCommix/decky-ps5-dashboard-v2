/**
 * Styles for the plugin's own screens (tab bar, home, Game Library, Media cards). Sizes are in vh so the
 * layout holds on the Deck screen (800px tall) and when docked. Colors come from the theme's
 * --psd-* variables, with PS5 defaults if the theme stylesheet isn't there.
 */
export const PS5_CSS = `
/*
 * Local variables carry the psd- prefix on purpose: Steam registers some short names with @property
 * (--r is an <angle>), so a "--r: 12px" was thrown away and every corner here came out square.
 */
.psd-root {
  --psd-ca: var(--psd-accent, #0070D1);
  --psd-cf: var(--psd-focus, #FFFFFF);
  --psd-cr: var(--psd-radius, 12px);
  --psd-cglow: 0 0 0 0.4vh var(--psd-cf), 0 0 3.2vh color-mix(in srgb, var(--psd-cf) 45%, transparent);
  /* uiScale: zoom scales everything inside (vh, vw, px, text) by the factor and keeps the width at
     100% of the parent; vh is viewport-based and not compensated by zoom, so the height is divided
     by the same factor to keep the screen exactly full. */
  zoom: var(--psd-scale, 1);
  position: absolute; top: 0; left: 0; width: 100%; height: calc(100vh / var(--psd-scale, 1));
  overflow: hidden; overflow: clip; color: #fff;
  background: radial-gradient(ellipse at 85% -10%, color-mix(in srgb, var(--psd-ca) 55%, #04060c) 0%, #070b16 45%, #04060c 80%);
  font-family: "SST", "SST Pro", "SST W55 Regular", "Noto Sans", sans-serif;
}
.psd-root * { box-sizing: border-box; }
.psd-content { position: absolute; inset: 0; overflow: clip; }
.psd-page { position: absolute; top: calc(var(--psd-topbar, 46px) + 10vh); left: 0; right: 0; bottom: 0; }

/* ---------- top: Games / Media on the left (L1 / R1), icons on the right ---------- */
.psd-tabbar {
  position: absolute; top: var(--psd-topbar, 46px); left: 4vw; z-index: 4; height: 5.4vh;
  display: flex; align-items: center; gap: 3.4vh; font-size: 2.8vh;
}
.psd-tab {
  display: flex; align-items: center; gap: 1vh;
  font-weight: 400; color: rgba(255,255,255,0.6); text-shadow: 0 1px 6px rgba(0,0,0,0.6);
  transition: color 150ms ease;
}
.psd-tab-active { color: #fff; font-weight: 700; }
.psd-bumper {
  padding: 0.2vh 0.8vh; border-radius: 0.6vh; background: rgba(255,255,255,0.12);
  font-size: 1.4vh; font-weight: 700; opacity: 0.7;
}
.psd-topicons {
  position: absolute; top: calc(var(--psd-topbar, 46px) - 1vh); right: 4vw; z-index: 4;
  display: flex; align-items: center; gap: 1.8vh;
}
/*
 * PS5 top bar: bare white glyphs floating on the art — no discs at rest. Focus is the console's
 * highlight instead: a white squircle with a black glyph and a soft white shadow (Steam's own focus
 * ring is off). Only the profile picture keeps its round shape; it gets a white ring when focused.
 */
.psd-icon-button {
  position: relative; width: 4.8vh; height: 4.8vh; border-radius: 1.15vh;
  display: flex; align-items: center; justify-content: center; font-size: 2.75vh;
  color: #fff; background: transparent;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}
.psd-icon-button svg { display: block; filter: drop-shadow(0 0.12vh 0.28vh rgba(0,0,0,0.55)); }
.psd-icon-button.psd-focused {
  background: #fff; color: #000; transform: scale(1.06);
  box-shadow: 0 0 0.9vh rgba(255,255,255,0.35);
}
.psd-icon-button.psd-focused svg { filter: none; }
.psd-avatar {
  width: 3.6vh; height: 3.6vh; border-radius: 50%; object-fit: cover;
  box-shadow: 0 0 0 0.18vh rgba(255,255,255,0.18);
}
.psd-icon-button:has(.psd-avatar).psd-focused {
  background: transparent; color: #fff; box-shadow: none;
}
.psd-icon-button:has(.psd-avatar).psd-focused .psd-avatar {
  box-shadow: 0 0 0 0.28vh #fff, 0 0 1.2vh rgba(255,255,255,0.45);
}
.psd-icon-label {
  position: absolute; top: calc(100% + 0.6vh); left: 50%; transform: translateX(-50%); white-space: nowrap;
  font-size: 1.5vh; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.8);
  opacity: 0; transition: opacity 150ms ease; pointer-events: none;
  background: rgba(0,0,0,0.6); padding: 0.2vh 0.8vh; border-radius: 0.4vh;
}
.psd-icon-button.psd-focused .psd-icon-label { opacity: 1; }
.psd-clock {
  color: #fff; font-size: 2.3vh; font-weight: 500; letter-spacing: 0.015em; white-space: nowrap;
  font-variant-numeric: tabular-nums; text-shadow: 0 1px 6px rgba(0,0,0,0.6); align-self: center;
  margin-left: 0.7vh;
}
/* PS5-style battery: a vertical white outlined cell with a proportional fill (bottom-up), a
   terminal on top, and a bolt while on AC. Shown (non-focusable) between the avatar and the clock.
   Low charge tints fill + outline: yellow at 11–20%, red at 0–10%. */
.psd-battery {
  display: inline-flex; align-items: center; gap: 0.55vh; align-self: center;
  white-space: nowrap; color: #fff;
}
/* Sized to the bare top-bar glyphs (2.75vh) now that there is no disc around it: the cell is a
   touch taller than they are and the percentage a touch smaller than the clock, so the status
   corner does not read as one oversized object. */
.psd-battery-icon {
  position: relative; width: 1.6vh; height: 2.7vh; padding: 0.13vh;
  border: 0.17vh solid rgba(255,255,255,0.9); border-radius: 0.36vh;
  display: flex; align-items: flex-end;
}
/* The terminal nub on the top edge of the cell. */
.psd-battery-icon::after {
  content: ""; position: absolute; top: -0.42vh; left: 50%; transform: translateX(-50%);
  width: 0.9vh; height: 0.26vh; border-radius: 0.16vh 0.16vh 0 0;
  background: rgba(255,255,255,0.9);
}
.psd-battery-fill {
  width: 100%; border-radius: 0.16vh; background: #fff;
  transition: height 300ms ease;
}
/* 11–20%: yellow tint. 0–10%: red tint. Fill, outline and nub pick up the color. */
.psd-battery-low .psd-battery-icon { border-color: #ffd60a; }
.psd-battery-low .psd-battery-icon::after { background: #ffd60a; }
.psd-battery-low .psd-battery-fill { background: #ffd60a; }
.psd-battery-critical .psd-battery-icon { border-color: #ff453a; }
.psd-battery-critical .psd-battery-icon::after { background: #ff453a; }
.psd-battery-critical .psd-battery-fill { background: #ff453a; }
.psd-battery-unknown .psd-battery-fill { opacity: 0.25; }
.psd-battery-pct {
  font-size: 1.8vh; font-weight: 600; letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums; text-shadow: 0 1px 6px rgba(0,0,0,0.6);
}
.psd-battery-bolt { font-size: 1.9vh; line-height: 1; }
.psd-battery-bolt svg { display: block; }
/* Small counts on the top-bar icon buttons (unread notifications, friends online). */
.psd-icon-badge {
  position: absolute; top: -0.25vh; right: -0.25vh; min-width: 1.9vh; height: 1.9vh; padding: 0 0.45vh;
  border-radius: 999px; background: var(--psd-ca); color: #fff;
  font-size: 1.2vh; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 0 0.22vh rgba(4, 6, 12, 0.8);
}
/* WiFi / ethernet is a bare glyph like the rest of the PS5 bar now that it is selectable
   (Settings → Internet); red when offline, like Steam's own bar. */
.psd-network-button { font-size: 2.75vh; }
.psd-network-button.psd-offline { color: #ff6b60; }
.psd-download { display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; }
.psd-download svg { font-size: 2.15vh; }
.psd-download-pct { margin-top: 0.15vh; font-size: 1.1vh; font-weight: 700; font-variant-numeric: tabular-nums; }
.psd-download-paused { opacity: 0.55; }

/* ---------- background art ---------- */
.psd-backdrop { position: absolute; inset: 0; }
/* Dimming with a black layer's opacity is composited; a blur filter on a full-screen image is not. */
.psd-backdrop::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(to bottom, rgba(6,12,30,0.82), #040814 70%);
  opacity: 0; transition: opacity 300ms ease;
}
.psd-backdrop.psd-dim::after { opacity: 1; }
.psd-backdrop-art { position: absolute; inset: 0; transition: opacity 400ms ease; }
.psd-backdrop-empty .psd-backdrop-art { opacity: 0; }
.psd-backdrop-layer { position: absolute; inset: 0; }
/* PS5 crossfade: the new art fades in over the old one while settling from a slight zoom. */
.psd-backdrop-new { animation: psd-art-in 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.psd-backdrop-img {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; object-position: center top;
}
.psd-backdrop-none { background: #04060c; }
.psd-backdrop-shade {
  position: absolute; inset: 0;
  background:
    linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.1) 22%, rgba(0,0,0,0) 45%, rgba(4,6,12,0.55) 75%, #04060c 100%),
    linear-gradient(to right, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.12) 38%, rgba(0,0,0,0) 58%);
}
@keyframes psd-art-in { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: none; } }
@keyframes psd-rise { from { opacity: 0; transform: translateY(1.2vh); } to { opacity: 1; transform: none; } }
@keyframes psd-intro { from { opacity: 0; transform: translateX(8vh); } to { opacity: 1; transform: none; } }

/* ---------- home ---------- */
/*
 * The scroller starts below the tabs (46px Steam bar + 8vh), not at the top of the screen, so whatever
 * scrolls up is clipped there instead of showing through behind the Games / Media tabs and the top
 * icons — the Media page starts below them too. The same 8vh is the clearance the top row used to get
 * from its own spacer, so the unscrolled home screen sits exactly where it did before.
 */
.psd-scroller { position: absolute; inset: calc(var(--psd-topbar, 46px) + 8vh) 0 0 0; z-index: 2; overflow: hidden; }
/* Going down to the lower rows fades the game row and info out, so nothing slides under the tabs. */
.psd-home-row, .psd-hero { transition: opacity 250ms ease; }
.psd-lowered .psd-home-row, .psd-lowered .psd-hero { opacity: 0; }
.psd-section { margin-top: 1.5vh; }
.psd-section-title { margin: 0 0 0 4vw; font-size: 2.4vh; font-weight: 500; }
.psd-row {
  display: flex; align-items: flex-end; gap: 1.6vh;
  overflow: hidden; padding: 1.6vh 4vw 2vh; scroll-padding: 0 4vw;
}

/*
 * The PS5 home row. Every move is a transform or an opacity change, so the GPU animates it without
 * the page being laid out again:
 *  - the row slides by whole slots (set from JS) so the selected game sits at the left edge;
 *  - tiles keep a small fixed slot; the selected one scales its art box up to full size;
 *  - tiles after it shift right just enough for the big tile, and its name sits under them;
 *  - the tile right before it peeks in at the left edge; earlier ones fade out.
 * The section clips (overflow: clip can't be scrolled, so focus can't push the row away).
 */
.psd-home-row {
  --psd-slot: 12vh; --psd-big: 18vh; --psd-gap: 1.8vh;
  margin-top: 0; padding: 3vh 0 3.6vh; overflow: hidden; overflow: clip;
  animation: psd-intro 600ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
}
.psd-row-anchor {
  overflow: visible; align-items: flex-start; gap: var(--psd-gap);
  height: var(--psd-big); padding: 0 4vw;
  transition: transform 340ms cubic-bezier(0.22, 0.8, 0.24, 1); will-change: transform;
}
/* The hero is exactly as tall as the game info inside it, so the logo sits right under the tiles
   with no dead space, at every uiScale. Every vh of content renders the same on-screen size at any
   scale (zoom and viewport shrink cancel out), so the bottom edge — and the Play button in it —
   stays well above Steam's button-hint footer; a fixed height would have pinned that edge behind it. */
.psd-hero {
  position: relative;
  padding: 0 4vw 2vh;
  display: flex; flex-direction: column; justify-content: flex-end;
}
.psd-info { animation: psd-rise 400ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.psd-info-logo {
  display: block; max-width: 36vw; max-height: 14vh;
  object-fit: contain; object-position: left bottom;
  filter: drop-shadow(0 0.4vh 1.6vh rgba(0,0,0,0.55));
}
.psd-info-icon { font-size: 7vh; line-height: 1; margin-bottom: 1vh; }
.psd-info-icon svg { display: block; }
.psd-info-title {
  max-width: 60vw; font-size: 5vh; font-weight: 600; line-height: 1.1; text-shadow: 0 2px 10px rgba(0,0,0,0.75);
}
.psd-info-sub { margin-top: 1.4vh; font-size: 2vh; opacity: 0.88; text-shadow: 0 1px 4px rgba(0,0,0,0.8); }
/* The Play pill and the round "…" button; the info cards now sit in their own row below the hero. */
.psd-action-row { display: flex; align-items: center; gap: 1.6vh; margin-top: 2.4vh; flex-shrink: 0; }
.psd-buttons { display: flex; align-items: center; gap: 1.6vh; flex: 0 0 auto; }

/* ---------- info cards (HowLongToBeat, playtime, reviews, achievements), a row under the hero ---------- */
/* The cards' own segment: it sits between the hero and the lower rows in the column flow, so
   scrolling down reaches it before the lower rows. It aligns with the 4vw content margin. Named
   psd-home-cards on purpose — the Media tab's grid is .psd-cards, and a shared name would merge the
   two rules and squash this row into a single 36vh grid column. */
.psd-home-cards { padding: 1vh 4vw 0; }
/* min-width: 0 lets the row shrink; the cards give up width before the row runs off the screen. */
.psd-infocards { display: flex; align-items: center; gap: 1.6vh; min-width: 0; }
.psd-infocard {
  position: relative; flex: 1 1 auto; min-width: 0; height: 17vh; padding: 1.4vh 2vh; overflow: hidden;
  display: flex; flex-direction: column; gap: 0.7vh;
  border-radius: var(--psd-cr); background: rgba(10,14,26,0.74);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08);
  animation: psd-rise 380ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
  transition: background-color 150ms ease, transform 150ms ease;
}
.psd-infocard:nth-child(2) { animation-delay: 50ms; }
.psd-infocard:nth-child(3) { animation-delay: 100ms; }
.psd-infocard:nth-child(4) { animation-delay: 150ms; }
.psd-infocard::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: var(--psd-cglow); opacity: 0; transition: opacity 150ms ease;
}
.psd-infocard.psd-focused { background: rgba(28,36,58,0.92); transform: scale(1.03); }
.psd-infocard.psd-focused::after { opacity: 1; }
/* flex-basis is the card's size with room to spare; max-width keeps it there, and when all four
   cards show at once they shrink to share the free width instead of running off the screen. With
   the row back at the bottom it has the full screen width, so the sizes are generous. */
.psd-infocard-s { flex-basis: 30vh; max-width: 30vh; }
.psd-infocard-m { flex-basis: 44vh; max-width: 44vh; }
.psd-infocard-l { flex-basis: 60vh; max-width: 60vh; }
.psd-infocard-head {
  display: flex; align-items: center; gap: 0.8vh;
  font-size: 1.6vh; font-weight: 600; letter-spacing: 0.02em; color: rgba(255,255,255,0.7);
}
.psd-infocard-icon { display: flex; font-size: 2.1vh; color: color-mix(in srgb, var(--psd-ca) 55%, #fff); }
.psd-infocard-body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; gap: 0.5vh; }
/* min-width: 0 + ellipsis: values are longer than the card in some languages and must clip instead
   of pushing it wider; the "all unlocked" value drops to a smaller size so it usually fits whole. */
.psd-infocard-big { min-width: 0; font-size: 2.9vh; font-weight: 600; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.psd-infocard-big-small { font-size: 2.15vh; }
.psd-infocard-unit { margin-left: 0.7vh; font-size: 1.6vh; font-weight: 400; color: rgba(255,255,255,0.7); }
.psd-infocard-caption, .psd-infocard-muted {
  font-size: 1.35vh; color: rgba(255,255,255,0.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.psd-infocard-muted { margin-bottom: auto; margin-top: 0.6vh; }
.psd-pulse { animation: psd-pulse 1.2s ease-in-out 3; }
@keyframes psd-pulse { 50% { opacity: 0.45; } }
/* Wraps when the card is squeezed by a high uiScale. */
.psd-hltb { display: flex; gap: 2.2vh; flex-wrap: wrap; }
.psd-hltb-time { font-size: 2.6vh; font-weight: 600; line-height: 1.1; }
.psd-hltb-label { font-size: 1.45vh; color: rgba(255,255,255,0.65); }
.psd-bar { height: 0.6vh; border-radius: 999px; background: rgba(255,255,255,0.14); overflow: hidden; }
.psd-bar-fill {
  height: 100%; border-radius: inherit; transform-origin: 0 50%;
  background: linear-gradient(90deg, var(--psd-ca), color-mix(in srgb, var(--psd-ca) 45%, #fff));
}
.psd-ach-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 1vh; flex-wrap: wrap; }
.psd-ach-icons { display: flex; gap: 0.5vh; }
.psd-ach-icon { width: 3.4vh; height: 3.4vh; border-radius: 0.6vh; object-fit: cover; box-shadow: 0 0 0 1px rgba(255,255,255,0.15); }
.psd-chips-mini { display: flex; flex-wrap: wrap; gap: 0.5vh; }
.psd-mini {
  padding: 0.2vh 0.7vh; border-radius: 0.5vh; font-size: 1.35vh; white-space: nowrap;
  background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.85);
}
.psd-button {
  position: relative; display: flex; align-items: center; justify-content: center; gap: 1vh;
  height: 6.4vh; color: #fff; background: rgba(255,255,255,0.18);
  font-size: 2.3vh; font-weight: 600;
  transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
}
/* The glow is its own layer that fades in, cheaper than animating a box-shadow. */
.psd-button::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: var(--psd-cglow); opacity: 0; transition: opacity 150ms ease;
}
.psd-button svg { display: block; font-size: 3.2vh; }
.psd-button-main { min-width: 28vh; padding: 0 3.6vh; border-radius: calc(var(--psd-cr) * 0.8); }
.psd-button-round { width: 6.4vh; border-radius: 50%; }
.psd-button.psd-focused { background: #fff; color: #000; transform: scale(1.04); }
.psd-button.psd-focused::after { opacity: 1; }
/*
 * Scroll slack after the last row. Every lower row anchors flush with the top of the scroller, so the
 * slack has to be at least the visible height minus the last row's own height (~25vh), otherwise the
 * browser clamps the scroll and the last row stops short of the top.
 */
.psd-bottom-space { height: 70vh; }

/* ---------- tiles ---------- */
.psd-tile { position: relative; flex: 0 0 auto; border-radius: var(--psd-cr); transition: transform 150ms ease; }
.psd-tile-normal { width: 22vh; height: 22vh; }
.psd-tile-small { width: 17vh; height: 17vh; }
.psd-tile-box { position: absolute; inset: 0; border-radius: var(--psd-cr); }
.psd-tile-art { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; background: #151a26; }
.psd-tile-ring {
  position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: var(--psd-cglow); opacity: 0; transition: opacity 160ms ease;
}
.psd-tile.psd-focused { z-index: 1; }
.psd-tile.psd-focused .psd-tile-ring { opacity: 1; }
.psd-tile-small.psd-focused, .psd-tile-normal.psd-focused { transform: scale(1.06); }
.psd-cover { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 20%; }
.psd-cover-text {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  padding: 1.2vh; text-align: center; font-size: 1.9vh; font-weight: 600;
  background: linear-gradient(135deg, #24324d, #121826);
}
.psd-tile-name {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 2.6vh 1vh 0.9vh;
  font-size: 1.8vh; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  border-radius: 0 0 var(--psd-cr) var(--psd-cr); background: linear-gradient(transparent, rgba(0,0,0,0.88));
  opacity: 0; transition: opacity 150ms ease;
}
.psd-tile.psd-focused .psd-tile-name { opacity: 1; }
/* Shortcut tiles always show their name under the icon. */
.psd-tile-action:not(.psd-tile-home) .psd-tile-name, .psd-tile-accent:not(.psd-tile-home) .psd-tile-name {
  opacity: 1; background: none; text-align: center; padding-bottom: 1.4vh;
}

/* Home row tiles (see .psd-home-row). The art box is drawn at full size and scaled down when not
   selected, so the picture stays sharp when it grows. */
.psd-tile-home {
  width: var(--psd-slot); height: var(--psd-slot); border-radius: 0;
  transition: transform 340ms cubic-bezier(0.22, 0.8, 0.24, 1), opacity 220ms ease;
}
.psd-tile-home .psd-tile-box {
  right: auto; bottom: auto; width: var(--psd-big); height: var(--psd-big);
  border-radius: calc(var(--psd-cr) * 1.3);
  transform: scale(0.6667); transform-origin: 0 0;
  transition: transform 340ms cubic-bezier(0.22, 0.8, 0.24, 1);
}
.psd-tile-home.psd-selected .psd-tile-box { transform: none; }
/* Focused: the tile lifts a little, like the PS5. */
.psd-tile-home.psd-focused .psd-tile-box { transform: translate3d(0, -0.7vh, 0); }
.psd-tile-home.psd-selected ~ .psd-tile-home {
  transform: translate3d(calc(var(--psd-big) - var(--psd-slot)), 0, 0);
}
.psd-tile-home:has(~ .psd-selected):not(:has(+ .psd-selected)) { opacity: 0; }
/* Soft glow and a drop shadow; the edge itself is the aura below. */
.psd-tile-home .psd-tile-ring {
  box-shadow: 0 0 2.6vh color-mix(in srgb, var(--psd-cf) 30%, transparent), 0 1.6vh 3.2vh rgba(0,0,0,0.55);
}
/*
 * The PS5 glass aura: a light band that keeps circling the focused tile's edge. A conic gradient
 * sits behind the art, a hair bigger than it, and only rotates: a transform the GPU runs on its
 * own, with nothing repainted per frame. It exists only on the focused tile.
 */
.psd-tile-aura {
  position: absolute; inset: -0.45vh; border-radius: calc(var(--psd-cr) * 1.3 + 0.45vh);
  overflow: hidden; opacity: 0; transition: opacity 200ms ease;
}
.psd-tile-aura-spin {
  position: absolute; left: -50%; top: -50%; width: 200%; height: 200%;
  /* White light that shades through grey, the accent blue and translucent black, like the PS5's focus edge. */
  background: conic-gradient(
    var(--psd-cf), rgba(200,210,225,0.45) 12%, color-mix(in srgb, var(--psd-ca) 70%, transparent) 24%, rgba(0,0,0,0.35) 36%,
    color-mix(in srgb, var(--psd-cf) 75%, transparent) 50%, rgba(160,170,185,0.4) 62%,
    color-mix(in srgb, var(--psd-ca) 60%, transparent) 74%, rgba(0,0,0,0.3) 86%, var(--psd-cf)
  );
}
.psd-tile-home.psd-focused .psd-tile-aura { opacity: 1; }
.psd-tile-home.psd-focused .psd-tile-aura-spin { animation: psd-spin 3.2s linear infinite; }
@keyframes psd-spin { to { transform: rotate(1turn); } }
/* The name goes under the next tiles, like the PS5. */
.psd-tile-home .psd-tile-name {
  left: calc(var(--psd-big) + var(--psd-gap)); right: auto; bottom: auto; top: calc(var(--psd-slot) + 1.4vh);
  width: max-content; max-width: 60vh; padding: 0; background: none; border-radius: 0;
  font-size: 2.6vh; font-weight: 500; line-height: 1.25;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  text-shadow: 0 1px 6px rgba(0,0,0,0.85);
  transform: translate3d(0, -0.8vh, 0); transition: opacity 200ms ease, transform 260ms ease;
}
.psd-tile-home.psd-selected .psd-tile-name, .psd-tile-home.psd-focused .psd-tile-name {
  opacity: 1; transform: none;
}

.psd-not-installed .psd-cover { opacity: 0.55; }
.psd-badge {
  position: absolute; top: 0.8vh; left: 0.8vh; padding: 0.3vh 0.8vh; border-radius: 0.6vh;
  background: var(--psd-ca); font-size: 1.4vh; font-weight: 600;
}
.psd-action {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, rgba(60,74,110,0.75), rgba(16,22,38,0.9));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.12);
  transition: background-color 150ms ease, color 150ms ease;
}
.psd-tile-accent .psd-action { background: linear-gradient(135deg, color-mix(in srgb, var(--psd-ca) 70%, #fff), var(--psd-ca) 60%); }
.psd-tile-action.psd-focused .psd-action { background: #fff; color: #000; }
.psd-action-icon { font-size: 5vh; line-height: 1; }
.psd-tile-home .psd-action-icon { font-size: 6.4vh; }
.psd-action-icon svg { display: block; }
.psd-tile-small .psd-action { padding-bottom: 3vh; }
.psd-tile-small.psd-tile-action .psd-action-icon {
  display: flex; align-items: center; justify-content: center;
  width: 7vh; height: 7vh; border-radius: 50%; font-size: 3.6vh;
  background: color-mix(in srgb, var(--psd-ca) 35%, transparent);
}
.psd-tile-small.psd-tile-action.psd-focused .psd-action-icon { background: color-mix(in srgb, var(--psd-ca) 18%, #fff); }
.psd-tile-small.psd-tile-action.psd-focused .psd-tile-name { color: #000; text-shadow: none; }

/* ---------- Game Library ---------- */
.psd-lib { display: flex; flex-direction: column; padding: 0 0 0 4vw; }
.psd-chips {
  flex: 0 0 auto; display: flex; align-items: center; gap: 1.2vh;
  overflow: hidden; padding: 1vh 4vw 1.4vh 0.6vh;
}
.psd-chip {
  flex: 0 0 auto; display: flex; align-items: center; gap: 1vh; padding: 1vh 2.2vh;
  border-radius: 999px; font-size: 2vh; white-space: nowrap;
  color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.08);
  transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}
.psd-chip.psd-active { color: #fff; font-weight: 600; background: rgba(255,255,255,0.2); }
.psd-chip.psd-focused { background: #fff; color: #000; box-shadow: var(--psd-cglow); }
.psd-chip-icon { display: flex; font-size: 2.5vh; }
.psd-chip-sep { flex: 0 0 auto; width: 1px; height: 3.4vh; background: rgba(255,255,255,0.18); }
/* Library search. It's Steam's own TextField so the on-screen keyboard opens for it in Game Mode. */
.psd-lib-search { flex: 0 0 auto; padding: 0 4vw 1vh 0.6vh; max-width: 68vh; }
.psd-lib-search input {
  color: #fff; background: rgba(255,255,255,0.08); border-radius: var(--psd-cr);
}
.psd-lib-head { flex: 0 0 auto; padding: 0.6vh 0 0.6vh 0.6vh; font-size: 2.2vh; font-weight: 500; }
.psd-lib-count { margin-left: 0.6vh; font-weight: 400; opacity: 0.6; }
.psd-lib-empty { padding: 2vh 0.6vh; font-size: 2vh; opacity: 0.6; }
.psd-grid {
  flex: 1; min-height: 0; overflow: hidden;
  display: grid; grid-template-columns: repeat(auto-fill, 17vh); gap: 2vh; align-content: start;
  padding: 1.4vh 4vw 30vh 0.6vh; scroll-padding: 2vh 0;
}

/* ---------- Media cards ---------- */
.psd-cards {
  display: grid; grid-template-columns: repeat(auto-fill, 36vh); gap: 2vh; align-content: start;
  padding: 1.6vh 4vw 30vh; overflow: hidden;
}
.psd-card {
  height: 18vh; padding: 2vh; border-radius: var(--psd-cr);
  display: flex; flex-direction: column; justify-content: space-between;
  background: rgba(255,255,255,0.08); transition: transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease;
}
.psd-card-accent { background: linear-gradient(135deg, color-mix(in srgb, var(--psd-ca) 80%, #fff), var(--psd-ca)); }
.psd-card.psd-focused { transform: scale(1.03); box-shadow: var(--psd-cglow); }
.psd-card:not(.psd-card-accent).psd-focused { background: rgba(255,255,255,0.16); }
.psd-card-icon { font-size: 4.6vh; line-height: 1; }
.psd-card-icon svg { display: block; }
.psd-card-title { font-size: 2.4vh; font-weight: 600; }
.psd-card-desc { margin-top: 0.4vh; font-size: 1.7vh; opacity: 0.75; }

/* ---------- plugin route pages: game hub, trophies, friends, captures ---------- */
.psd-route-page {
  position: absolute; top: calc(var(--psd-topbar, 46px) + 5vh); left: 4vw; right: 4vw; bottom: 1.5vh;
  overflow-y: auto; overflow-x: hidden; overflow-x: clip; scrollbar-width: none;
  /* The bottom slack lets the last row (e.g. the game hub's action pills) scroll above Steam's
     button-hint footer instead of stopping underneath it. */
  padding: 1.2vh 0.8vh 14vh;
}
.psd-route-page::-webkit-scrollbar { display: none; }
.psd-route-head { display: flex; align-items: center; gap: 1.6vh; margin-bottom: 2.4vh; min-height: 5vh; }
/* The page is a scroll clip, so the wide PS5 focus glow reaches the edge and is shaved off. The header
   back button gets a tight ring and no scale instead, which stays inside the box at any position. */
.psd-route-head > .psd-button::after { box-shadow: 0 0 0 0.28vh var(--psd-focus); }
.psd-route-head > .psd-button.psd-focused { transform: none; }
.psd-route-icon { font-size: 3vh; line-height: 1; display: flex; align-items: center; }
.psd-route-game-icon { width: 9vh; height: auto; border-radius: calc(var(--psd-cr) * 0.6); }
.psd-route-heading { min-width: 0; flex: 1; }
.psd-route-title {
  font-size: 2.8vh; font-weight: 700; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.psd-route-sub { margin-top: 0.3vh; font-size: 1.5vh; color: rgba(255,255,255,0.62); }
.psd-route-action { margin-left: auto; display: flex; align-items: center; gap: 0.4vh; white-space: nowrap; }
.psd-route-empty { padding: 4vh 0; color: rgba(255,255,255,0.55); font-size: 1.7vh; }
.psd-vlist { display: flex; flex-direction: column; gap: 0.8vh; }

/* Progress line under a home/library tile, like the PS5's activity bar. */
.psd-tile-progress {
  position: absolute; left: 8%; right: 8%; bottom: 5%; height: 0.35vh; border-radius: 999px;
  background: rgba(255,255,255,0.22); overflow: hidden; pointer-events: none;
}
.psd-tile-progress > div {
  width: 100%; height: 100%; transform-origin: 0 50%; border-radius: inherit;
  background: linear-gradient(90deg, var(--psd-ca), color-mix(in srgb, var(--psd-ca) 40%, #fff));
}

/* Trophy tiers: the console's four colors. */
.psd-tier-platinum { --psd-tier: #8fe3f2; }
.psd-tier-gold { --psd-tier: #e5c04b; }
.psd-tier-silver { --psd-tier: #c2ccd8; }
.psd-tier-bronze { --psd-tier: #c8855a; }

.psd-trophy-overview { display: flex; flex-wrap: wrap; gap: 2vh; margin-bottom: 2vh; }
.psd-trophy-total {
  flex: 1 1 24vh; padding: 1.6vh 2vh; border-radius: var(--psd-cr);
  background: rgba(255,255,255,0.06); display: flex; flex-direction: column; justify-content: center; gap: 0.6vh;
}
.psd-trophy-total-pct { font-size: 4.4vh; font-weight: 700; line-height: 1; }
.psd-trophy-total-bar { height: 0.7vh; }
.psd-tier-cards { flex: 2 1 46vh; display: flex; gap: 1.2vh; }
.psd-tier-card {
  flex: 1; display: flex; align-items: center; gap: 1vh; padding: 1.2vh 1.4vh;
  border-radius: var(--psd-cr); color: var(--psd-tier);
  background: color-mix(in srgb, var(--psd-tier) 14%, rgba(255,255,255,0.04));
}
.psd-tier-card svg { font-size: 2.6vh; flex: 0 0 auto; }
.psd-tier-card-count { font-size: 2.2vh; font-weight: 700; color: #fff; line-height: 1.1; }
.psd-tier-card-count span { font-size: 1.5vh; opacity: 0.55; font-weight: 500; }
.psd-tier-card-label { font-size: 1.2vh; text-transform: uppercase; letter-spacing: 0.06em; }
.psd-trophy-filters { margin: 0.6vh 0 1.4vh; }
.psd-trophy { display: flex; align-items: center; gap: 1.6vh; padding: 1.3vh 1.8vh; border-radius: var(--psd-cr); background: rgba(255,255,255,0.05); }
.psd-trophy.psd-focused {
  background: rgba(255,255,255,0.1);
  /* Inset: the full-width rows sit against the page's scroll clip, where an outer ring loses its edge. */
  box-shadow: inset 0 0 0 3px var(--psd-focus);
}
.psd-trophy-icon {
  width: 5vh; height: 5vh; flex: 0 0 auto; border-radius: 1.2vh;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
  font-size: 2.6vh; color: var(--psd-tier);
  background: color-mix(in srgb, var(--psd-tier) 22%, transparent);
}
.psd-trophy-icon img { width: 100%; height: 100%; object-fit: cover; }
.psd-trophy-body { flex: 1; min-width: 0; }
.psd-trophy-name { font-size: 1.9vh; font-weight: 600; }
.psd-trophy-desc {
  margin-top: 0.2vh; font-size: 1.45vh; color: rgba(255,255,255,0.62);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.psd-trophy-meta { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 0.4vh; }
.psd-tier-pill {
  font-size: 1.2vh; font-weight: 700; padding: 0.2vh 1vh; border-radius: 999px;
  color: #08101c; background: var(--psd-tier); text-transform: uppercase; letter-spacing: 0.04em;
}
.psd-trophy-rarity { font-size: 1.3vh; color: rgba(255,255,255,0.55); }
.psd-trophy.psd-locked { opacity: 0.62; }
.psd-trophy.psd-locked.psd-focused { opacity: 1; }
.psd-trophy-progress { display: flex; align-items: center; gap: 1vh; margin-top: 0.4vh; font-size: 1.3vh; color: rgba(255,255,255,0.6); }
.psd-trophy-progress .psd-bar { flex: 1; }

/* Game hub */
.psd-hub-hero {
  position: relative; height: 36vh; border-radius: calc(var(--psd-cr) * 1.3); overflow: hidden; margin-bottom: 2vh;
}
.psd-hub-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.psd-hub-shade {
  position: absolute; inset: 0;
  background:
    linear-gradient(90deg, rgba(4,6,12,0.9) 0%, rgba(4,6,12,0.35) 58%, rgba(4,6,12,0.05) 100%),
    linear-gradient(0deg, rgba(4,6,12,0.75), transparent 55%);
}
.psd-hub-hero-body { position: absolute; left: 3vh; right: 3vh; bottom: 2.4vh; }
.psd-hub-logo { display: block; max-width: 42vh; max-height: 12vh; object-fit: contain; object-position: left bottom; }
.psd-hub-title { font-size: 4vh; font-weight: 700; }
.psd-hub-sub {
  margin: 0.8vh 0 1.6vh; font-size: 1.55vh; color: rgba(255,255,255,0.72);
  text-shadow: 0 1px 6px rgba(0,0,0,0.6);
}
.psd-hub-stats { display: flex; gap: 1.4vh; margin-bottom: 2vh; }
.psd-hub-stat { flex: 1; padding: 1.4vh 1.8vh; border-radius: var(--psd-cr); background: rgba(255,255,255,0.06); }
.psd-hub-stat-accent {
  background: linear-gradient(135deg, color-mix(in srgb, var(--psd-ca) 65%, #0b1220), color-mix(in srgb, var(--psd-ca) 28%, #0b1220));
}
.psd-hub-stat-value { font-size: 2.6vh; font-weight: 700; line-height: 1.1; }
.psd-hub-stat-label { margin-top: 0.2vh; font-size: 1.35vh; color: rgba(255,255,255,0.62); }
.psd-hub-trophy-link {
  flex: 2; padding: 1.4vh 1.8vh; border-radius: var(--psd-cr); background: rgba(255,255,255,0.06);
}
.psd-hub-trophy-link.psd-focused { background: rgba(255,255,255,0.11); box-shadow: var(--psd-cglow); }
.psd-hub-trophy-head { display: flex; align-items: center; gap: 0.8vh; margin-bottom: 0.8vh; font-size: 1.6vh; font-weight: 600; }
.psd-hub-trophy-head svg { color: #e5c04b; }
.psd-hub-trophy-pct { margin-left: auto; font-weight: 700; }
.psd-hub-trophy-tiers { display: flex; flex-wrap: wrap; gap: 1.2vh; margin-top: 0.8vh; }
.psd-tier-text { font-size: 1.25vh; color: var(--psd-tier); }
.psd-hub-section { margin-top: 2.4vh; }
.psd-hub-section-head { display: flex; align-items: center; justify-content: space-between; gap: 2vh; margin-bottom: 1vh; }
.psd-hub-trophies { margin-bottom: 1vh; }
.psd-hub-actions { display: flex; align-items: center; gap: 1.2vh; margin-top: 2vh; }
.psd-hub-updated { margin-left: auto; font-size: 1.35vh; color: rgba(255,255,255,0.5); }

/* Friends hub */
.psd-friend { display: flex; align-items: center; gap: 1.6vh; padding: 1.1vh 1.6vh; border-radius: var(--psd-cr); background: rgba(255,255,255,0.05); }
.psd-friend.psd-focused {
  background: rgba(255,255,255,0.11);
  box-shadow: inset 0 0 0 3px var(--psd-focus);
}
.psd-friend-avatar {
  position: relative; width: 5vh; height: 5vh; flex: 0 0 auto; border-radius: 50%;
  background: #141a28; display: flex; align-items: center; justify-content: center;
}
.psd-friend-avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.psd-friend-dot {
  position: absolute; right: -0.1vh; bottom: -0.1vh; width: 1.4vh; height: 1.4vh;
  border-radius: 50%; box-shadow: 0 0 0 0.3vh #0a0f19;
}
.psd-friend-dot.psd-online { background: #48c774; }
.psd-friend-dot.psd-ingame { background: #0070d1; }
.psd-friend-dot.psd-offline { background: #5b6472; }
.psd-friend-body { flex: 1; min-width: 0; }
.psd-friend-name { font-size: 2vh; font-weight: 600; }
.psd-friend-status { display: flex; align-items: center; gap: 0.6vh; font-size: 1.5vh; color: rgba(255,255,255,0.6); }
.psd-friend-status.psd-playing { color: #8fd0ff; }
.psd-friend-game { width: 8vh; border-radius: 0.7vh; }
.psd-friend-more { font-size: 2.2vh; color: rgba(255,255,255,0.4); }
.psd-friend-group-title {
  margin: 1.6vh 0 0.6vh; display: flex; gap: 0.8vh;
  font-size: 1.4vh; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(255,255,255,0.5);
}
.psd-friend-group-title span { opacity: 0.6; }

/* Captures */
.psd-captures-grid { display: grid; grid-template-columns: repeat(auto-fill, 30vh); gap: 1.4vh; align-content: start; padding-bottom: 4vh; }
.psd-capture-card {
  position: relative; height: 17vh; border-radius: var(--psd-cr); overflow: hidden; background: #111725;
  transition: transform 150ms ease, box-shadow 150ms ease;
}
.psd-capture-card img { width: 100%; height: 100%; object-fit: cover; }
.psd-capture-card.psd-focused { transform: scale(1.03); box-shadow: var(--psd-cglow); }
.psd-capture-date {
  position: absolute; left: 0.6vh; bottom: 0.6vh; padding: 0.2vh 0.7vh; border-radius: 0.5vh;
  font-size: 1.15vh; background: rgba(0,0,0,0.62);
}
.psd-capture-empty { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 4vh; color: rgba(255,255,255,0.3); }
.psd-route-page.psd-viewer-open { overflow: hidden; }
.psd-viewer {
  position: absolute; z-index: 30; background: #000;
  inset: calc(-1 * (var(--psd-topbar, 46px) + 5vh)) -4vw -1.5vh -4vw;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.psd-viewer-focus { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.psd-viewer-image { max-width: 96%; max-height: 92%; object-fit: contain; transition: transform 160ms ease; }
.psd-viewer-missing { position: absolute; font-size: 8vh; color: rgba(255,255,255,0.25); }
.psd-viewer-hint {
  position: absolute; left: 3vh; bottom: 2vh; display: flex; gap: 2vh; z-index: 31;
  font-size: 1.5vh; color: rgba(255,255,255,0.7); pointer-events: none;
}
/*
 * Chip rows inside route pages (trophy filters, capture game filters): let the focus glow breathe
 * instead of being clipped to a hard rectangle by the row's overflow, and wrap the pills so nothing
 * at either end gets cut off. The glow is a touch tighter so it stays inside the page's clip.
 */
.psd-route-page .psd-chips {
  flex-wrap: wrap; overflow: visible; row-gap: 1.2vh; padding: 1.6vh 1.8vh;
}
.psd-route-page .psd-chips .psd-chip.psd-focused {
  box-shadow: 0 0 0 0.35vh var(--psd-focus), 0 0 1.4vh color-mix(in srgb, var(--psd-focus) 45%, transparent);
}
.psd-capture-filters { margin: 0 0 0.6vh; }
.psd-capture-bg-tag { display: inline-flex; align-items: center; gap: 0.6vh; font-size: 1.4vh; color: rgba(255,255,255,0.75); }
.psd-viewer-confirm {
  position: absolute; z-index: 32; left: 50%; top: 50%; transform: translate(-50%, -50%);
  padding: 2.4vh 3.2vh; border-radius: var(--psd-cr); background: rgba(8,12,22,0.94);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.15), 0 2vh 5vh rgba(0,0,0,0.6);
  display: flex; align-items: center; gap: 1.4vh; font-size: 2vh;
}
.psd-viewer-confirm svg { font-size: 3vh; color: #ff6b60; flex: 0 0 auto; }

/* ---------- reduced motion: the setting turns off every plugin animation and transition ---------- */
.psd-root.psd-reduce-motion *,
.psd-root.psd-reduce-motion *::before,
.psd-root.psd-reduce-motion *::after {
  animation: none !important; transition: none !important; scroll-behavior: auto !important;
}

/* Active toggle buttons (the pinned game button on the hub). */
.psd-button-active:not(.psd-focused) { background: color-mix(in srgb, var(--psd-ca) 72%, #0c1424); }
.psd-badge-deck {
  left: auto; right: 0.8vh; padding: 0.25vh; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,0.6); color: #7be3b0; font-size: 1.8vh; line-height: 1;
}
.psd-badge-deck svg { display: block; }

/* ---------- Media tab: apps row, capture strip and shortcuts ---------- */
.psd-media { overflow-y: auto; overflow-x: hidden; scrollbar-width: none; padding-bottom: 0; }
.psd-media::-webkit-scrollbar { display: none; }
.psd-media-cards { padding: 1.4vh 4vw 4vh; overflow: visible; }
/* Real content spacer (not just scroll-container padding) so the last row clears Steam's bottom bar. */
.psd-media-bottom-space { flex: 0 0 auto; height: 18vh; }
.psd-media-capture {
  width: 24vh; height: 13.5vh; flex: 0 0 auto; border-radius: var(--psd-cr); overflow: hidden;
  background: #111725; transition: transform 150ms ease, box-shadow 150ms ease;
}
.psd-media-capture img { width: 100%; height: 100%; object-fit: cover; }
.psd-media-capture.psd-focused { transform: scale(1.04); box-shadow: var(--psd-cglow); }

/* ---------- Search page ---------- */
.psd-search-field { padding: 0 0 1.4vh; max-width: 72vh; }
.psd-search-field input { color: #fff; background: rgba(255,255,255,0.08); border-radius: var(--psd-cr); }
.psd-search-hint { padding: 1vh 0; font-size: 1.8vh; color: rgba(255,255,255,0.6); }
.psd-search-section { margin-top: 2vh; }
.psd-search-title { margin-left: 0; margin-bottom: 1.2vh; }
.psd-search-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(30vh, 1fr)); gap: 1.4vh; }
.psd-search-cards .psd-card { height: auto; min-height: 14vh; }
.psd-search-results { display: grid; grid-template-columns: repeat(auto-fill, 17vh); gap: 2vh; padding: 0 0 4vh; }
.psd-search-friends { margin-bottom: 2vh; }

/* ---------- Trophy overview ---------- */
.psd-trophy-level-label {
  font-size: 1.4vh; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.6);
}
.psd-trophy-overview-total {
  display: flex; align-items: center; gap: 2vh; padding: 1.4vh 2vh; margin-bottom: 2vh;
  border-radius: var(--psd-cr); background: rgba(255,255,255,0.05);
}
.psd-trophy-overview-pct { font-size: 3.4vh; font-weight: 700; }
.psd-trophy-games-title { margin: 0 0 1vh; }
.psd-trophy-games { margin-bottom: 2vh; }
.psd-trophy-game {
  display: flex; align-items: center; gap: 1.6vh; padding: 1.1vh 1.6vh; border-radius: var(--psd-cr);
  background: rgba(255,255,255,0.05);
}
.psd-trophy-game.psd-focused {
  background: rgba(255,255,255,0.1); box-shadow: inset 0 0 0 3px var(--psd-focus);
}
.psd-trophy-game-art {
  width: 12vh; height: 5.6vh; object-fit: cover; border-radius: 0.8vh; flex: 0 0 auto; background: #141a28;
}
.psd-trophy-game-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.7vh; }
.psd-trophy-game-name { font-size: 1.8vh; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.psd-trophy-game-meta { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 0.4vh; }
.psd-trophy-game-pct { font-size: 2vh; font-weight: 700; }
.psd-trophy-game-tiers { display: flex; gap: 0.8vh; }

/* ---------- Game hub additions: friends playing and captures ---------- */
.psd-hub-friends { margin-bottom: 1vh; }
.psd-hub-captures { padding: 0 0 1vh; }
.psd-hub-capture {
  width: 22vh; height: 12.4vh; flex: 0 0 auto; border-radius: var(--psd-cr); overflow: hidden;
  background: #111725; transition: transform 150ms ease, box-shadow 150ms ease;
}
.psd-hub-capture img { width: 100%; height: 100%; object-fit: cover; }
.psd-hub-capture.psd-focused { transform: scale(1.04); box-shadow: var(--psd-cglow); }
`;
