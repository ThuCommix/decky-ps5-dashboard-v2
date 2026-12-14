import { Focusable, Navigation, TextField } from "@decky/ui";
import { ReactNode, useMemo, useState } from "react";
import {
  MdApps,
  MdChat,
  MdDownload,
  MdElectricBolt,
  MdEmojiEvents,
  MdFavorite,
  MdGroup,
  MdLocalOffer,
  MdMail,
  MdPerson,
  MdPhotoLibrary,
  MdSearch,
  MdSettings,
  MdShoppingBag,
  MdWifi,
} from "react-icons/md";

import { Card, GameTile } from "./components";
import { FriendRow } from "./Friends";
import { useFriendList } from "./hooks/useFriendList";
import { useDataVersion } from "./hooks/useLiveData";
import { locale, t } from "./i18n";
import { PageHeader, RoutePage } from "./RoutePage";
import {
  gameApps,
  LIBRARY_ROUTE,
  openCaptures,
  openFriends,
  openNetworkSettings,
  openStore,
  openTrophyOverview,
  recentApps,
  ROUTES,
  softwareApps,
} from "./steam";

interface SearchAction {
  icon: ReactNode;
  title: string;
  description: string;
  go: () => void;
}

function searchActions(): SearchAction[] {
  return [
    { icon: <MdShoppingBag />, title: t.storeTitle, description: t.storeDesc, go: () => openStore() },
    { icon: <MdLocalOffer />, title: t.specialsTitle, description: t.specialsDesc, go: () => openStore("specials") },
    { icon: <MdFavorite />, title: t.wishlistTitle, description: t.wishlistDesc, go: () => openStore("wishlist") },
    { icon: <MdDownload />, title: t.downloads, description: t.downloadsDesc, go: () => Navigation.Navigate(ROUTES.downloads) },
    { icon: <MdSettings />, title: t.settings, description: t.settingsDesc, go: () => Navigation.Navigate(ROUTES.settings) },
    { icon: <MdWifi />, title: t.networkSettingsTitle, description: t.networkSettingsDesc, go: openNetworkSettings },
    { icon: <MdGroup />, title: t.friendsTitle, description: t.gameBaseDesc, go: () => openFriends() },
    { icon: <MdEmojiEvents />, title: t.trophies, description: t.trophyOverviewDesc, go: openTrophyOverview },
    { icon: <MdPhotoLibrary />, title: t.captures, description: t.capturesDesc, go: openCaptures },
    { icon: <MdChat />, title: t.gameBaseTitle, description: t.gameBaseDesc, go: () => Navigation.NavigateToChat() },
    { icon: <MdMail />, title: t.invitesTitle, description: t.invitesDesc, go: () => Navigation.NavigateToInvites() },
    {
      icon: <MdPerson />,
      title: t.profile,
      description: t.profileDesc,
      go: () => Navigation.NavigateToSteamWeb("https://steamcommunity.com/my/"),
    },
    { icon: <MdApps />, title: t.library, description: t.libraryDesc, go: () => Navigation.Navigate(LIBRARY_ROUTE) },
    { icon: <MdElectricBolt />, title: t.powerTitle, description: t.powerDesc, go: () => Navigation.OpenPowerMenu() },
  ];
}

const RECENT_SEARCH_RESULTS = 12;
const MAX_APP_RESULTS = 60;
const MAX_ACTION_RESULTS = 8;
const MAX_FRIEND_RESULTS = 20;

/** PS5-style search: one field over the library, shortcuts and friends. */
export function SearchPage() {
  const version = useDataVersion();
  const friends = useFriendList();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase(locale);

  const apps = useMemo(() => {
    const seen = new Set<number>();
    const all = [...gameApps(), ...softwareApps()].filter((a) => {
      if (seen.has(a.appid)) return false;
      seen.add(a.appid);
      return true;
    });
    if (!needle) return recentApps(RECENT_SEARCH_RESULTS).filter((a) => seen.has(a.appid));
    const matched = all
      .filter((a) => a.display_name.toLocaleLowerCase(locale).includes(needle))
      .sort((a, b) => a.display_name.localeCompare(b.display_name, locale, { sensitivity: "base" }));
    return matched.slice(0, MAX_APP_RESULTS);
  }, [needle, version]);

  const actions = useMemo(() => {
    if (!needle) return [];
    return searchActions()
      .filter(
        (a) =>
          a.title.toLocaleLowerCase(locale).includes(needle) ||
          a.description.toLocaleLowerCase(locale).includes(needle),
      )
      .slice(0, MAX_ACTION_RESULTS);
  }, [needle]);

  const matchedFriends = useMemo(() => {
    if (!needle) return [];
    return friends
      .filter((f) => f.name.toLocaleLowerCase(locale).includes(needle))
      .slice(0, MAX_FRIEND_RESULTS);
  }, [needle, friends]);

  const nothing = needle.length > 0 && apps.length === 0 && actions.length === 0 && matchedFriends.length === 0;

  return (
    <RoutePage className="psd-search-page">
      <PageHeader
        title={t.searchTitle}
        subtitle={needle ? t.searchResultsSub(apps.length + actions.length + matchedFriends.length) : t.searchSub}
        icon={<MdSearch />}
      />
      <div className="psd-search-field">
        <TextField
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          bShowClearAction
          bAlwaysShowClearAction={query.length > 0}
        />
      </div>

      {!needle && <div className="psd-search-hint">{t.searchHint}</div>}
      {nothing && <div className="psd-route-empty">{t.searchNoResults}</div>}

      {actions.length > 0 && (
        <section className="psd-search-section">
          <h2 className="psd-section-title psd-search-title">{t.searchShortcuts}</h2>
          <Focusable className="psd-search-cards" flow-children="grid">
            {actions.map((action, i) => (
              <Card
                key={action.title}
                icon={action.icon}
                title={action.title}
                description={action.description}
                accent={i === 0}
                onActivate={action.go}
              />
            ))}
          </Focusable>
        </section>
      )}

      {matchedFriends.length > 0 && (
        <section className="psd-search-section">
          <h2 className="psd-section-title psd-search-title">{t.searchFriends}</h2>
          <Focusable className="psd-vlist psd-search-friends" flow-children="column">
            {matchedFriends.map((friend) => (
              <FriendRow key={friend.steamid64} friend={friend} />
            ))}
          </Focusable>
        </section>
      )}

      {apps.length > 0 && (
        <section className="psd-search-section">
          <h2 className="psd-section-title psd-search-title">
            {needle ? t.searchGames : t.searchRecent}
            <span className="psd-lib-count">{apps.length}</span>
          </h2>
          <Focusable className="psd-search-results" flow-children="grid" key={needle}>
            {apps.map((app, i) => (
              <GameTile key={app.appid} app={app} size="small" preferredFocus={i === 0} />
            ))}
          </Focusable>
        </section>
      )}
    </RoutePage>
  );
}
