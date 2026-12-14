import { Focusable, GamepadButton, GamepadEvent, NavEntryPositionPreferences } from "@decky/ui";
import { Component, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { MdVerified } from "react-icons/md";

import { t } from "./i18n";
import { useTrophyProgress } from "./gameinfo";
import { APP_TYPE_SHORTCUT, App, heroUrls, launch, openGameHub, openGameMenu, portraitUrls, runningAppId } from "./steam";

export const FOCUSED_CLASS = "psd-focused";
/** Room kept between a focused tile and the edge of its row or grid, in px. */
const EDGE_PAD = 48;

/** An <img> that walks through candidate URLs until one loads, then shows `fallback`. */
export function Art({ sources, className, fallback }: { sources: string[]; className?: string; fallback?: ReactNode }) {
  const key = sources.join("|");
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [key]);
  if (index >= sources.length) return <>{fallback ?? null}</>;
  return (
    <img
      className={className}
      src={sources[index]}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setIndex((i) => i + 1)}
    />
  );
}

/** Scrolls `container` along one axis just enough to show `el` with some room around it. */
function keepInView(container: HTMLElement, el: HTMLElement, axis: "x" | "y") {
  const c = container.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const [start, end, cStart, cEnd] = axis === "x" ? [r.left, r.right, c.left, c.right] : [r.top, r.bottom, c.top, c.bottom];
  // Vertically the bottom edge is covered by Steam's button-hint footer (~8–9% of the screen), which the
  // containers reach because they fill the screen. Reserve that strip too, or the last row of a grid
  // gets "revealed" underneath the footer and looks cut off.
  const topPad = EDGE_PAD;
  const bottomPad = axis === "x" ? EDGE_PAD : Math.max(EDGE_PAD, container.clientHeight * 0.1 + 8);
  let delta = 0;
  if (start < cStart + topPad) delta = start - cStart - topPad;
  else if (end > cEnd - bottomPad) delta = end - cEnd + bottomPad;
  if (delta) container.scrollBy({ [axis === "x" ? "left" : "top"]: delta, behavior: "smooth" });
}

type FocusHook = { __psdFocus?: () => void };

/**
 * Steam marks the focused element with `focusClassName`; watching for that class is the one signal
 * that always arrives, whatever moved the focus. Keeps the focused tile on screen inside its row or
 * grid and runs the tile's own focus callback.
 */
export function useFocusReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        const target = rec.target as HTMLElement & FocusHook;
        const was = (rec.oldValue ?? "").split(" ").includes(FOCUSED_CLASS);
        if (was || !target.classList.contains(FOCUSED_CLASS)) continue;
        // The home row moves itself (see Ps5Home's slideTo), so it's left alone here.
        const row = target.closest<HTMLElement>(".psd-row, .psd-chips");
        if (row && !row.classList.contains("psd-row-anchor")) keepInView(row, target, "x");
        const column = target.closest<HTMLElement>(".psd-grid, .psd-cards, .psd-vlist, .psd-media");
        // Media's inner cards grid isn't scrollable itself; the scrolling box is the enclosing .psd-media.
        if (column) keepInView(column.closest<HTMLElement>(".psd-media") ?? column, target, "y");
        // Route pages (trophies, friends, captures) scroll as one vertical page.
        const page = target.closest<HTMLElement>(".psd-route-page");
        if (page) keepInView(page, target, "y");
        target.__psdFocus?.();
      }
    });
    observer.observe(el, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    return () => observer.disconnect();
  }, [root]);
}

interface TileProps {
  size?: "home" | "normal" | "small";
  label: string;
  preferredFocus?: boolean;
  onFocus?: (el: HTMLElement) => void;
  onActivate: () => void;
  onOptions?: () => void;
  /** Select (View) and ≡ (Menu): the item's menu, like in Steam's library. */
  onMenu?: (anchor: EventTarget | null) => void;
  okLabel?: string;
  children: ReactNode;
  badge?: ReactNode;
  /** 0–1: draws the PS5's thin progress line along the bottom of the art. */
  progress?: number;
  className?: string;
}

/** Runs `onFocus` whenever Steam focuses the element behind `ref` (see useFocusReveal). */
export function useFocusHook(onFocus?: (el: HTMLElement) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onFocus);
  cb.current = onFocus;
  useEffect(() => {
    const el = ref.current as (HTMLDivElement & FocusHook) | null;
    if (el) el.__psdFocus = () => cb.current?.(el);
  }, []);
  return ref;
}

/**
 * A rounded square PS5 tile. The art sits in a box with a separate ring element, so focus fades the
 * ring's opacity in instead of repainting a shadow, and home tiles scale the box instead of resizing:
 * both run on the GPU without touching the layout.
 */
export function Tile(p: TileProps) {
  const ref = useFocusHook(p.onFocus);
  return (
    <Focusable
      ref={ref}
      className={`psd-tile psd-tile-${p.size ?? "normal"} ${p.className ?? ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={p.preferredFocus}
      onActivate={p.onActivate}
      onOKActionDescription={p.okLabel}
      onOptionsButton={p.onOptions}
      onOptionsActionDescription={p.onOptions ? t.details : undefined}
      onMenuButton={p.onMenu ? (e: GamepadEvent) => p.onMenu?.(e.currentTarget) : undefined}
      onButtonDown={
        p.onMenu
          ? (e: GamepadEvent) => {
              if (e.detail?.button === GamepadButton.SELECT) p.onMenu?.(e.currentTarget);
            }
          : undefined
      }
    >
      <div className="psd-tile-box">
        {p.size === "home" && (
          <div className="psd-tile-aura">
            <div className="psd-tile-aura-spin" />
          </div>
        )}
        <div className="psd-tile-art">{p.children}</div>
        {p.progress !== undefined && p.progress > 0 && (
          <div className="psd-tile-progress">
            <div style={{ transform: `scaleX(${Math.max(0, Math.min(1, p.progress))})` }} />
          </div>
        )}
        <div className="psd-tile-ring" />
        {p.badge}
      </div>
      <div className="psd-tile-name">{p.label}</div>
    </Focusable>
  );
}

export function GameTile({
  app,
  size,
  preferredFocus,
  onFocus,
  art = "portrait",
}: {
  app: App;
  size?: TileProps["size"];
  preferredFocus?: boolean;
  onFocus?: (app: App, el: HTMLElement) => void;
  art?: "portrait" | "hero";
}) {
  const running = runningAppId() === app.appid;
  const playable = app.installed || app.app_type === APP_TYPE_SHORTCUT;
  const progress = useTrophyProgress(app);
  return (
    <Tile
      size={size}
      label={app.display_name}
      preferredFocus={preferredFocus}
      onFocus={(el) => onFocus?.(app, el)}
      onActivate={() => launch(app)}
      onOptions={() => openGameHub(app)}
      onMenu={(anchor) => openGameMenu(app, anchor)}
      okLabel={running ? t.resume : playable ? t.play : t.viewGame}
      className={playable ? "" : "psd-not-installed"}
      badge={
        running ? (
          <div className="psd-badge">{t.running}</div>
        ) : app.deck_compatibility === 3 ? (
          <div className="psd-badge psd-badge-deck" title={t.deckVerified}>
            <MdVerified />
          </div>
        ) : undefined
      }
      progress={progress ? progress.done / progress.total : undefined}
    >
      <Art
        className="psd-cover"
        sources={art === "hero" ? [...heroUrls(app), ...portraitUrls(app)] : portraitUrls(app)}
        fallback={<div className="psd-cover-text">{app.display_name}</div>}
      />
    </Tile>
  );
}

export function ActionTile({
  icon,
  label,
  onActivate,
  onFocus,
  size,
  accent,
  preferredFocus,
}: {
  icon: ReactNode;
  label: string;
  onActivate: () => void;
  onFocus?: (el: HTMLElement) => void;
  size?: TileProps["size"];
  accent?: boolean;
  preferredFocus?: boolean;
}) {
  return (
    <Tile
      size={size}
      label={label}
      onActivate={onActivate}
      onFocus={onFocus}
      preferredFocus={preferredFocus}
      okLabel={t.open}
      className={accent ? "psd-tile-accent" : "psd-tile-action"}
    >
      <div className="psd-action">
        <div className="psd-action-icon">{icon}</div>
      </div>
    </Tile>
  );
}

/** The PS5 white pill (Play) or the round "…" button next to it. */
export function Button({
  children,
  round,
  label,
  preferredFocus,
  active,
  onActivate,
  onFocus,
}: {
  children: ReactNode;
  round?: boolean;
  label: string;
  preferredFocus?: boolean;
  /** A toggle-style button (pin, for example): tinted with the accent while on. */
  active?: boolean;
  /** Gets the button's element, so a menu it opens can be placed next to it. */
  onActivate: (anchor: HTMLElement | null) => void;
  onFocus?: (el: HTMLElement) => void;
}) {
  const ref = useFocusHook(onFocus);
  return (
    <Focusable
      ref={ref}
      className={`psd-button ${round ? "psd-button-round" : "psd-button-main"}${active ? " psd-button-active" : ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={() => onActivate(ref.current)}
      onOKActionDescription={label}
    >
      {children}
    </Focusable>
  );
}

/** A small round icon in the top right corner (search, settings, profile), like the PS5 header. */
export function IconButton({
  icon,
  label,
  onActivate,
  className,
}: {
  icon: ReactNode;
  label: string;
  onActivate: () => void;
  /** Extra class on the button itself, for per-icon tweaks (e.g. the WiFi glyph's size). */
  className?: string;
}) {
  return (
    <Focusable
      className={className ? `psd-icon-button ${className}` : "psd-icon-button"}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      onActivate={onActivate}
      onOKActionDescription={label}
    >
      {icon}
      <span className="psd-icon-label">{label}</span>
    </Focusable>
  );
}

/** A wide PS5 card with an icon, title and one line of description. */
export function Card({
  icon,
  title,
  description,
  accent,
  preferredFocus,
  onActivate,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  accent?: boolean;
  preferredFocus?: boolean;
  onActivate: () => void;
}) {
  return (
    <Focusable
      className={`psd-card ${accent ? "psd-card-accent" : ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={onActivate}
      onOKActionDescription={t.open}
    >
      <div className="psd-card-icon">{icon}</div>
      <div className="psd-card-text">
        <div className="psd-card-title">{title}</div>
        {description && <div className="psd-card-desc">{description}</div>}
      </div>
    </Focusable>
  );
}

/** A horizontal row of tiles; moving down into it keeps the column. */
export function Row({
  title,
  anchor,
  className,
  children,
}: {
  title?: string;
  /** The PS5 home row: the selected tile stays at the left edge and the row slides under it. */
  anchor?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`psd-section ${anchor ? "psd-section-clip" : ""} ${className ?? ""}`}>
      {title && <h2 className="psd-section-title">{title}</h2>}
      <Focusable
        className={`psd-row ${anchor ? "psd-row-anchor" : ""}`}
        flow-children="row"
        navEntryPreferPosition={NavEntryPositionPreferences.MAINTAIN_X}
      >
        {children}
      </Focusable>
    </section>
  );
}

/** If one of the plugin's screens crashes, show `fallback` (Steam's own screen) instead of a blank page. */
export class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("[ps5-dashboard] screen crashed, showing Steam's", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
