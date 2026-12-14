import { Focusable, TextField } from "@decky/ui";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { MdApps, MdComputer, MdExpandMore, MdFolder, MdGridView, MdPlayCircle, MdSort, MdStar, MdVerified } from "react-icons/md";

import { ActionTile, FOCUSED_CLASS, GameTile } from "./components";
import { useDataVersion } from "./hooks/useLiveData";
import { locale, t } from "./i18n";
import {
  App,
  byName,
  byPlaytime,
  byRecent,
  bySize,
  favoriteApps,
  gameApps,
  installedApps,
  nonSteamApps,
  softwareApps,
  userCollections,
} from "./steam";

interface View {
  id: string;
  label: string;
  icon: ReactNode;
  apps: () => App[];
}

type Sort = "recent" | "name" | "playtime" | "size";
const SORTS: Sort[] = ["recent", "name", "playtime", "size"];

/** The view and order are remembered, like the PS5 keeps the library where you left it. */
const VIEW_KEY = "psd.library.view";
const SORT_KEY = "psd.library.sort";
/** Large libraries render in pages: a few hundred focus nodes at once stall Steam's focus system. */
const PAGE_SIZE = 120;

function readPref(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePref(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: the session still works */
  }
}

function storedSort(): Sort {
  const value = readPref(SORT_KEY);
  return value === "name" || value === "playtime" || value === "size" ? value : "recent";
}

function sorter(sort: Sort) {
  return sort === "name" ? byName : sort === "playtime" ? byPlaytime : sort === "size" ? bySize : byRecent;
}

function sortLabel(sort: Sort): string {
  return sort === "name" ? t.sortName : sort === "playtime" ? t.sortPlaytime : sort === "size" ? t.sortSize : t.sortRecent;
}

/** A pill in the row along the top of the Game Library ("Playable", "Your Collection"...). */
function Chip({
  icon,
  label,
  active,
  onActivate,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onActivate: () => void;
}) {
  return (
    <Focusable
      className={`psd-chip ${active ? "psd-active" : ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      onActivate={onActivate}
      onOKActionDescription={t.select}
    >
      <span className="psd-chip-icon">{icon}</span>
      <span className="psd-chip-label">{label}</span>
    </Focusable>
  );
}

/** The PS5 Game Library: filters as pills on top, a grid of square tiles below. */
export function LibraryTab({ initialView }: { initialView?: string }) {
  const version = useDataVersion();
  const views = useMemo<View[]>(
    () => [
      { id: "installed", label: t.viewPlayable, icon: <MdPlayCircle />, apps: installedApps },
      { id: "collection", label: t.viewCollection, icon: <MdGridView />, apps: gameApps },
      { id: "apps", label: t.viewApps, icon: <MdApps />, apps: softwareApps },
      { id: "favorites", label: t.viewFavorites, icon: <MdStar />, apps: favoriteApps },
      {
        id: "verified",
        label: t.viewVerified,
        icon: <MdVerified />,
        apps: () => [...gameApps(), ...softwareApps()].filter((a) => a.deck_compatibility === 3),
      },
      { id: "nonsteam", label: t.viewNonSteam, icon: <MdComputer />, apps: nonSteamApps },
      ...userCollections().map((c) => ({ id: `c:${c.id}`, label: c.name, icon: <MdFolder />, apps: c.apps })),
    ],
    // Collections can appear or disappear too; rebuild the chips with the rest of the data.
    [version],
  );
  // An explicit view (a home shortcut) wins, then the last one used; nothing installed opens on the
  // whole collection instead of an empty page.
  const [viewId, setViewId] = useState(() => {
    const wanted = initialView ?? readPref(VIEW_KEY) ?? "installed";
    return wanted === "installed" && installedApps().length === 0 ? "collection" : wanted;
  });
  const [sort, setSort] = useState<Sort>(storedSort);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const view = views.find((v) => v.id === viewId) ?? views[0];

  // Refresh when Steam's collections change (installs, favourites); the view/sort are local.
  const list = useMemo(() => {
    const sorted = [...view.apps()].sort(sorter(sort));
    const needle = query.trim().toLocaleLowerCase(locale);
    return needle ? sorted.filter((a) => a.display_name.toLocaleLowerCase(locale).includes(needle)) : sorted;
  }, [view, sort, query, version]);

  useEffect(() => {
    writePref(VIEW_KEY, view.id);
  }, [view.id]);
  useEffect(() => {
    writePref(SORT_KEY, sort);
  }, [sort]);
  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [view.id, sort, query]);

  const shown = list.slice(0, limit);
  const chooseView = (id: string) => setViewId(id);
  const cycleSort = () => setSort(SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length]);

  return (
    <Focusable className="psd-page psd-lib" flow-children="column">
      <Focusable className="psd-chips" flow-children="row">
        {views.map((v) => (
          <Chip key={v.id} icon={v.icon} label={v.label} active={v.id === view.id} onActivate={() => chooseView(v.id)} />
        ))}
        <div className="psd-chip-sep" />
        <Chip icon={<MdSort />} label={sortLabel(sort)} onActivate={cycleSort} />
      </Focusable>
      <div className="psd-lib-search">
        <TextField
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchLibrary}
          bShowClearAction
          bAlwaysShowClearAction={query.length > 0}
        />
      </div>
      <div className="psd-lib-head">
        {view.label} <span className="psd-lib-count">{list.length}</span>
      </div>
      {list.length === 0 ? (
        <div className="psd-lib-empty">{t.empty}</div>
      ) : (
        <Focusable className="psd-grid" flow-children="grid" key={`${view.id}-${sort}`}>
          {shown.map((app, i) => (
            <GameTile key={app.appid} app={app} size="small" preferredFocus={i === 0} />
          ))}
          {list.length > limit && (
            <ActionTile
              icon={<MdExpandMore />}
              label={t.showMore(list.length - limit)}
              size="small"
              onActivate={() => setLimit((n) => n + PAGE_SIZE)}
            />
          )}
        </Focusable>
      )}
    </Focusable>
  );
}
