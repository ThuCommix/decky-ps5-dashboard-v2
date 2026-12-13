import { Focusable, Navigation } from "@decky/ui";
import { ReactNode, useEffect, useRef } from "react";
import { MdArrowBack } from "react-icons/md";

import { Button } from "./components";
import { t } from "./i18n";

/**
 * The frame shared by the plugin's own full-screen routes (game hub, trophies, friends, captures).
 * The root, top icons and hint bar come from Ps5Shell's `page` prop; this only lays the page out
 * under them and gives every page the same back button / title line.
 */
export function RoutePage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Horizontal scrolling is never wanted here: Steam's element.focus() can pull a clipped box sideways
  // when the first focused item sits near the right edge, which showed up as the page cut off on the left.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reset = () => {
      if (el.scrollLeft) el.scrollLeft = 0;
    };
    reset();
    const frame = window.requestAnimationFrame(reset);
    el.addEventListener("scroll", reset);
    return () => {
      window.cancelAnimationFrame(frame);
      el.removeEventListener("scroll", reset);
    };
  }, []);
  return (
    <Focusable ref={ref} className={`psd-route-page ${className}`} flow-children="column">
      {children}
    </Focusable>
  );
}

/** Back arrow, optional icon, title and subtitle: the PS5's page heading. */
export function PageHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="psd-route-head">
      <Button round label={t.back} onActivate={() => Navigation.NavigateBack()}>
        <MdArrowBack />
      </Button>
      {icon && <div className="psd-route-icon">{icon}</div>}
      <div className="psd-route-heading">
        <div className="psd-route-title">{title}</div>
        {subtitle && <div className="psd-route-sub">{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}
