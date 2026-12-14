import { Focusable, Navigation } from "@decky/ui";
import { ReactNode, useMemo } from "react";
import {
  MdApps,
  MdChat,
  MdChevronRight,
  MdDownload,
  MdEmojiEvents,
  MdFavorite,
  MdGroup,
  MdLocalOffer,
  MdMail,
  MdPhotoLibrary,
  MdShoppingBag,
  MdVideoLibrary,
} from "react-icons/md";

import { ActionTile, Card, FOCUSED_CLASS, GameTile, Row } from "./components";
import { useCaptures } from "./hooks/useCaptures";
import { useDataVersion } from "./hooks/useLiveData";
import { t } from "./i18n";
import {
  byRecent,
  openCaptures,
  openFriends,
  openStore,
  openTrophyOverview,
  ROUTES,
  softwareApps,
} from "./steam";

interface CardDef {
  icon: ReactNode;
  title: string;
  description: string;
  go: () => void;
}

/** Media apps shown in the Apps row; the library's software entries, most recently used first. */
const MAX_MEDIA_APPS = 12;
const MAX_MEDIA_CAPTURES = 6;

export function MediaTab({ openApps }: { openApps: () => void }) {
  const version = useDataVersion();
  const { captures } = useCaptures();
  const apps = useMemo(() => softwareApps().sort(byRecent).slice(0, MAX_MEDIA_APPS), [version]);
  const cards = useMemo<CardDef[]>(
    () => [
      { icon: <MdPhotoLibrary />, title: t.captures, description: t.capturesDesc, go: openCaptures },
      { icon: <MdEmojiEvents />, title: t.trophies, description: t.trophyOverviewDesc, go: openTrophyOverview },
      { icon: <MdVideoLibrary />, title: t.media, description: t.mediaDesc, go: () => Navigation.Navigate(ROUTES.media) },
      { icon: <MdApps />, title: t.viewApps, description: t.appsDesc, go: openApps },
      { icon: <MdShoppingBag />, title: t.storeTitle, description: t.storeDesc, go: () => openStore() },
      { icon: <MdLocalOffer />, title: t.specialsTitle, description: t.specialsDesc, go: () => openStore("specials") },
      { icon: <MdFavorite />, title: t.wishlistTitle, description: t.wishlistDesc, go: () => openStore("wishlist") },
      { icon: <MdGroup />, title: t.friendsTitle, description: t.gameBaseDesc, go: () => openFriends() },
      { icon: <MdChat />, title: t.gameBaseTitle, description: t.gameBaseDesc, go: () => Navigation.NavigateToChat() },
      { icon: <MdMail />, title: t.invitesTitle, description: t.invitesDesc, go: () => Navigation.NavigateToInvites() },
      { icon: <MdDownload />, title: t.downloads, description: t.downloadsDesc, go: () => Navigation.Navigate(ROUTES.downloads) },
      {
        icon: <MdShoppingBag />,
        title: t.communityTitle,
        description: t.communityDesc,
        go: () => Navigation.NavigateToSteamWeb("https://steamcommunity.com/"),
      },
    ],
    [openApps],
  );

  return (
    <Focusable className="psd-page psd-media" flow-children="column">
      {apps.length > 0 && (
        <Row title={t.mediaApps}>
          {apps.map((app) => (
            <GameTile key={app.appid} app={app} size="small" />
          ))}
        </Row>
      )}

      {captures.length > 0 && (
        <Row title={t.mediaRecentCaptures}>
          {captures.slice(0, MAX_MEDIA_CAPTURES).map((capture) => (
            <Focusable
              key={capture.key}
              className="psd-media-capture"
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
          <ActionTile icon={<MdChevronRight />} label={t.seeAll} size="small" onActivate={openCaptures} />
        </Row>
      )}

      <section className="psd-section">
        <h2 className="psd-section-title">{t.mediaStore}</h2>
        <Focusable className="psd-cards psd-media-cards" flow-children="grid">
          {cards.map((c, i) => (
            <Card
              key={c.title}
              icon={c.icon}
              title={c.title}
              description={c.description}
              accent={i === 0}
              onActivate={c.go}
            />
          ))}
        </Focusable>
      </section>
      <div className="psd-media-bottom-space" />
    </Focusable>
  );
}
