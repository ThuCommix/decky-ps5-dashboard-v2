import { Focusable } from "@decky/ui";
import { useMemo } from "react";
import {
  MdChevronRight,
  MdEmojiEvents,
  MdPublic,
  MdMoreHoriz,
  MdPhotoLibrary,
  MdPlayArrow,
  MdPushPin,
  MdSettings,
  MdShoppingBag,
} from "react-icons/md";

import { Art, Button, FOCUSED_CLASS } from "./components";
import { bestPlaytime, formatDuration, usePlaytime, useTrophies } from "./gameinfo";
import { useCaptures } from "./hooks/useCaptures";
import { useFriendList } from "./hooks/useFriendList";
import { useDataVersion } from "./hooks/useLiveData";
import { useFriendsPlaying } from "./hooks/useFriends";
import { useSettings } from "./hooks/useSettings";
import { t } from "./i18n";
import { GameCards } from "./InfoCards";
import { FriendRow } from "./Friends";
import { PageHeader, RoutePage } from "./RoutePage";
import { currentSettings, togglePinnedApp, updateSettings } from "./settings";
import {
  APP_TYPE_SHORTCUT,
  appByAppId,
  heroUrls,
  lastPlayedText,
  launch,
  logoUrls,
  openAchievements,
  openCaptures,
  openCommunityHub,
  openDetails,
  openGameMenu,
  openFriends,
  openProperties,
  openStore,
  openTrophies,
  playtimeText,
  runningAppId,
} from "./steam";
import { tierName, trophyLabel } from "./trophiesText";
import { TrophyRow } from "./Trophies";

/** A compact tile under the hero: one number and a label. */
function StatPill({ value, label, accent }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className={`psd-hub-stat${accent ? " psd-hub-stat-accent" : ""}`}>
      <div className="psd-hub-stat-value">{value}</div>
      <div className="psd-hub-stat-label">{label}</div>
    </div>
  );
}

export function GameHubPage({ appid }: { appid: number }) {
  const version = useDataVersion();
  const settings = useSettings();
  const app = useMemo(() => appByAppId(appid), [appid, version]);
  const played = bestPlaytime(app, usePlaytime(app));
  const friends = useFriendsPlaying(app?.appid);
  const allFriends = useFriendList();
  const friendsHere = useMemo(
    () => allFriends.filter((f) => f.online === "in-game" && friends.includes(f.name)),
    [allFriends, friends],
  );
  const { captures } = useCaptures();
  const gameCaptures = useMemo(
    () => captures.filter((c) => c.appid === appid).slice(0, 8),
    [captures, appid],
  );
  const loadedTrophies = useTrophies(app);
  const trophySet = loadedTrophies.state === "done" ? loadedTrophies.value : null;

  if (!app) {
    return (
      <RoutePage className="psd-hub-page">
        <PageHeader title={t.gameHub} />
        <div className="psd-route-empty">{t.empty}</div>
      </RoutePage>
    );
  }

  const running = runningAppId() === app.appid;
  const playable = app.installed || app.app_type === APP_TYPE_SHORTCUT;
  const label = running ? t.resume : playable ? t.play : t.viewGame;
  const sub = [lastPlayedText(app), playtimeText(app, Math.round(played / 60)), friends.length ? t.friendsPlaying(friends.length) : ""]
    .filter(Boolean)
    .join("  ·  ");
  const pct = trophySet && trophySet.total > 0 ? Math.round((trophySet.done / trophySet.total) * 100) : 0;
  const recent = trophySet
    ? trophySet.items.filter((tr) => tr.achieved && tr.tier !== "platinum").slice(0, 4)
    : [];

  return (
    <RoutePage className="psd-hub-page">
      <PageHeader
        title={t.gameHub}
        subtitle={app.display_name}
        icon={
          <img
            className="psd-route-game-icon"
            src={`https://shared.steamstatic.com/store_item_assets/steam/apps/${app.appid}/capsule_231x87.jpg`}
            alt=""
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        }
        action={
          <Focusable
            className="psd-chip psd-route-action"
            focusClassName={FOCUSED_CLASS}
            noFocusRing
            onActivate={() => openDetails(app)}
            onOKActionDescription={t.details}
          >
            {t.details}
            <MdChevronRight />
          </Focusable>
        }
      />

      <div className="psd-hub-hero">
        <Art className="psd-hub-art" sources={heroUrls(app)} />
        <div className="psd-hub-shade" />
        <div className="psd-hub-hero-body">
          <Art
            className="psd-hub-logo"
            sources={logoUrls(app)}
            fallback={<div className="psd-hub-title">{app.display_name}</div>}
          />
          <div className="psd-hub-sub">{sub}</div>
          <Focusable className="psd-buttons psd-hub-buttons" flow-children="row">
            <Button label={label} preferredFocus onActivate={() => launch(app)}>
              {playable && <MdPlayArrow />}
              {label}
            </Button>
            <Button round label={t.moreOptions} onActivate={(anchor) => openGameMenu(app, anchor)}>
              <MdMoreHoriz />
            </Button>
            <Button round label={t.trophies} onActivate={() => openTrophies(app)}>
              <MdEmojiEvents />
            </Button>
            <Button
              round
              label={settings.pinnedApps.includes(app.appid) ? t.unpinFromHome : t.pinToHome}
              active={settings.pinnedApps.includes(app.appid)}
              onActivate={() => updateSettings({ pinnedApps: togglePinnedApp(currentSettings().pinnedApps, app.appid) })}
            >
              <MdPushPin />
            </Button>
          </Focusable>
        </div>
      </div>

      <div className="psd-hub-stats">
        {trophySet ? (
          <Focusable
            className="psd-hub-trophy-link"
            focusClassName={FOCUSED_CLASS}
            noFocusRing
            onActivate={() => openTrophies(app)}
            onOKActionDescription={t.viewTrophies}
          >
            <div className="psd-hub-trophy-head">
              <MdEmojiEvents />
              <span>{t.trophies}</span>
              <span className="psd-hub-trophy-pct">{pct}%</span>
            </div>
            <div className="psd-bar">
              <div
                className="psd-bar-fill"
                style={{ transform: `scaleX(${trophySet.total ? trophySet.done / trophySet.total : 0})` }}
              />
            </div>
            <div className="psd-hub-trophy-tiers">
              {(["platinum", "gold", "silver", "bronze"] as const).map((tier) => (
                <span key={tier} className={`psd-tier-text psd-tier-${tier}`}>
                  {tierName(tier)} {trophySet.tiers[tier].earned}/{trophySet.tiers[tier].total}
                </span>
              ))}
            </div>
          </Focusable>
        ) : (
          <StatPill value="—" label={t.trophies} />
        )}
        <StatPill value={friends.length ? String(friends.length) : "—"} label={t.friendsPlayingShort} accent={friends.length > 0} />
        <StatPill value={played > 0 ? formatDuration(played) : "—"} label={t.cardPlaytime} />
      </div>

      {app.app_type !== APP_TYPE_SHORTCUT && <GameCards app={app} onFocus={() => undefined} />}

      {friendsHere.length > 0 && (
        <section className="psd-hub-section">
          <div className="psd-hub-section-head">
            <h2 className="psd-section-title">{t.friendsWhoPlay}</h2>
            <Focusable
              className="psd-chip"
              focusClassName={FOCUSED_CLASS}
              noFocusRing
              onActivate={() => openFriends(app.display_name)}
              onOKActionDescription={t.seeAll}
            >
              {t.seeAll}
              <MdChevronRight />
            </Focusable>
          </div>
          <Focusable className="psd-vlist psd-hub-friends" flow-children="column">
            {friendsHere.map((friend) => (
              <FriendRow key={friend.steamid64} friend={friend} />
            ))}
          </Focusable>
        </section>
      )}

      {gameCaptures.length > 0 && (
        <section className="psd-hub-section">
          <div className="psd-hub-section-head">
            <h2 className="psd-section-title">
              {t.captures} <span className="psd-lib-count">{gameCaptures.length}</span>
            </h2>
            <Focusable
              className="psd-chip"
              focusClassName={FOCUSED_CLASS}
              noFocusRing
              onActivate={openCaptures}
              onOKActionDescription={t.seeAll}
            >
              {t.seeAll}
              <MdChevronRight />
            </Focusable>
          </div>
          <Focusable className="psd-row psd-hub-captures" flow-children="row">
            {gameCaptures.map((capture) => (
              <Focusable
                key={capture.key}
                className="psd-hub-capture"
                focusClassName={FOCUSED_CLASS}
                noFocusRing
                onActivate={openCaptures}
                onOKActionDescription={t.open}
              >
                {capture.url ? (
                  <img src={capture.url} alt="" loading="lazy" decoding="async" />
                ) : (
                  <div className="psd-capture-empty">
                    <MdPhotoLibrary />
                  </div>
                )}
              </Focusable>
            ))}
          </Focusable>
        </section>
      )}

      <section className="psd-hub-section">
        <div className="psd-hub-section-head">
          <h2 className="psd-section-title">{t.recentTrophies}</h2>
          <Focusable
            className="psd-chip"
            focusClassName={FOCUSED_CLASS}
            noFocusRing
            onActivate={() => openTrophies(app)}
            onOKActionDescription={t.viewTrophies}
          >
            {t.viewTrophies}
            <MdChevronRight />
          </Focusable>
        </div>
        {recent.length > 0 ? (
          <Focusable className="psd-vlist psd-hub-trophies" flow-children="column">
            {recent.map((trophy) => (
              <TrophyRow key={trophy.id} trophy={trophy} onActivate={() => openTrophies(app)} />
            ))}
          </Focusable>
        ) : (
          <div className="psd-route-empty">{trophySet ? t.trophyNoneEarned : t.trophyEmpty}</div>
        )}
      </section>

      <Focusable className="psd-hub-actions" flow-children="row">
        <Focusable
          className="psd-chip"
          focusClassName={FOCUSED_CLASS}
          noFocusRing
          onActivate={() => openStore(`app/${app.appid}`)}
          onOKActionDescription={t.storeTitle}
        >
          <MdShoppingBag /> {t.storeTitle}
        </Focusable>
        <Focusable
          className="psd-chip"
          focusClassName={FOCUSED_CLASS}
          noFocusRing
          onActivate={() => openCommunityHub(app)}
          onOKActionDescription={t.communityHub}
        >
          <MdPublic /> {t.communityHub}
        </Focusable>
        {app.app_type !== APP_TYPE_SHORTCUT && (
          <Focusable
            className="psd-chip"
            focusClassName={FOCUSED_CLASS}
            noFocusRing
            onActivate={() => openAchievements(app)}
            onOKActionDescription={t.trophySteamPage}
          >
            <MdEmojiEvents /> {t.trophySteamPage}
          </Focusable>
        )}
        <Focusable
          className="psd-chip"
          focusClassName={FOCUSED_CLASS}
          noFocusRing
          onActivate={() => openProperties(app)}
          onOKActionDescription={t.manageGame}
        >
          <MdSettings /> {t.manageGame}
        </Focusable>
        {recent[0] && (
          <span className="psd-hub-updated">{t.trophyLastUnlock(trophyLabel(recent[0].unlockedAt))}</span>
        )}
      </Focusable>
    </RoutePage>
  );
}
