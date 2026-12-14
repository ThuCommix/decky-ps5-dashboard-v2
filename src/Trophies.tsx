import { Focusable } from "@decky/ui";
import { useMemo, useState } from "react";
import { MdChevronRight, MdEmojiEvents } from "react-icons/md";

import { FOCUSED_CLASS, useFocusHook } from "./components";
import { useTrophies, useTrophyOverview } from "./gameinfo";
import { useDataVersion } from "./hooks/useLiveData";
import { t } from "./i18n";
import { PageHeader, RoutePage } from "./RoutePage";
import { appByAppId, APP_TYPE_SHORTCUT, openAchievements, openTrophies } from "./steam";
import { summarizeTrophies } from "./trophyStats";
import { trophyLabel, tierName } from "./trophiesText";

type Filter = "all" | "earned" | "locked";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: t.trophyAll },
  { id: "earned", label: t.trophyEarned },
  { id: "locked", label: t.trophyLocked },
];

function Chip({ active, label, onActivate, preferredFocus }: { active: boolean; label: string; onActivate: () => void; preferredFocus?: boolean }) {
  return (
    <Focusable
      className={`psd-chip${active ? " psd-active" : ""}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={onActivate}
      onOKActionDescription={label}
    >
      {label}
    </Focusable>
  );
}

/** One achievement as a PS5 trophy row: tier glyph, name, description, rarity and state. */
export function TrophyRow({
  trophy,
  preferredFocus,
  onActivate,
}: {
  trophy: import("./gameinfo").Trophy;
  preferredFocus?: boolean;
  onActivate?: () => void;
}) {
  const hidden = trophy.hidden && !trophy.achieved;
  const ref = useFocusHook();
  return (
    <Focusable
      ref={ref}
      className={`psd-trophy ${trophy.achieved ? "psd-earned" : "psd-locked"} psd-tier-${trophy.tier}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={onActivate ?? (() => undefined)}
    >
      <div className="psd-trophy-icon">
        {trophy.image ? (
          <img src={trophy.image} loading="lazy" decoding="async" alt="" />
        ) : (
          <MdEmojiEvents />
        )}
      </div>
      <div className="psd-trophy-body">
        <div className="psd-trophy-name">
          {hidden ? t.trophyHiddenName(tierName(trophy.tier)) : trophy.name}
        </div>
        <div className="psd-trophy-desc">{hidden ? t.trophyHidden : trophy.description}</div>
        {trophy.progress && trophy.progress.max > 0 && (
          <div className="psd-trophy-progress">
            <div className="psd-bar">
              <div
                className="psd-bar-fill"
                style={{ transform: `scaleX(${Math.min(1, trophy.progress.current / trophy.progress.max)})` }}
              />
            </div>
            <span>
              {trophy.progress.current} / {trophy.progress.max}
            </span>
          </div>
        )}
      </div>
      <div className="psd-trophy-meta">
        <span className={`psd-tier-pill psd-tier-${trophy.tier}`}>{tierName(trophy.tier)}</span>
        <span className="psd-trophy-rarity">
          {trophy.tier === "platinum"
            ? trophy.achieved
              ? t.trophyEarned
              : t.trophyLocked
            : trophy.achieved
              ? trophy.unlockedAt
                ? t.trophyUnlockedOn(trophyLabel(trophy.unlockedAt))
                : t.trophyEarned
              : t.trophyRarity(Math.max(1, Math.round(trophy.percent)))}
        </span>
      </div>
    </Focusable>
  );
}

export function TrophiesPage({ appid }: { appid: number }) {
  const version = useDataVersion();
  const app = useMemo(() => appByAppId(appid), [appid, version]);
  const loaded = useTrophies(app);
  const [filter, setFilter] = useState<Filter>("all");
  const set = loaded.state === "done" ? loaded.value : null;
  const pct = set && set.total > 0 ? Math.round((set.done / set.total) * 100) : 0;
  const items = set
    ? set.items.filter((trophy) =>
        filter === "all" ? true : filter === "earned" ? trophy.achieved : !trophy.achieved,
      )
    : [];

  return (
    <RoutePage className="psd-trophies-page">
      <PageHeader
        title={app?.display_name ?? t.trophies}
        subtitle={set ? t.trophyHeader(set.done, set.total, pct) : t.loading}
        icon={
          app ? (
            <img
              className="psd-route-game-icon"
              src={`https://shared.steamstatic.com/store_item_assets/steam/apps/${app.appid}/capsule_231x87.jpg`}
              alt=""
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <MdEmojiEvents />
          )
        }
        action={
          app && app.app_type !== APP_TYPE_SHORTCUT ? (
            <Focusable
              className="psd-chip psd-route-action"
              focusClassName={FOCUSED_CLASS}
              noFocusRing
              onActivate={() => openAchievements(app)}
              onOKActionDescription={t.details}
            >
              {t.trophySteamPage}
              <MdChevronRight />
            </Focusable>
          ) : undefined
        }
      />

      {!set ? (
        <div className="psd-route-empty">{loaded.state === "loading" ? t.loading : t.trophyEmpty}</div>
      ) : (
        <>
          <div className="psd-trophy-overview">
            <div className="psd-trophy-total">
              <div className="psd-trophy-total-pct">{pct}%</div>
              <div className="psd-bar psd-trophy-total-bar">
                <div className="psd-bar-fill" style={{ transform: `scaleX(${set.total ? set.done / set.total : 0})` }} />
              </div>
              <div className="psd-route-sub">{t.trophyTotal(set.done, set.total)}</div>
            </div>
            <div className="psd-tier-cards">
              {(["platinum", "gold", "silver", "bronze"] as const).map((tier) => (
                <div key={tier} className={`psd-tier-card psd-tier-${tier}`}>
                  <MdEmojiEvents />
                  <div>
                    <div className="psd-tier-card-count">
                      {set.tiers[tier].earned}
                      <span>/{set.tiers[tier].total}</span>
                    </div>
                    <div className="psd-tier-card-label">{tierName(tier)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Focusable className="psd-chips psd-trophy-filters" flow-children="row">
            {FILTERS.map((f) => (
              <Chip
                key={f.id}
                active={filter === f.id}
                label={f.label}
                onActivate={() => setFilter(f.id)}
              />
            ))}
          </Focusable>

          {items.length === 0 ? (
            <div className="psd-route-empty">{filter === "earned" ? t.trophyNoneEarned : t.trophyNoneLocked}</div>
          ) : (
            <Focusable className="psd-vlist psd-trophy-list" flow-children="column">
              {items.map((trophy, i) => (
                <TrophyRow key={trophy.id} trophy={trophy} preferredFocus={i === 0} />
              ))}
            </Focusable>
          )}
        </>
      )}
    </RoutePage>
  );
}

const GAME_TIER_ORDER = ["platinum", "gold", "silver", "bronze"] as const;

/** A game with its trophy progress, for the profile-wide overview list. */
function GameTrophyRow({ app, set, preferredFocus }: { app: import("./steam").App; set: import("./trophyParse").TrophySet; preferredFocus?: boolean }) {
  const ref = useFocusHook();
  const pct = set.total > 0 ? Math.round((set.done / set.total) * 100) : 0;
  return (
    <Focusable
      ref={ref}
      className="psd-trophy-game"
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={() => openTrophies(app)}
      onOKActionDescription={t.viewTrophies}
    >
      <img
        className="psd-trophy-game-art"
        src={`https://shared.steamstatic.com/store_item_assets/steam/apps/${app.appid}/capsule_231x87.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
        }}
      />
      <div className="psd-trophy-game-body">
        <div className="psd-trophy-game-name">{app.display_name}</div>
        <div className="psd-bar">
          <div className="psd-bar-fill" style={{ transform: `scaleX(${set.total ? set.done / set.total : 0})` }} />
        </div>
      </div>
      <div className="psd-trophy-game-meta">
        <div className="psd-trophy-game-pct">{pct}%</div>
        <div className="psd-trophy-game-tiers">
          {GAME_TIER_ORDER.map((tier) =>
            set.tiers[tier].earned > 0 ? (
              <span key={tier} className={`psd-tier-text psd-tier-${tier}`}>
                {tierName(tier)} {set.tiers[tier].earned}
              </span>
            ) : null,
          )}
        </div>
      </div>
    </Focusable>
  );
}

/** Profile-wide trophies: level, tier totals and every installed game with a trophy set. */
export function TrophyOverviewPage() {
  const { loading, scanned, total, games } = useTrophyOverview();
  const summary = useMemo(() => summarizeTrophies(games.map((g) => g.set)), [games]);
  const sorted = useMemo(
    () =>
      [...games].sort(
        (a, b) =>
          b.set.done / b.set.total - a.set.done / a.set.total ||
          b.set.done - a.set.done ||
          a.app.display_name.localeCompare(b.app.display_name),
      ),
    [games],
  );
  const level = summary.level;
  const pct = Math.round(summary.completion * 100);

  return (
    <RoutePage className="psd-trophy-overview-page">
      <PageHeader
        title={t.trophies}
        subtitle={loading ? t.trophyScanProgress(scanned, total) : t.trophyLevelLine(level.level, summary.points)}
        icon={<MdEmojiEvents />}
      />

      <div className="psd-trophy-overview">
        <div className="psd-trophy-total psd-trophy-level">
          <div className="psd-trophy-level-label">{t.trophyLevelLabel}</div>
          <div className="psd-trophy-total-pct">{t.trophyLevel(level.level)}</div>
          <div className="psd-bar psd-trophy-total-bar">
            <div className="psd-bar-fill" style={{ transform: `scaleX(${level.need > 0 ? level.into / level.need : 0})` }} />
          </div>
          <div className="psd-route-sub">{t.trophyPoints(summary.points)}</div>
        </div>
        <div className="psd-tier-cards">
          {GAME_TIER_ORDER.map((tier) => (
            <div key={tier} className={`psd-tier-card psd-tier-${tier}`}>
              <MdEmojiEvents />
              <div>
                <div className="psd-tier-card-count">{summary.tiers[tier]}</div>
                <div className="psd-tier-card-label">{tierName(tier)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="psd-trophy-overview-total">
        <div className="psd-trophy-overview-pct">{pct}%</div>
        <div className="psd-trophy-overview-total-body">
          <div className="psd-route-sub">{t.trophyTotal(summary.done, summary.total)}</div>
          <div className="psd-route-sub">{t.trophyGamesSummary(summary.completedGames, summary.games)}</div>
        </div>
      </div>

      <h2 className="psd-section-title psd-trophy-games-title">{t.trophyGamesTitle}</h2>
      {sorted.length === 0 ? (
        <div className="psd-route-empty">{loading ? t.loading : t.trophyNoGames}</div>
      ) : (
        <Focusable className="psd-vlist psd-trophy-games" flow-children="column">
          {sorted.map((g, i) => (
            <GameTrophyRow key={g.app.appid} app={g.app} set={g.set} preferredFocus={i === 0} />
          ))}
        </Focusable>
      )}
    </RoutePage>
  );
}
