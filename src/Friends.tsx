import { Focusable, Navigation } from "@decky/ui";
import { useState } from "react";
import { MdGroup, MdMoreHoriz, MdSportsEsports } from "react-icons/md";

import { FOCUSED_CLASS, useFocusHook } from "./components";
import { FriendInfo, openFriendChat, useFriendList } from "./hooks/useFriendList";
import { t } from "./i18n";
import { PageHeader, RoutePage } from "./RoutePage";
import { consumeFriendsFilter } from "./steam";

export function FriendRow({ friend, preferredFocus }: { friend: FriendInfo; preferredFocus?: boolean }) {
  const ref = useFocusHook();
  const playing = friend.online === "in-game";
  return (
    <Focusable
      ref={ref}
      className={`psd-friend psd-friend-${friend.online}`}
      focusClassName={FOCUSED_CLASS}
      noFocusRing
      preferredFocus={preferredFocus}
      onActivate={() => openFriendChat(friend.steamid64)}
      onOptionsButton={() => friend.profileUrl && Navigation.NavigateToSteamWeb(friend.profileUrl)}
      onOptionsActionDescription={friend.profileUrl ? t.viewProfile : undefined}
      onOKActionDescription={t.message}
    >
      <div className="psd-friend-avatar">
        {friend.avatar ? <img src={friend.avatar} alt="" loading="lazy" decoding="async" /> : <MdGroup />}
        <span className={`psd-friend-dot psd-${playing ? "ingame" : friend.online === "offline" ? "offline" : "online"}`} />
      </div>
      <div className="psd-friend-body">
        <div className="psd-friend-name">{friend.name}</div>
        <div className={`psd-friend-status${playing ? " psd-playing" : ""}`}>
          {playing ? (
            <>
              <MdSportsEsports />
              {friend.game ? t.friendPlaying(friend.game) : friend.status}
            </>
          ) : (
            friend.status || t.friendOffline
          )}
        </div>
      </div>
      {playing && friend.gameIcon && <img className="psd-friend-game" src={friend.gameIcon} alt="" loading="lazy" />}
      <MdMoreHoriz className="psd-friend-more" />
    </Focusable>
  );
}

function Group({
  title,
  friends,
  start,
}: {
  title: string;
  friends: FriendInfo[];
  start: number;
}) {
  if (friends.length === 0) return null;
  return (
    <>
      <div className="psd-friend-group-title">
        {title}
        <span>{friends.length}</span>
      </div>
      {friends.map((friend, i) => (
        <FriendRow key={friend.steamid64} friend={friend} preferredFocus={start + i === 0} />
      ))}
    </>
  );
}

export function FriendsPage() {
  const friends = useFriendList();
  const [filterGame, setFilterGame] = useState<string | null>(() => consumeFriendsFilter());
  const playing = friends.filter((f) => f.online === "in-game");
  const online = friends.filter((f) => f.online === "online" || f.online === "watchingbroadcast");
  const offline = friends.filter((f) => f.online === "offline");
  const playingThisGame = filterGame ? playing.filter((f) => f.game === filterGame) : [];

  return (
    <RoutePage className="psd-friends-page">
      <PageHeader
        title={t.friendsTitle}
        subtitle={
          filterGame
            ? t.friendPlaying(filterGame)
            : t.friendsOnline(friends.filter((f) => f.online !== "offline").length)
        }
        icon={<MdGroup />}
        action={
          filterGame ? (
            <Focusable
              className="psd-chip psd-route-action"
              focusClassName={FOCUSED_CLASS}
              noFocusRing
              onActivate={() => setFilterGame(null)}
              onOKActionDescription={t.showAllFriends}
            >
              {t.showAllFriends}
            </Focusable>
          ) : undefined
        }
      />
      {filterGame ? (
        playingThisGame.length === 0 ? (
          <div className="psd-route-empty">{t.friendsNobodyPlaying}</div>
        ) : (
          <Focusable className="psd-vlist psd-friend-list" flow-children="column">
            <Group title={t.friendsWhoPlay} friends={playingThisGame} start={0} />
          </Focusable>
        )
      ) : friends.length === 0 ? (
        <div className="psd-route-empty">{t.friendsEmpty}</div>
      ) : (
        <Focusable className="psd-vlist psd-friend-list" flow-children="column">
          <Group title={t.friendsPlayingShort} friends={playing} start={0} />
          <Group title={t.friendsOnlineTitle} friends={online} start={playing.length} />
          <Group title={t.friendsOfflineTitle} friends={offline} start={playing.length + online.length} />
        </Focusable>
      )}
    </RoutePage>
  );
}
