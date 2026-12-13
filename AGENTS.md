# AGENTS.md — working notes for AI agents (and humans) on this repo

PS5 Dashboard is a [Decky Loader](https://decky.xyz) plugin that makes SteamOS Game Mode look and
feel like the PlayStation 5 home screen. This repo is a **fork** of
[kromossomo/decky-ps5-dashboard](https://github.com/kromossomo-debug/decky-ps5-dashboard) branched
at v1.10.0. The fork's own additions (see README "What this fork adds") are: clock, battery
indicator, **UI scale setting (80–160%)**, hide-top-bar-status, and correct playtime for non-Steam
games. Most of the layout knowledge below exists because of the UI scale feature.

## Commands

```bash
npm run typecheck   # tsc --noEmit
npm run build       # rollup -c → dist/index.js
npm run watch       # rollup watch while iterating
bash scripts/package.sh   # build + ps5-dashboard.zip (Decky "Install from ZIP" format)
```

- `package.sh` **refuses to build** if `const VERSION` in `src/index.tsx` doesn't match
  `package.json` — bump both together when releasing.
- Release flow: bump `package.json` + `src/index.tsx`, add a `CHANGELOG.md` entry, build, package,
  attach the ZIP to the GitHub release.
- Test on device: install the ZIP via Game Mode → Quick Access → Decky → Developer → *Install
  plugin from ZIP* (Developer mode must be on). Settings survive reinstall.

## File map

| File | What it is |
|---|---|
| `src/styles.ts` | **All plugin CSS** in one exported template string (`PS5_CSS`). The plugin's own screens only. |
| `src/palette.ts` | PS5 repaint of Steam's *own* colors (injected into Steam's documents, see `injector.ts`). |
| `src/injector.ts` | Finds Steam's Game Mode windows/popups and injects the palette; keepalive re-injects. |
| `src/Shell.tsx` | Tab bar (Games/Media, L1/R1), top icons (search, settings, power, avatar, battery, clock), page switching. |
| `src/Ps5Home.tsx` | The home screen: top tile row, hero (game info + Play), info cards segment, lower rows. |
| `src/GameHub.tsx` | The PS5 game page (hero, stats, cards, recent trophies), route `/ps5-dashboard/game/:appid`. |
| `src/Trophies.tsx` | Trophy screen + `TrophyRow` (also used by the hub), route `/ps5-dashboard/trophies/:appid`. |
| `src/Friends.tsx` | Friends hub, route `/ps5-dashboard/friends`. `src/Captures.tsx`: gallery + full-screen viewer, `/ps5-dashboard/captures`. |
| `src/RoutePage.tsx` | Frame + `PageHeader` (back arrow/title) shared by the four subpages. |
| `src/InfoCards.tsx` | `GameCards` (HLTB/playtime/reviews/trophies) and `ActionCards` (Store/Library shortcuts). |
| `src/components.tsx` | `Focusable` wrappers, `useFocusHook`, `Row`, tiles, `Button`. |
| `src/Library.tsx` | Game Library grid with filter chips. |
| `src/steam.ts` | Steam app queries, launch, routes, menus. `src/gameinfo.ts`: playtime/HLTB/trophy hooks. |
| `src/hooks/useFriendList.ts` | Live FriendsUI list for the friends hub. `src/hooks/useCaptures.ts`: local screenshots. |
| `src/i18n.ts` + `src/locales/*.ts` | Translations, one file per language; always emit user-facing strings via `t.*`, never hardcoded. |
| `src/settings.ts` | Settings (incl. `uiScale`, `infoCards`, `hltb`, `openSteamLibrary`, hide-top-bar, `homeRows`). |
| `main.py`, `py_modules/` | Python backend: HowLongToBeat lookup with on-disk cache (`hltb_client.py`). |

## The scaling model — READ THIS BEFORE TOUCHING LAYOUT

`.psd-root` (styles.ts) does the whole trick:

```css
zoom: var(--psd-scale, 1);
height: calc(100vh / var(--psd-scale, 1));  /* width stays 100% of parent */
```

Consequences that are easy to get wrong:

1. **Every `vh`/`vw`/`px` inside `.psd-root` renders at the same on-screen size at any uiScale.**
   Zoom scales the content up by `s` while SteamOS shrinks the CSS viewport by the same factor
   (`viewport = device / s`), so `X vh` = `X · deviceHeight/100` device px, independent of `s`.
   Don't "compensate" for scale in CSS; the zoom already did it.
2. **Steam's own overlays do NOT zoom**: the top bar (top 46px, kept off the PS5 screens — see
   `--psd-topbar` under the home layout) and the bottom button-hint footer (~bottom 8–9% of the
   screen). Content placed near either edge must leave clearance in *device* terms. The footer is
   the usual culprit: anything below ~92% of screen height gets hidden behind it at higher scales.
3. **Device targets:** Retroid Pocket 6, 5.5", 1920×1080 landscape, typically **125% UI scale**
   → CSS viewport 1536×864 (vh = 8.64px, vw = 15.36px). Steam Deck: 1280×800 at 100% (vh = 8px).
   Verify layouts at both 100% and 125% (and 150% for margin).

### Home screen layout (Ps5Home.tsx `HomeTab`)

The scroller is a `Focusable` with `flow-children="column"`; DOM order = navigation order:

```
TopRow .psd-home-row        ← tile row; A/←→ between tiles
.psd-hero                   ← logo + sub + Play/⋯; D-pad down from tiles lands on Play
.psd-home-cards             ← info cards (GameCards or ActionCards); next press
LowerRows                   ← Favorites / Installed / Shortcuts; further presses
.psd-bottom-space (70vh)    ← scroll slack
```

- **`--psd-topbar` is the one place the top edge is defined.** It is the room our chrome leaves for
  Steam's own top bar: `46px` while that bar is there (the fallback in every `var()`, for a root
  rendered without the theme sheet) and `4vh` once the plugin keeps the bar away — theme.ts sets
  `:root { --psd-topbar: 4vh }` in the `hideTopStatus` block. `.psd-tabbar` (top), `.psd-topicons`
  (top − 1vh), `.psd-page` (+10vh) and `.psd-scroller` (+8vh) all hang off it, so the whole screen
  moves up together; don't hard-code a px offset again. The two values and the up-press rule below must
  stay in sync: only where the bar can't appear is the space free.
- **Top icons are bare PS5 glyphs, not Steam buttons.** `.psd-icon-button` has no background at rest;
  focus paints the PS5's white squircle (`border-radius: 1.15vh`, black glyph, slight scale) instead of
  Steam's focus ring. The profile picture is the exception and is sized down to 3.6vh inside its 4.8vh
  hit area: it keeps its round shape and gets a white ring on focus, never a white fill. It sits last
  before the clock, like the console's top-right corner. Don't bring back the at-rest grey discs.
- **Steam's own top bar is kept away from the PS5 screens.** It slides in when the D-pad goes up past
  our top row (global search, clock, WiFi, battery, avatar — all of it already in our bar).
  `Shell.tsx`'s `handleDirection` swallows `DIR_UP`, attached to `.psd-content` **only while the
  setting is on**. Two lessons are baked into that: (1) hiding the bar in CSS does *not* work — the
  search UI Steam slides in is not the element the header module's `DashboardBar` class points at
  (tried `header.DashboardBar` and `[class*="DashboardBar"]`, the bar stayed on screen), so don't go
  back to a CSS-only fix; (2) Steam's focus node keeps the callback it was created with, so a handler
  that stays mounted and just returns early does not switch off again — with the setting off the press
  stayed dead even after a reboot. That's why the prop is conditional **and** `.psd-content` is keyed
  on the flag: flipping the setting rebuilds the node, so Steam re-reads it in both directions (the
  focus-restore effect depends on `hideTopBar` for that reason — the remount drops the focus).
- **The bar's items are hidden on our screens, not just its status icons.** Swallowing the up-press
  doesn't cover every path back to the bar (Steam re-focuses it after some pages, **waking from
  sleep**, a notification), and then its global search and notification buttons were left showing
  while the clock and WiFi/battery/avatar — which are hidden by an *unscoped* rule — stayed hidden.
  So theme.ts hides, under `html:has(.psd-root)`: `headerAll` (every class the header module
  exports, not the icons by name — the bar is built from that module, so its buttons go whatever
  Steam calls them), plus `[class*="HeaderItem"|"Search"|"NotificationIcon"]` fallbacks for when the
  module doesn't resolve. Two traps are baked in: (1) the scope must be `:has(.psd-root)`, **not** a
  marker class on `<html>` — Steam rewrites the root's classes (on wake from sleep among others),
  which wiped our `psd-shell` marker and brought exactly those two icons back while everything
  global kept working; `:has()` is evaluated live and can't be lost. (2) `:not(:has(.psd-root))`
  stays on each selector so that if a header class ever lands on a wrapper containing our root, our
  own screen can't be hidden. Don't add a blanket `[class*="Notif"]`: Steam's notification *toasts*
  carry that in their class and must keep showing.
- **Quick Access and the Steam menu reserve that bar's height at the top**, whether Steam gives them their
  own windows or embeds them in the main window: their panel carries `margin-top: var(--basicui-header-height)`
  (Steam's own variable, 40px fallback) and subtracts the same value from its height, so with the bar kept
  away they started ~40px down in an empty strip. theme.ts zeroes that variable under `hideTopStatus` in
  both documents — `html:has(.psd-root)` for embedded menus, and `html[data-psd-popup]` for the separate
  ones (injector.ts marks those documents with an attribute, re-applied on the 2 s keepalive). Zero the
  *variable*, not `margin-top`: the panel's height calc then grows by the same amount and its own
  `--gamepadui-current-footer-height` bottom reserve stays, so the menus reach the top without covering
  the button hints. The main window must stay unmarked by `data-psd-popup`; the `:has()` rule already
  covers it only while a PS5 screen is showing, so Steam's own pages keep their bar and their menu offset.
  On the Retroid Pocket 6 the menus are embedded in the main window — the popup-document rule alone did
  nothing there. A `margin-top: 0` fallback on the resolved menu containers and placeholders
  (`qam.Menu`, `qam.QuickAccessMenu`, `qam.ViewPlaceholder`, `mainMenu.Menu`, `mainMenu.ViewPlaceholder`)
  covers a client that hard-codes the offset instead of using the variable. The variable is also repeated
  on `body` and on every QAM/MainMenu root class (plus the SteamUI anchors and popup-window bodies), because
  Steam can set it there or on the element itself — an inherited value from `html` is then shadowed, and
  Steam's 40px fallback makes an unset variable just as tall. That was the QAM's remaining strip on the
  Retroid: the left menu took the `margin-top: 0`, the QAM did not.
- **The WiFi glyph is a normal `IconButton`** (open Settings → Internet via
  `Router.WindowStore.GamepadUIMainWindowInstance.m_Navigator.Settings("Internet")`, route fallback),
  sized by `.psd-network-button`; it is not a bare indicator any more, so don't bring back `.psd-network`.
- **Steam's clock format lives in its *friend* settings.** `useSteamClockFormat()` reads
  `settingsStore.m_FriendSettings.Value.b24HourClock` — found with a snapshot/diff of the client's
  settings surfaces, because nothing in `settingsStore` matches `/clock/` by name, `GetClientSettings`
  doesn't exist, and `GetAccountSettings` isn't where it lands. It also mirrors Steam's own clock text
  (`header.Clock`; digits + separator only = 24-hour, any marker = 12-hour) as an authoritative
  fallback that survives the setting moving again, plus the account-settings APIs and both change
  events, all re-checked every 2 s while visible — the setting is changed from Steam's own UI while
  the PS5 screens stay mounted, so nothing remounts to re-read it. Any new reader of a Steam client
  setting should assume the same: find it by diffing, don't trust the name, and keep a poll.
- **Settings are read in render, not on demand.** `currentSettings()` is live for an event handler,
  but anything a screen decides while rendering (which handlers it gives Steam's focus nodes, what
  it passes down) is frozen until the next render. `useSettings()` (`hooks/useSettings.ts`,
  `useSyncExternalStore` over `subscribeSettings` in settings.ts) re-renders the screen when the
  panel changes a setting — that's why toggling one takes effect at once instead of on the next
  visit. Use it for any new screen that renders from settings.
- **The scroller starts below the tabs** (`.psd-scroller { inset: calc(var(--psd-topbar, 46px) + 8vh) 0 0 0 }`), not at
  the top of the screen, so anything that scrolls up is clipped there instead of showing through
  behind the Games / Media tabs and the top icons (the Media page, `.psd-page`, starts below them
  too). That 8vh is also the clearance the top row gets from Steam's bar, which is why there is no
  top spacer element any more — don't add one back (it would push the home screen down).
- **Required navigation flow:** Play button → info cards → lower rows. The cards are their own
  column-flow segment *on purpose* (moved out of the hero in v1.11.0) so they can be full-width
  and larger. Don't move them back beside the Play button.
- **The hero is content-sized (no fixed height).** Its bottom edge therefore sits directly under
  the Play button at every scale, clear of the footer. A previous fixed-height formula
  (`min(57vh, calc((46px + 89.6vh)/scale − 46px − 32.6vh))`) pinned the bottom edge to 89.6vh of
  screen and broke at 125% (button behind the footer + ~29vh of dead space above the logo).
  Don't reintroduce fixed heights here.
- **Scroll-on-focus pattern** (established, mirror it for new segments):
  - `onLowerRow`: `section.offsetTop`, i.e. the row's title lands flush with the top of the
    scroller, right under the tab bar, and the segment above (cards, hero) is out of view above the
    clip — an anchor, not a "30% down the screen" offset. Also sets `lowered` → fades the home row +
    hero (`.psd-lowered`). Every lower row must be able to reach that position, which is what the
    70vh `.psd-bottom-space` is for (slack ≥ visible height − last row's height); with 40vh the
    browser clamped the scroll and the last rows stopped short of the top.
  - `onCardsFocus`: scrolls so the card row's bottom rests `0.08 · screen height + 8px` above the
    bottom of the screen (8 local px ≈ 10px on screen at 125% — deliberate breathing room above
    Steam's footer; the user asked for it). Measure the footer from `.psd-root`'s height, **not**
    the scroller's: the scroller starts below the tabs, so its height is not the screen's. Does
    **not** set `lowered` — the game info stays visible while cards are focused.
  - All offsets are in *local* (pre-zoom) px, which is what `offsetTop`/`clientHeight` report
    inside `.psd-root`.
- **`PINNED` scroll guard:** the browser can auto-scroll clipped ancestors when Steam calls
  `element.focus()`. `Ps5Home.tsx` has a capture-phase scroll listener that resets
  `scrollLeft/scrollTop` on `.psd-root, .psd-content, .psd-section-clip, .psd-row-anchor`. If you
  add new clipped containers, add them to `PINNED`.
- **Tile row is transform-only** (`.psd-row-anchor` slides by `i · (slot + gap)`; the selected
  tile's art box scales up). Keep row animations to transforms/opacity — no per-frame layout.
- **Focus hooks:** `useFocusHook(onFocus)` in components.tsx passes the focused `HTMLElement` to
  `onFocus` (signature `(el: HTMLElement) => void`), which is how the scroll handlers find their
  section via `el.closest(...)`.

## CSS pitfalls (learned the hard way)

- **`PS5_CSS` is one stylesheet; duplicate class names MERGE, they don't override.** v1.11.0
  regression: the home card segment was named `.psd-cards`, colliding with the **Media tab's
  grid** `.psd-cards` (`display: grid; grid-template-columns: repeat(auto-fill, 36vh)`). The two
  rules merged and the home row's single `.psd-infocards` child collapsed into one 36vh grid
  column — four cards shrunk to ~25% of their size. The home segment is now **`.psd-home-cards`**
  (comment in styles.ts warns about this). When adding home-screen classes, check they don't
  collide with the Media/Library/tile namespaces; when grepping a class name, expect hits in
  `styles.ts`, `Ps5Home.tsx`, `Shell.tsx`, `components.tsx` (the `closest(".psd-grid,
  .psd-cards")` focus-navigation selector).
- **Card sizes** (`.psd-infocard-s/m/l`): flex-basis *and* max-width, 30/44/60vh, height 17vh.
  With all four game cards shown they exceed 92vw and flex-shrink to fit — that's intended, not
  a bug.
- The theme uses `--psd-*` local variables because Steam registers some short names via
  `@property` (a bare `--r` was eaten by Steam's angle type — see the comment at the top of
  styles.ts).
- `@property`-typed or Steam-owned selectors: don't fight Steam's stylesheet; the plugin's own
  screens use the `psd-` prefix exclusively.

## Conventions

- Comments in this codebase are dense, lowercase-ish prose explaining *why*; match the style and
  keep them current — several document scale-related invariants.
- User-facing text **only** through `t.*` from `i18n.ts`; new strings need entries in **every**
  locale file in `src/locales/` (14 languages).
- `CHANGELOG.md` uses Keep-a-Changelog-ish version sections; document behavior changes there and
  in the README if user-visible.
- Git: small, prefixed commits (`fix: …`, `feat: …`); the fork's history is all `fix:` since
  v1.10.0.
- `docs/screenshots/` images are rendered from the plugin's stylesheet at Deck resolution —
  refresh them if you change the home layout noticeably.

## Current work state (Nov 2026)

v1.11.0: info cards moved from beside the Play button into their own full-width segment between
hero and lower rows; navigation is Play → cards → lower rows; hero is content-sized;
`.psd-home-cards` rename fixed the Media-grid collision; cards scroll into view above the footer
with ~10px breathing room on focus. Verified on the Retroid Pocket 6 at 125%.

v1.11.1: the home scroller now starts below the tabs, so scrolled content is clipped there instead of
running up behind the Games / Media tabs and the top icons (the top spacer `.psd-top-space` is gone —
the scroller's own top offset does that job); focusing a lower row anchors its title flush under the
tab bar with everything above out of view, and the bottom slack grew to 70vh so even the last row can
reach that position. Geometry checked in a browser harness at 100%/125% equivalents; needs a pass on
the Retroid Pocket 6.

v1.12.0 (uncommitted as of writing): an up-press is swallowed in `Shell.tsx` so Steam's own top bar
never slides in over the PS5 screens; `--psd-topbar` drops to 4vh and our chrome moves up into the
space. Hiding the bar in CSS was tried and does *not* work (the search UI isn't inside the
`DashboardBar` element), and a handler that stays mounted keeps its first callback from Steam's focus
node — so the handler is attached only while the setting is on and `.psd-content` is keyed on it,
which rebuilds the node when the setting flips. `useSettings()` makes the flip land immediately.
Because the bar still turns up in a few cases, every class of the header module is hidden under
`html:has(.psd-root)` — `:has()` and not a marker class on `<html>`, because Steam rewrites the
root's classes on wake from sleep, which wiped the marker and brought exactly the search and
notification icons back. Not verified on a device yet: check both states of the setting after a
reboot (on → up does nothing; off → up brings Steam's bar back), and that the search and
notification icons stay hidden after a sleep/wake cycle.

v1.13.0: the top bar carries what hiding Steam's bar removed (`hooks/useDownloads`, `useNetwork`,
`useNotifications`, `useFriends`), each toggleable under **Top bar**; friends playing a game are
counted on the hero line. Home restores the last selection (`lastSelection` in `Ps5Home.tsx`) and
checks Steam's collections for changes through `hooks/useLiveData` (app-overview + lifetime events,
plus an 8 s visible poll — the collection store has no change event). The Library remembers its
view/sort in localStorage and has search + Recent/A–Z/Playtime/Size order. HLTB lookups now return
`{state: ok|not_found|error, times}` so the card can tell "no data" from "unreachable".
`formatDuration`/`formatBytes`/the clock use the exported `locale` (Intl unit formatting).
Diagnostics reads `ResolvedClasses.missing`. The Steam APIs used are all in
`node_modules/@decky/ui/dist/globals/steam-client` and `.../stores`; the QAM tab numbers are in
`stores/steamuistore/menu.d.ts` (Notifications 0, Friends 3) and are not exported by `@decky/ui`.
Still needs a device pass: top-bar icon spacing at 125%, the library `TextField` and OSK, and the
friends/notification entry points.

Dec 2026: the PS5 top bar is restyled (bare glyphs, white squircle focus, avatar ring, avatar next to the
clock — see the layout section) and the WiFi glyph opens Settings → Internet. Quick Access / Steam menu
top offset is removed via `--basicui-header-height` (see the top-bar bullet). The **Downloads** page
(/library/downloads) is themed from the `downloads` class module (`SectionItem`): navy page, rounded
translucent transfer cards, accent progress line, PS5 button pills, and the speed graph hidden inside
that page with the `downloadGraph` module. Both modules resolve by keys in `classes.ts`; if a client
ships them under different keys, only the Downloads rules go inert (`missing` in Diagnostics shows it).
With no active transfer, the page's top current-download banner is collapsed by a `:has()` rule keyed on
`ActiveItemProgressBar` / `DownloadSectionActiveItem` (neither exists while idle; a paused transfer keeps
them), so the list starts at the top instead of under an empty band. Steam's own bar (search, clock,
status icons) is hidden on this page too — `html:has(downloads.DownloadsPage)` in the `hideTopStatus`
block, with `--basicui-header-height` zeroed — while every other Steam page keeps it.

### Plugin subpages (game hub, trophies, friends, captures)

- Registered as Steam routes in `index.tsx` (`GAME_ROUTE/:appid`, `TROPHIES_ROUTE/:appid`, `FRIENDS_ROUTE`,
  `CAPTURES_ROUTE`) and removed on dismount. `appid` comes from `@decky/ui`'s `useParams`, which is a runtime
  lookup and can be missing — `useRouteAppId()` guards it. The route component renders
  `<Ps5Shell page={...} />`: `Ps5Shell` skips the Games/Media tab bar for `page`, keeps the top icons and
  the zoom/root stylesheet, and leaves B to Steam's router.
- Every page goes through `RoutePage`/`PageHeader` (`src/RoutePage.tsx`), which gives the back arrow and
  title line. `useFocusReveal` scrolls `.psd-route-page` vertically (added to its selector list in
  `components.tsx`), so any new focusable row inside a page is revealed.
- Trophy data lives in `gameinfo.ts`: `GetMyAchievementsForApp` returns the full `AppAchievement[]`
  (`flAchieved` is 0–100 global rarity, `bHidden` is only until unlock, `rtUnlocked` is RTime seconds).
  One 5-minute cache serves the card, the trophy screen and the tile progress. `parseTrophies()` adds the
  synthetic platinum and derives gold/silver/bronze from rarity. Tiles read `appDetailsStore.GetAchievements`
  synchronously first; only when it has nothing is the full lookup queued (`MAX_CONCURRENT_TROPHY_LOADS`)
  after 400 ms. Don't fire an achievement request per tile without that cache/queue.
- TS trophy names/descriptions come from Steam already localized; new UI strings must be added to every
  locale in `src/locales/` (the `Strings` type enforces it).
- Friends: `useFriendList` reads `friendStore.allFriends` (CPlayer → persona) and listens to persona/game
  callbacks plus a 15 s visible poll; A opens `WebChat.ShowFriendChatDialog`, Options the community profile.
  There is no typed join-friend-game API, so don't fake one.
- Captures: `GetAllLocalScreenshots()` + `GetLocalScreenshotPath`; `strUrl` is used when present, `file://`
  as the fallback. `GameSessions.RegisterForScreenshotNotification` plus a 30 s poll refresh the grid. The
  viewer takes focus explicitly and owns every dpad direction (pan when zoomed, navigate when not).
- Home rows: `settings.homeRows` is an ordered list of `favorites | installed | shortcuts`; the panel has
  three slot dropdowns (`setHomeRowSlot` dedupes and moves), and `LowerRows` renders only what is listed.
