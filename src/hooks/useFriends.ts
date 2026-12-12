import { useEffect, useRef, useState } from "react";

/** friendStore is Steam's FriendsUI store, already used for the profile avatar in steam.ts. */
function store(): any {
  return (window as any).friendStore;
}

function friendNamesInGame(appid: number): string[] {
  try {
    const list = store()?.GetFriendsInGame?.(appid);
    if (!Array.isArray(list)) return [];
    return list
      .map((p: any) => p?.display_name ?? p?.persona?.m_strPlayerName ?? p?.m_strPlayerName ?? "")
      .filter((name: unknown): name is string => typeof name === "string" && name.length > 0);
  } catch {
    return [];
  }
}

function onlineFriendCount(): number {
  try {
    const f = store();
    if (typeof f?.GetOnlineFriendCount === "function") return Math.max(0, Number(f.GetOnlineFriendCount()) || 0);
    const list = f?.m_FriendsUIFriendStore?.online_friends;
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
}

/**
 * Subscribes to Steam's friend state changes and returns a reader plus cleanup. Steam updates the
 * store in place, so a slow poll covers the cases its callbacks don't fire for (e.g. the list
 * finishing its initial load).
 */
function useFriendSubscription(read: () => void) {
  // The callers' readers change with their arguments (e.g. the selected app); keep the latest one.
  const current = useRef(read);
  current.current = read;

  useEffect(() => {
    const fire = () => current.current();
    fire();
    const cleanups: (() => void)[] = [];
    const fs = store()?.m_FriendsUIFriendStore;
    for (const method of ["AddPersonaStateChangedCallback", "AddPlayerGameChangedCallback"]) {
      try {
        const handle = fs?.[method]?.(fire);
        if (typeof handle?.Unregister === "function") cleanups.push(() => handle.Unregister());
        else if (typeof handle?.unregister === "function") cleanups.push(() => handle.unregister());
      } catch {
        /* not in this client */
      }
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") fire();
    }, 15_000);
    return () => {
      for (const off of cleanups) {
        try {
          off();
        } catch {
          /* already dropped */
        }
      }
      window.clearInterval(timer);
    };
  }, []);
}

/** How many friends are online right now. */
export function useOnlineFriends(): number {
  const [count, setCount] = useState(onlineFriendCount);
  useFriendSubscription(() =>
    setCount((prev) => {
      const next = onlineFriendCount();
      return prev === next ? prev : next;
    }),
  );
  return count;
}

/** The display names of friends playing `appid`, for the "N friends are playing" line on the hero. */
export function useFriendsPlaying(appid: number | undefined): string[] {
  const [names, setNames] = useState<string[]>(() => (appid ? friendNamesInGame(appid) : []));

  useEffect(() => {
    setNames(appid ? friendNamesInGame(appid) : []);
  }, [appid]);

  useFriendSubscription(() => {
    const next = appid ? friendNamesInGame(appid) : [];
    setNames((prev) => (prev.length === next.length && prev.every((name, i) => name === next[i]) ? prev : next));
  });

  return names;
}
