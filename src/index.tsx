import { callable, definePlugin, routerHook, toaster } from "@decky/api";
import {
  ButtonItem,
  DropdownItem,
  Navigation,
  PanelSection,
  PanelSectionRow,
  SliderField,
  TextField,
  ToggleField,
  staticClasses,
  useParams,
} from "@decky/ui";
import { useState } from "react";
import { FaCoffee, FaPlaystation } from "react-icons/fa";

import { resolveClasses, ResolvedClasses } from "./classes";
import { copyText } from "./clipboard";
import { Fallback } from "./components";
import { CapturesPage } from "./Captures";
import { FriendsPage } from "./Friends";
import { GameHubPage } from "./GameHub";
import { useSettings } from "./hooks/useSettings";
import { locale, t } from "./i18n";
import { applyCss, removeCss } from "./injector";
import { SearchPage } from "./Search";
import {
  ACCENTS,
  BackgroundMode,
  HOME_ROW_IDS,
  MAX_COLLECTION_ROWS,
  MAX_RECENT_COUNT,
  MIN_RECENT_COUNT,
  accentColor,
  DEFAULT_SETTINGS,
  FocusStyle,
  HomeRowSlot,
  Settings,
  setCollectionRowSlot,
  setCurrentSettings,
  setHomeRowSlot,
  setSettingsUpdater,
  withDefaults,
} from "./settings";
import {
  CAPTURES_ROUTE,
  FRIENDS_ROUTE,
  GAME_ROUTE,
  LIBRARY_ROUTE,
  SEARCH_ROUTE,
  TROPHIES_ROUTE,
  TROPHY_OVERVIEW_ROUTE,
  openDonate,
  userCollections,
} from "./steam";
import { buildCss } from "./theme";
import { Ps5Shell } from "./Shell";
import { TrophiesPage, TrophyOverviewPage } from "./Trophies";

/** Shown in the panel so you can tell which build Steam has loaded. Kept in sync with package.json by scripts/package.sh. */
const VERSION = "1.13.0";

const getSettings = callable<[], Partial<Settings>>("get_settings");
const setSettings = callable<[settings: Settings], boolean>("set_settings");

/** Some Steam class modules load lazily (e.g. home shelves), so keep looking for a while after start. */
const RESOLVE_RETRY_MS = 5000;
const RESOLVE_RETRY_MAX = 24;

let settings: Settings = DEFAULT_SETTINGS;
let classes: ResolvedClasses = resolveClasses();
let retryTimer: number | undefined;
let unloaded = false;

const HOME_ROUTE = "/library/home";
const LibraryRoute = () => <Ps5Shell initialTab="library" />;
/** `useParams` is a runtime lookup inside @decky/ui and can be missing; never let that take the screen down. */
function useRouteAppId(): number {
  try {
    const params = useParams<{ appid?: string }>();
    return Number(params?.appid) || 0;
  } catch {
    return 0;
  }
}
const GameRoute = () => <Ps5Shell page={<GameHubPage appid={useRouteAppId()} />} />;
const TrophiesRoute = () => <Ps5Shell page={<TrophiesPage appid={useRouteAppId()} />} />;
const TrophyOverviewRoute = () => <Ps5Shell page={<TrophyOverviewPage />} />;
const FriendsRoute = () => <Ps5Shell page={<FriendsPage />} />;
const CapturesRoute = () => <Ps5Shell page={<CapturesPage />} />;
const SearchRoute = () => <Ps5Shell page={<SearchPage />} />;
type RoutePatch = Parameters<typeof routerHook.addPatch>[1];
let homePatch: RoutePatch | undefined;

/** Swaps Steam's home for the PS5 one, or puts Steam's back, to match the settings. */
function syncHomePatch() {
  const want = !unloaded && settings.enabled && settings.ps5Home;
  if (want && !homePatch) {
    homePatch = routerHook.addPatch(HOME_ROUTE, (props) => ({
      ...props,
      children: (
        <Fallback fallback={props.children}>
          <Ps5Shell initialTab="games" />
        </Fallback>
      ),
      component: undefined,
      render: undefined,
    }));
  } else if (!want && homePatch) {
    routerHook.removePatch(HOME_ROUTE, homePatch);
    homePatch = undefined;
  }
}

function render() {
  setCurrentSettings(settings);
  syncHomePatch();
  if (unloaded) return;
  if (settings.enabled) applyCss(buildCss(settings, classes), settings.palette ? accentColor(settings.accent) : null);
  else removeCss();
}

function startClassRetry() {
  let tries = 0;
  retryTimer = window.setInterval(() => {
    tries++;
    // Rescan webpack: Steam loads some modules (and extra copies of others) only when they're first shown.
    const next = resolveClasses(true);
    if (buildCss(settings, next) !== buildCss(settings, classes)) {
      classes = next;
      render();
    }
    if (tries >= RESOLVE_RETRY_MAX) {
      window.clearInterval(retryTimer);
      retryTimer = undefined;
    }
  }, RESOLVE_RETRY_MS);
}

function update(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  render();
  setSettings(settings).catch((e) => console.error("[ps5-dashboard] save failed", e));
}

/**
 * The support screen: which of Steam's class modules the current client let us find, plus a copyable
 * dump. A Steam update that renames modules is the main way this plugin breaks, and `missing` makes
 * that visible without digging through the console.
 */
function Diagnostics({ settings }: { settings: Settings }) {
  const [classes, setClasses] = useState(() => resolveClasses(true));
  const missing = classes.missing;

  const copy = () => {
    const info = [
      `PS5 Dashboard v${VERSION}`,
      `locale: ${locale}`,
      `uiScale: ${settings.uiScale}%`,
      `missing Steam modules: ${missing.length ? missing.join(", ") : "none"}`,
      `settings: ${JSON.stringify(settings)}`,
    ].join("\n");
    copyText(info)
      .then(() => toaster.toast({ title: t.diagCopied, body: `PS5 Dashboard v${VERSION}` }))
      .catch((e) => console.error("[ps5-dashboard] copy failed", e));
  };

  return (
    <PanelSection title={t.diagnosticsSection}>
      <PanelSectionRow>
        <div style={{ fontSize: "12px", opacity: 0.8, lineHeight: 1.4 }}>
          {missing.length ? t.diagMissing(missing.join(", ")) : t.diagAllGood}
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={copy}>
          {t.diagCopy}
        </ButtonItem>
      </PanelSectionRow>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={() => setClasses(resolveClasses(true))}>
          {t.diagRecheck}
        </ButtonItem>
      </PanelSectionRow>
    </PanelSection>
  );
}

function Content() {
  const st = useSettings();
  const [importText, setImportText] = useState("");
  const change = (patch: Partial<Settings>) => update(patch);
  const collections = userCollections();

  const exportSettings = () => {
    copyText(JSON.stringify(st, null, 2))
      .then(() => toaster.toast({ title: t.settingsExported, body: `PS5 Dashboard v${VERSION}` }))
      .catch((e) => console.error("[ps5-dashboard] export settings failed", e));
  };

  const importSettings = () => {
    try {
      const parsed = JSON.parse(importText);
      const raw = parsed && typeof parsed === "object" && "settings" in parsed ? parsed.settings : parsed;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("not a settings object");
      update(withDefaults(raw as Partial<Settings>));
      setImportText("");
      toaster.toast({ title: t.settingsImported, body: `PS5 Dashboard v${VERSION}` });
    } catch (e) {
      console.error("[ps5-dashboard] import settings failed", e);
      toaster.toast({ title: t.settingsImportInvalid, body: t.backupSection });
    }
  };

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <ToggleField
            label={t.enableLabel}
            description={t.enableDesc}
            checked={st.enabled}
            onChange={(enabled) => change({ enabled })}
          />
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t.screensSection}>
        <PanelSectionRow>
          <ToggleField
            label={t.homeLabel}
            description={t.homeDesc}
            checked={st.ps5Home}
            onChange={(ps5Home) => change({ ps5Home })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.infoCardsLabel}
            description={t.infoCardsDesc}
            checked={st.infoCards}
            onChange={(infoCards) => change({ infoCards })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.hltbLabel}
            description={t.hltbDesc}
            checked={st.hltb}
            onChange={(hltb) => change({ hltb })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.openSteamLibraryLabel}
            description={t.openSteamLibraryDesc}
            checked={st.openSteamLibrary}
            onChange={(openSteamLibrary) => change({ openSteamLibrary })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => Navigation.Navigate(LIBRARY_ROUTE)}>
            {t.openLibrary}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t.lookSection}>
        <PanelSectionRow>
          <ToggleField
            label={t.paletteLabel}
            description={t.paletteDesc}
            checked={st.palette}
            onChange={(palette) => change({ palette })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <DropdownItem
            label={t.accentLabel}
            rgOptions={ACCENTS.map((a) => ({ data: a.id, label: a.label }))}
            selectedOption={st.accent}
            onChange={(o) => change({ accent: o.data })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <DropdownItem
            label={t.backgroundLabel}
            rgOptions={[
              { data: "art", label: t.bgArt },
              { data: "gradient", label: t.bgGradient },
              { data: "dark", label: t.bgDark },
              { data: "image", label: t.bgImage },
            ]}
            selectedOption={st.background}
            onChange={(o) => change({ background: o.data as BackgroundMode })}
          />
        </PanelSectionRow>
        {st.backgroundImage && (
          <PanelSectionRow>
            <ButtonItem
              layout="below"
              onClick={() => change({ background: st.background === "image" ? "art" : st.background, backgroundImage: "" })}
            >
              {t.clearBackgroundImage}
            </ButtonItem>
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <DropdownItem
            label={t.focusLabel}
            rgOptions={[
              { data: "white", label: t.focusWhite },
              { data: "accent", label: t.focusAccent },
            ]}
            selectedOption={st.focus}
            onChange={(o) => change({ focus: o.data as FocusStyle })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <SliderField
            label={t.heroSpaceLabel}
            description={t.heroSpaceDesc}
            value={st.heroSpace}
            min={0}
            max={40}
            step={2}
            showValue
            valueSuffix="vh"
            onChange={(heroSpace) => change({ heroSpace })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <SliderField
            label={t.radiusLabel}
            value={st.radius}
            min={0}
            max={24}
            step={1}
            showValue
            valueSuffix="px"
            onChange={(radius) => change({ radius })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <SliderField
            label={t.uiScaleLabel}
            description={t.uiScaleDesc}
            value={st.uiScale}
            min={80}
            max={160}
            step={5}
            showValue
            valueSuffix="%"
            onChange={(uiScale) => change({ uiScale })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.reduceMotionLabel}
            description={t.reduceMotionDesc}
            checked={st.reduceMotion}
            onChange={(reduceMotion) => change({ reduceMotion })}
          />
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t.topBarSection}>
        <PanelSectionRow>
          <ToggleField
            label={t.showNetworkLabel}
            description={t.showNetworkDesc}
            checked={st.topNetwork}
            onChange={(topNetwork) => change({ topNetwork })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.showDownloadsLabel}
            description={t.showDownloadsDesc}
            checked={st.topDownloads}
            onChange={(topDownloads) => change({ topDownloads })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.showNotificationsLabel}
            description={t.showNotificationsDesc}
            checked={st.topNotifications}
            onChange={(topNotifications) => change({ topNotifications })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.showFriendsLabel}
            description={t.showFriendsDesc}
            checked={st.topFriends}
            onChange={(topFriends) => change({ topFriends })}
          />
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t.homeRowsSection}>
        <PanelSectionRow>
          <SliderField
            label={t.recentCountLabel}
            description={t.recentCountDesc}
            value={st.recentCount}
            min={MIN_RECENT_COUNT}
            max={MAX_RECENT_COUNT}
            step={1}
            showValue
            onChange={(recentCount) => change({ recentCount })}
          />
        </PanelSectionRow>
        {[0, 1, 2].map((slot) => (
          <PanelSectionRow key={slot}>
            <DropdownItem
              label={t.homeRowSlot(slot + 1)}
              rgOptions={[
                ...HOME_ROW_IDS.map((id) => ({
                  data: id,
                  label:
                    id === "favorites" ? t.rowFavorites : id === "installed" ? t.rowInstalled : t.rowShortcuts,
                })),
                { data: "none", label: t.homeRowHidden },
              ]}
              selectedOption={st.homeRows[slot] ?? "none"}
              onChange={(o) => change({ homeRows: setHomeRowSlot(st.homeRows, slot, o.data as HomeRowSlot) })}
            />
          </PanelSectionRow>
        ))}
      </PanelSection>

      <PanelSection title={t.collectionRowsSection}>
        {Array.from({ length: MAX_COLLECTION_ROWS }, (_, slot) => (
          <PanelSectionRow key={slot}>
            <DropdownItem
              label={t.collectionRowSlot(slot + 1)}
              rgOptions={[
                { data: "none", label: t.homeRowHidden },
                ...collections.map((c) => ({ data: c.id, label: c.name })),
              ]}
              selectedOption={st.homeCollectionRows[slot] ?? "none"}
              onChange={(o) =>
                change({
                  homeCollectionRows: setCollectionRowSlot(
                    st.homeCollectionRows,
                    slot,
                    o.data === "none" ? null : String(o.data),
                  ),
                })
              }
            />
          </PanelSectionRow>
        ))}
      </PanelSection>

      <PanelSection title={t.layoutSection}>
        <PanelSectionRow>
          <ToggleField
            label={t.controlCenterLabel}
            description={t.controlCenterDesc}
            checked={st.controlCenter}
            onChange={(controlCenter) => change({ controlCenter })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.steamLibraryLabel}
            description={t.steamLibraryDesc}
            checked={st.steamLibrary}
            onChange={(steamLibrary) => change({ steamLibrary })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.cleanHomeLabel}
            description={t.cleanHomeDesc}
            checked={st.hideShelves}
            onChange={(hideShelves) => change({ hideShelves })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.hideBottomBarLabel}
            description={t.hideBottomBarDesc}
            checked={st.hideBottomBar}
            onChange={(hideBottomBar) => change({ hideBottomBar })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.hideTopStatusLabel}
            description={t.hideTopStatusDesc}
            checked={st.hideTopStatus}
            onChange={(hideTopStatus) => change({ hideTopStatus })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ToggleField
            label={t.fontLabel}
            checked={st.font}
            onChange={(font) => change({ font })}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => change({ ...DEFAULT_SETTINGS })}>
            {t.resetDefaults}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t.backupSection}>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={exportSettings}>
            {t.exportSettings}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <TextField
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={t.importSettingsPlaceholder}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={importSettings}>
            {t.importSettings}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      <Diagnostics settings={st} />

      <PanelSection title={t.supportSection}>
        <PanelSectionRow>
          <div style={{ fontSize: "12px", opacity: 0.8, marginBottom: "6px" }}>
            {t.supportText}
          </div>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={openDonate}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <FaCoffee /> Buy Me a Coffee
            </span>
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <div style={{ fontSize: "11px", opacity: 0.55, textAlign: "center", width: "100%" }}>PS5 Dashboard v{VERSION}</div>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

export default definePlugin(() => {
  unloaded = false;
  setSettingsUpdater(update);
  routerHook.addRoute(LIBRARY_ROUTE, LibraryRoute, { exact: true });
  routerHook.addRoute(`${GAME_ROUTE}/:appid`, GameRoute);
  routerHook.addRoute(TROPHY_OVERVIEW_ROUTE, TrophyOverviewRoute, { exact: true });
  routerHook.addRoute(`${TROPHIES_ROUTE}/:appid`, TrophiesRoute);
  routerHook.addRoute(FRIENDS_ROUTE, FriendsRoute, { exact: true });
  routerHook.addRoute(CAPTURES_ROUTE, CapturesRoute, { exact: true });
  routerHook.addRoute(SEARCH_ROUTE, SearchRoute, { exact: true });
  startClassRetry();
  // Render only once stored settings are in, so a disabled theme never flashes on at boot.
  getSettings()
    .then((stored) => {
      settings = withDefaults(stored);
    })
    .catch((e) => console.error("[ps5-dashboard] load failed", e))
    .finally(render);

  return {
    name: "PS5 Dashboard",
    titleView: <div className={staticClasses.Title}>PS5 Dashboard</div>,
    content: <Content />,
    icon: <FaPlaystation />,
    onDismount() {
      unloaded = true;
      if (retryTimer !== undefined) window.clearInterval(retryTimer);
      syncHomePatch();
      routerHook.removeRoute(LIBRARY_ROUTE);
      routerHook.removeRoute(`${GAME_ROUTE}/:appid`);
      routerHook.removeRoute(TROPHY_OVERVIEW_ROUTE);
      routerHook.removeRoute(`${TROPHIES_ROUTE}/:appid`);
      routerHook.removeRoute(FRIENDS_ROUTE);
      routerHook.removeRoute(CAPTURES_ROUTE);
      routerHook.removeRoute(SEARCH_ROUTE);
      removeCss();
    },
  };
});
