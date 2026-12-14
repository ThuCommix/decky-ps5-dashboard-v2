import { toaster } from "@decky/api";
import { Focusable, GamepadButton, GamepadEvent } from "@decky/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { MdDelete, MdPhotoLibrary, MdWallpaper } from "react-icons/md";

import { copyText } from "./clipboard";
import { FOCUSED_CLASS, useFocusHook } from "./components";
import { Capture, capturePath, captureUrl, useCaptures } from "./hooks/useCaptures";
import { useSettings } from "./hooks/useSettings";
import { t } from "./i18n";
import { PageHeader, RoutePage } from "./RoutePage";
import { updateSettings } from "./settings";
import { appByAppId } from "./steam";
import { trophyLabel } from "./trophiesText";

const ZOOM_SCALE = 1.7;
const PAN_STEP = 6;

/** Full-screen PS5 capture viewer: bumper/arrow navigation, Y (or A) toggles zoom, dpad pans when zoomed. */
function Viewer({
  capture,
  index,
  count,
  isBackground,
  onClose,
  onPrev,
  onNext,
  onDelete,
  onSetBackground,
  onCopyPath,
}: {
  capture: Capture;
  index: number;
  count: number;
  isBackground: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDelete: () => void;
  onSetBackground: () => void;
  onCopyPath: () => void;
}) {
  const [zoom, setZoom] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const focusRef = useRef<HTMLDivElement>(null);
  const { url, created } = capture;

  useEffect(() => {
    setZoom(false);
    setPan({ x: 0, y: 0 });
    setConfirmDelete(false);
  }, [url]);

  // The overlay mounts over an already-focused gallery, so take focus explicitly or B/dpad would
  // still be answered by the card behind it.
  useEffect(() => {
    const timer = window.setTimeout(() => focusRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, []);

  const panBy = (dx: number, dy: number) => {
    setPan((p) => ({
      x: Math.max(-30, Math.min(30, p.x + dx)),
      y: Math.max(-30, Math.min(30, p.y + dy)),
    }));
  };

  const button = (e: GamepadEvent) => {
    const b = e.detail?.button;
    if (confirmDelete) {
      if (b === GamepadButton.BUMPER_LEFT || b === GamepadButton.BUMPER_RIGHT || b === GamepadButton.SECONDARY || b === GamepadButton.OPTIONS || b === GamepadButton.SELECT || b === GamepadButton.START) {
        e.preventDefault();
      }
      return;
    }
    switch (b) {
      case GamepadButton.BUMPER_LEFT:
        e.preventDefault();
        onPrev();
        break;
      case GamepadButton.BUMPER_RIGHT:
        e.preventDefault();
        onNext();
        break;
      case GamepadButton.SECONDARY:
        e.preventDefault();
        setZoom((z) => !z);
        setPan({ x: 0, y: 0 });
        break;
      case GamepadButton.OPTIONS:
        e.preventDefault();
        setConfirmDelete(true);
        break;
      case GamepadButton.SELECT:
        e.preventDefault();
        onSetBackground();
        break;
      case GamepadButton.START:
        e.preventDefault();
        onCopyPath();
        break;
    }
  };

  const direction = (e: GamepadEvent) => {
    const b = e.detail?.button;
    if (b !== GamepadButton.DIR_LEFT && b !== GamepadButton.DIR_RIGHT && b !== GamepadButton.DIR_UP && b !== GamepadButton.DIR_DOWN) {
      return;
    }
    // The viewer owns every direction so focus never escapes to the gallery behind it.
    e.preventDefault();
    if (confirmDelete) return;
    if (!zoom) {
      if (b === GamepadButton.DIR_LEFT) onPrev();
      else if (b === GamepadButton.DIR_RIGHT) onNext();
      return;
    }
    if (b === GamepadButton.DIR_LEFT) panBy(PAN_STEP, 0);
    else if (b === GamepadButton.DIR_RIGHT) panBy(-PAN_STEP, 0);
    else if (b === GamepadButton.DIR_UP) panBy(0, PAN_STEP);
    else panBy(0, -PAN_STEP);
  };

  return (
    <div className="psd-viewer">
      <Focusable
        ref={focusRef}
        className="psd-viewer-focus"
        noFocusRing
        preferredFocus
        onActivate={() => {
          if (confirmDelete) {
            onDelete();
            return;
          }
          setZoom((z) => !z);
          setPan({ x: 0, y: 0 });
        }}
        onCancelButton={confirmDelete ? () => setConfirmDelete(false) : onClose}
        onCancelActionDescription={confirmDelete ? t.cancelButton : t.closeButton}
        onButtonDown={button}
        onGamepadDirection={direction}
        onOKActionDescription={confirmDelete ? t.deleteCapture : zoom ? t.zoomOut : t.zoomIn}
        actionDescriptionMap={
          confirmDelete
            ? { [GamepadButton.BUMPER_LEFT]: "", [GamepadButton.BUMPER_RIGHT]: "" }
            : {
                [GamepadButton.BUMPER_LEFT]: t.previousCapture,
                [GamepadButton.BUMPER_RIGHT]: t.nextCapture,
                [GamepadButton.SECONDARY]: zoom ? t.zoomOut : t.zoomIn,
                [GamepadButton.OPTIONS]: t.deleteCapture,
                [GamepadButton.SELECT]: isBackground ? t.backgroundIsSet : t.setAsBackground,
                [GamepadButton.START]: t.copyPath,
              }
        }
      >
        <img
          className="psd-viewer-image"
          src={url || undefined}
          alt=""
          draggable={false}
          style={{ transform: `scale(${zoom ? ZOOM_SCALE : 1}) translate(${pan.x}%, ${pan.y}%)` }}
        />
        {!url && <div className="psd-viewer-missing"><MdPhotoLibrary /></div>}
      </Focusable>
      {confirmDelete && (
        <div className="psd-viewer-confirm">
          <MdDelete />
          <div>{t.captureDeleteConfirm}</div>
        </div>
      )}
      <div className="psd-viewer-hint">
        <span>{t.captureOf(index + 1, count)}</span>
        {created > 0 && <span>{trophyLabel(created)}</span>}
        {isBackground && <span>{t.backgroundIsSet}</span>}
      </div>
    </div>
  );
}

function CaptureCard({ url, created, preferredFocus, onActivate }: { url: string; created: number; preferredFocus?: boolean; onActivate: () => void }) {
  const ref = useFocusHook();
  return (
    <Focusable
      ref={ref}
      className="psd-capture-card"
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={onActivate}
      onOKActionDescription={t.open}
    >
      {url ? <img src={url} alt="" loading="lazy" decoding="async" /> : <div className="psd-capture-empty"><MdPhotoLibrary /></div>}
      {created > 0 && <span className="psd-capture-date">{trophyLabel(created)}</span>}
    </Focusable>
  );
}

function FilterChip({ label, active, onActivate }: { label: string; active: boolean; onActivate: () => void }) {
  return (
    <Focusable
      className={`psd-chip${active ? " psd-active" : ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      onActivate={onActivate}
      onOKActionDescription={t.select}
    >
      {label}
    </Focusable>
  );
}

export function CapturesPage() {
  const { loading, captures, remove } = useCaptures();
  const settings = useSettings();
  const [index, setIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<number | "all">("all");
  const lastIndex = useRef<number | null>(null);

  const games = useMemo(() => {
    const seen = new Map<number, number>();
    for (const c of captures) seen.set(c.appid, (seen.get(c.appid) ?? 0) + 1);
    return [...seen.entries()].map(([appid, count]) => {
      const app = appid ? appByAppId(appid) : undefined;
      return { appid, count, name: app?.display_name ?? t.unknownGame };
    });
  }, [captures]);

  const filtered = useMemo(
    () => (filter === "all" ? captures : captures.filter((c) => c.appid === filter)),
    [captures, filter],
  );
  const current = index !== null ? filtered[index] : undefined;
  const currentBackground = settings.background === "image" ? settings.backgroundImage : "";
  const isBackground = !!current && currentBackground === captureUrl(current);

  useEffect(() => {
    if (filter !== "all" && !loading && !captures.some((c) => c.appid === filter)) setFilter("all");
  }, [captures, filter, loading]);

  useEffect(() => {
    if (index !== null) {
      lastIndex.current = index;
      return;
    }
    const previous = lastIndex.current;
    if (previous === null) return;
    lastIndex.current = null;
    const timer = window.setTimeout(() => {
      const cards = document.querySelectorAll<HTMLElement>(".psd-captures-grid .psd-capture-card");
      (cards[Math.min(previous, cards.length - 1)] ?? cards[0])?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [index]);

  const close = () => setIndex(null);
  const prev = () => setIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
  const next = () => setIndex((i) => (i === null ? null : (i + 1) % filtered.length));

  const deleteCurrent = (capture: Capture) => {
    const remaining = filtered.filter((c) => c.key !== capture.key);
    remove(capture).then((ok) => {
      if (!ok) {
        toaster.toast({ title: t.captureDeleteFailed, body: t.captures });
        return;
      }
      toaster.toast({ title: t.captureDeleted, body: t.captures });
      setIndex((i) => {
        if (i === null) return null;
        return remaining.length === 0 ? null : Math.min(i, remaining.length - 1);
      });
    });
  };

  const setAsBackground = (capture: Capture) => {
    const url = captureUrl(capture);
    if (!url) return;
    updateSettings({ background: "image", backgroundImage: url });
    toaster.toast({ title: t.backgroundSet, body: t.captures });
  };

  const copyPath = (capture: Capture) => {
    const text = capturePath(capture);
    if (!text) return;
    copyText(text)
      .then(() => toaster.toast({ title: t.pathCopied, body: t.captures }))
      .catch((e) => console.error("[ps5-dashboard] copy capture path failed", e));
  };

  const chooseFilter = (value: number | "all") => {
    setFilter(value);
    setIndex(null);
  };

  return (
    <RoutePage className={`psd-captures-page${index !== null ? " psd-viewer-open" : ""}`}>
      <PageHeader
        title={t.captures}
        subtitle={t.capturesCount(filtered.length)}
        icon={<MdPhotoLibrary />}
        action={
          current && isBackground ? (
            <span className="psd-route-action psd-capture-bg-tag">
              <MdWallpaper /> {t.backgroundIsSet}
            </span>
          ) : undefined
        }
      />
      {captures.length > 0 && (
        <Focusable className="psd-chips psd-capture-filters" flow-children="row">
          <FilterChip label={t.allGames} active={filter === "all"} onActivate={() => chooseFilter("all")} />
          {games.map((g) => (
            <FilterChip
              key={g.appid}
              label={`${g.name} (${g.count})`}
              active={filter === g.appid}
              onActivate={() => chooseFilter(g.appid)}
            />
          ))}
        </Focusable>
      )}
      {loading && captures.length === 0 ? (
        <div className="psd-route-empty">{t.loading}</div>
      ) : filtered.length === 0 ? (
        <div className="psd-route-empty">{t.capturesEmpty}</div>
      ) : (
        <Focusable className="psd-grid psd-captures-grid" flow-children="grid" key={String(filter)}>
          {filtered.map((capture, i) => (
            <CaptureCard
              key={capture.key}
              url={capture.url}
              created={capture.created}
              preferredFocus={i === 0}
              onActivate={() => setIndex(i)}
            />
          ))}
        </Focusable>
      )}

      {current && index !== null && (
        <Viewer
          capture={current}
          index={index}
          count={filtered.length}
          isBackground={isBackground}
          onClose={close}
          onPrev={prev}
          onNext={next}
          onDelete={() => deleteCurrent(current)}
          onSetBackground={() => setAsBackground(current)}
          onCopyPath={() => copyPath(current)}
        />
      )}
    </RoutePage>
  );
}
