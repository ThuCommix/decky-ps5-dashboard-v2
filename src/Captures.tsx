import { Focusable, GamepadButton, GamepadEvent } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { MdPhotoLibrary } from "react-icons/md";

import { FOCUSED_CLASS, useFocusHook } from "./components";
import { useCaptures } from "./hooks/useCaptures";
import { t } from "./i18n";
import { PageHeader, RoutePage } from "./RoutePage";
import { trophyLabel } from "./trophiesText";

const ZOOM_SCALE = 1.7;
const PAN_STEP = 6;

/** Full-screen PS5 capture viewer: bumper/arrow navigation, Y (or A) toggles zoom, dpad pans when zoomed. */
function Viewer({
  url,
  created,
  index,
  count,
  onClose,
  onPrev,
  onNext,
}: {
  url: string;
  created: number;
  index: number;
  count: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [zoom, setZoom] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const focusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoom(false);
    setPan({ x: 0, y: 0 });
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
    switch (e.detail?.button) {
      case GamepadButton.BUMPER_LEFT:
        e.preventDefault();
        onPrev();
        break;
      case GamepadButton.BUMPER_RIGHT:
        e.preventDefault();
        onNext();
        break;
      case GamepadButton.SECONDARY:
      case GamepadButton.OPTIONS:
        e.preventDefault();
        setZoom((z) => !z);
        setPan({ x: 0, y: 0 });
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
          setZoom((z) => !z);
          setPan({ x: 0, y: 0 });
        }}
        onCancelButton={onClose}
        onCancelActionDescription={t.closeButton}
        onButtonDown={button}
        onGamepadDirection={direction}
        onOKActionDescription={zoom ? t.zoomOut : t.zoomIn}
        actionDescriptionMap={{
          [GamepadButton.BUMPER_LEFT]: t.previousCapture,
          [GamepadButton.BUMPER_RIGHT]: t.nextCapture,
          [GamepadButton.SECONDARY]: zoom ? t.zoomOut : t.zoomIn,
        }}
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
      <div className="psd-viewer-hint">
        <span>{t.captureOf(index + 1, count)}</span>
        {created > 0 && <span>{trophyLabel(created)}</span>}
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

export function CapturesPage() {
  const { loading, captures } = useCaptures();
  const [index, setIndex] = useState<number | null>(null);
  const lastIndex = useRef<number | null>(null);
  const current = index !== null ? captures[index] : undefined;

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
      (cards[previous] ?? cards[0])?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [index]);

  const close = () => setIndex(null);
  const prev = () => setIndex((i) => (i === null ? null : (i - 1 + captures.length) % captures.length));
  const next = () => setIndex((i) => (i === null ? null : (i + 1) % captures.length));

  return (
    <RoutePage className={`psd-captures-page${index !== null ? " psd-viewer-open" : ""}`}>
      <PageHeader title={t.captures} subtitle={t.capturesCount(captures.length)} icon={<MdPhotoLibrary />} />
      {loading && captures.length === 0 ? (
        <div className="psd-route-empty">{t.loading}</div>
      ) : captures.length === 0 ? (
        <div className="psd-route-empty">{t.capturesEmpty}</div>
      ) : (
        <Focusable className="psd-grid psd-captures-grid" flow-children="grid">
          {captures.map((capture, i) => (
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
          url={current.url}
          created={current.created}
          index={index}
          count={captures.length}
          onClose={close}
          onPrev={prev}
          onNext={next}
        />
      )}
    </RoutePage>
  );
}
