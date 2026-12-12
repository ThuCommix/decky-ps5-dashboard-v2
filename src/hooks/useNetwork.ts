import { useEffect, useState } from "react";

/** Connection status for the top bar. */
export interface NetworkState {
  online: boolean;
  /** Best-effort: true when the running connection looks wired, for a different glyph. */
  wired: boolean;
}

function browserOnline(): boolean {
  try {
    return navigator.onLine !== false;
  } catch {
    return true;
  }
}

function browserWired(): boolean {
  try {
    return (navigator as any).connection?.type === "ethernet";
  } catch {
    return false;
  }
}

/**
 * Whether the console is online. Steam's connectivity test is the authoritative source (a WiFi link
 * can be up while the internet is unreachable, which is what the PS5's crossed-out icon means), and
 * the browser's online/offline events are the fallback for clients that don't expose the test.
 */
export function useNetwork(): NetworkState {
  const [state, setState] = useState<NetworkState>(() => ({ online: browserOnline(), wired: browserWired() }));

  useEffect(() => {
    const apply = (online: boolean) =>
      setState((prev) => (prev.online === online ? prev : { ...prev, online }));

    const onOnline = () => setState((prev) => (prev.online ? prev : { ...prev, online: true, wired: browserWired() }));
    const onOffline = () => setState((prev) => (!prev.online ? prev : { ...prev, online: false }));
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const network = (window as any).SteamClient?.System?.Network;
    let unregister: (() => void) | undefined;
    if (network?.RegisterForConnectivityTestChanges) {
      try {
        const handle = network.RegisterForConnectivityTestChanges((test: any) => {
          // Unknown (0) means the test hasn't run yet; don't overwrite the browser's answer with it.
          const result = Number(test?.eConnectivityTestResult);
          if (!Number.isFinite(result) || result === 0) return;
          // Connected = 1. A captive portal or a timed-out test is "online but not usable".
          apply(result === 1);
        });
        unregister =
          typeof handle?.unregister === "function"
            ? () => handle.unregister()
            : typeof handle === "function"
              ? handle
              : undefined;
      } catch (e) {
        console.error("[ps5-dashboard] connectivity test unavailable", e);
      }
      try {
        network.ForceTestConnectivity?.();
      } catch {
        /* older client */
      }
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      unregister?.();
    };
  }, []);

  return state;
}
