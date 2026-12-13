import { useEffect, useState } from "react";

import { locale } from "../i18n";

export interface FriendInfo {
  steamid64: string;
  accountid: number;
  name: string;
  avatar: string;
  /** Steam's own bucket: "in-game", "online", "offline" or "watchingbroadcast". */
  online: string;
  status: string;
  game: string;
  gameIcon: string;
  /** A friend in a joinable game; the console's friends list shows the game, not a button, for now. */
  joinable: boolean;
  profileUrl: string;
}

declare const SteamClient: any;

const ONLINE_RANK: Record<string, number> = { "in-game": 0, online: 1, watchingbroadcast: 2, offline: 3 };

/** Reads the live FriendsUI store. Everything is optional-chained: it does not exist until the client loads it. */
function readFriends(): FriendInfo[] {
  try {
    const store: any = (window as any).friendStore;
    const fs: any = store?.m_FriendsUIFriendStore;
    const players: any[] = store?.allFriends ?? fs?.all_friends ?? [];
    const out: FriendInfo[] = [];
    for (const player of players) {
      const persona: any = player?.persona;
      const steamid64 = String(player?.steamid64 ?? persona?.m_steamid?.ConvertToUint64?.() ?? "");
      const name = player?.display_name ?? player?.primary_display_name ?? "";
      if (!steamid64 || !name) continue;
      out.push({
        steamid64,
        accountid: Number(player?.accountid) || 0,
        name,
        avatar: persona?.avatar_url_medium ?? persona?.avatar_url ?? "",
        online: String(persona?.online_state ?? "offline"),
        status: String(player?.localized_online_status ?? persona?.GetLocalizedOnlineStatus?.() ?? ""),
        game: String(player?.current_game_name ?? persona?.GetCurrentGameName?.() ?? ""),
        gameIcon: String(player?.current_game_icon_url ?? persona?.GetCurrentGameIconURL?.() ?? ""),
        joinable: !!persona?.is_in_joinable_game,
        profileUrl: String(persona?.GetCommunityProfileURL?.() ?? ""),
      });
    }
    out.sort(
      (a, b) =>
        (ONLINE_RANK[a.online] ?? 3) - (ONLINE_RANK[b.online] ?? 3) ||
        a.name.localeCompare(b.name, locale, { sensitivity: "base" }),
    );
    return out;
  } catch {
    return [];
  }
}

/**
 * The whole friend list with live presence. Persona and game changes fire callbacks; a 15 s poll
 * covers the first list load and anything the callbacks miss (the same belt-and-braces as the count
 * hook in useFriends.ts).
 */
export function useFriendList(): FriendInfo[] {
  const [list, setList] = useState<FriendInfo[]>(readFriends);
  useEffect(() => {
    const update = () => setList(readFriends());
    const cleanups: (() => void)[] = [];
    const fs: any = (window as any).friendStore?.m_FriendsUIFriendStore;
    for (const method of ["AddPersonaStateChangedCallback", "AddPlayerGameChangedCallback"]) {
      try {
        const handle = fs?.[method]?.(update);
        if (typeof handle?.Unregister === "function") cleanups.push(() => handle.Unregister());
        else if (typeof handle?.unregister === "function") cleanups.push(() => handle.unregister());
      } catch {
        // The FriendsUI store changed shape; the poll still keeps the list current.
      }
    }
    update();
    // FriendsUI finishes its first list load shortly after the route mounts; the 15 s poll is too slow
    // to show anything on a page that was just opened.
    const warmups = [400, 1500, 4000].map((ms) => window.setTimeout(update, ms));
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") update();
    }, 15000);
    return () => {
      window.clearInterval(timer);
      for (const warmup of warmups) window.clearTimeout(warmup);
      for (const cleanup of cleanups) cleanup();
    };
  }, []);
  return list;
}

export function openFriendChat(steamid64: string) {
  try {
    SteamClient.WebChat.ShowFriendChatDialog(steamid64);
  } catch (e) {
    console.error("[ps5-dashboard] friend chat failed", e);
  }
}
