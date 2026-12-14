<div align="center">

# PS5 Dashboard v2

**Make SteamOS Game Mode look and feel like the PlayStation 5 home screen.**

A [Decky Loader](https://decky.xyz) plugin for the Steam Deck and other handhelds running SteamOS.

[![Latest release](https://img.shields.io/github/v/release/thucommix/decky-ps5-dashboard?label=release&color=0070D1)](https://github.com/thucommix/decky-ps5-dashboard/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/thucommix/decky-ps5-dashboard/total?color=0070D1)](https://github.com/thucommix/decky-ps5-dashboard/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-0070D1)](LICENSE)
[![Decky Loader](https://img.shields.io/badge/Decky-Loader-0070D1)](https://decky.xyz)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/thucommix)

<img src="docs/screenshots/home2.jpeg" alt="PS5 Dashboard home screen with God of War selected" width="100%">

</div>

## Features

- **PS5 home screen.** Replaces Steam's home with a row of square tiles along the top: the Steam Store first, your
  recent games, and the Game Library at the end. The selected game stays big on the left with its name beside it,
  while its key art fills the whole screen.
- **Game info, PS5 style.** The game's logo, when you last played it and for how long, a white **Play** button and a
  round **⋯** button for the game's options. Friends playing that game are counted on the same line.
- **A full status bar.** Network status, active download progress, unread notifications, online friends, battery and
  the clock sit in the PS5 top bar — the things Steam's own bar used to show. The bell opens Steam's notifications
  and the friends icon opens its Friends tab.
- **Info cards under Play:**
  - **Time to beat** from [HowLongToBeat](https://howlongtobeat.com): Story, + Extras and 100%, with a bar showing how
    far into the story your playtime gets you.
  - **Your time:** total playtime, when you last played and the last two weeks.
  - **Reviews:** Steam review score, Metacritic and installed size.
  - **Achievements:** unlocked count, a progress bar and the three most recent unlocks.

  Each card opens the matching page. Under the Store and Game Library tiles the cards become shortcuts (Specials,
  Wishlist, Search, Installed, Games, Apps).
- **Game options on Select.** Press **Select** (View) or **≡** on any game, or pick **⋯**, to open Steam's own game
  menu. It includes what other plugins add to it, such as **SteamGridDB's "Change artwork…"**.
- **Games and Media tabs.** Switch with **L1 / R1**, like on the PS5. Search, Settings, Power and your profile sit in
  the top-right corner.
- **Game Library.** A grid of square tiles with filter pills along the top: Playable, Your Collection, Apps,
  Favorites, Non-Steam and your own collections. Search the current view, sort by Recent, A–Z, playtime or size, and
  the plugin remembers both between visits.
- **Lower rows.** Scroll down for Favorites, Installed and Shortcuts. The game art dims to PlayStation navy as you go.
  Each of the first two ends with a **See all** tile that opens the full collection in the Game Library.
- **PS5 colors everywhere.** Repaints Steam's own blues, greens and slate greys with PlayStation blue and the PS5's
  deep, cool greys: menus, buttons, toggles and pages, not just the plugin's screens.
- **Control Center-style menus.** The Steam menu, Quick Access and option menus (such as Power) get a dark rounded
  panel and a white focused item, without Steam's red and green highlights.
- **PS5 effects.** White focus glow, an art crossfade with a slight zoom, a sliding game row and staggered card
  entrances.
- **Accent colors.** PlayStation blue by default, or the console and DualSense colors: Starlight Blue, Cobalt Blue,
  Cosmic Red, Nova Pink, Galactic Purple, Volcanic Red and more.
- **Speaks your language.** The plugin follows the language you picked in Steam: English, Portuguese, Spanish,
  French, German, Italian, Polish, Russian, Ukrainian, Turkish, Japanese, Korean and Simplified and Traditional
  Chinese. Any other Steam language gets English. Translations live in `src/locales/`, one file per language, and
  improvements are welcome.
- **Diagnostics.** The plugin panel shows which of Steam's class modules the current client didn't provide, with a
  copyable debug report — useful when a Steam update changes something the theme relies on.

## What this fork adds

This repository is a fork of the main [PS5 Dashboard](https://github.com/kromossomom-debug/decky-ps5-dashboard)
project by [kromossomo](https://github.com/kromossomom-debug), branched from v1.10.0. Everything in the main project
is here; on top of it this fork adds:

- **A clock.** The PS5's top-right corner now shows the current time, ticking live and following SteamOS' own
  "24-hour clock" setting, so it's 12-hour or 24-hour exactly the way you set it.
- **A battery indicator.** Next to the clock, a PS5-style battery: a cell that fills with the charge level, a bolt
  while on AC power, low-charge yellow and red tints, and the percentage when SteamOS' "Show Battery Percentage" is
  on. On a console without a battery it disappears.
- **UI scale.** A new setting (80–160%, default 100%) that scales the plugin's own screens — handy on a small
  handheld or a large TV.
- **Steam's top bar, kept out of the PS5 screens.** Pressing up from the top row no longer slides Steam's own top
  bar (search, clock, WiFi, battery, avatar) in over the PS5 home — everything in it is in the PS5 bar already.
  The space it reserved now goes to the layout, and Steam's own pages keep their bar.
- **Correct playtime for non-Steam games.** Non-Steam shortcuts now show their real accumulated playtime instead of
  the 0 that Steam's library overview reports for them.
- **A complete top bar.** Network status, active download progress, unread notifications and online friends sit
  beside the clock and battery, with a toggle for each; the bell opens Steam's notifications and the friends icon
  opens its Friends tab. The game info also counts friends playing the selected game.
- **Home that remembers.** Coming back to Home restores the selected game, the running game sits first, and the
  Favorites/Installed rows end with a **See all** tile. The rows refresh when Steam's collections change.
- **Library search and order.** Search the current view and sort by Recent, A–Z, playtime or size; the plugin
  remembers both. Library duration, size and clock formatting follow Steam's language.
- **Diagnostics.** The panel shows any Steam class modules the current client didn't provide, with a copyable debug
  report for issue reports.
- **A PS5 game hub.** Options (Y) on any tile — or the new button next to Play — opens a game page with hero art,
  Play/Resume, the info cards, trophy progress and recent trophies, instead of dropping into Steam's app details.
- **Trophy screens.** A game's achievements become PS5 trophies: platinum for finishing the set, gold/silver/bronze
  by global rarity, with earned/locked filters and unlock dates. A thin progress line under home and library tiles
  shows how far along each game is.
- **A Friends hub.** The top-bar friends icon opens a PS5-style list: who's playing what, who's online, and the rest
  offline; A opens the chat, Options opens the profile.
- **A capture gallery and viewer.** Media → Captures lists local screenshots and opens them full screen with
  previous/next, zoom and pan.
- **Home row order.** The settings let you choose which of Favorites / Installed / Shortcuts appears and in what
  order under the game info, add your own Steam collections as extra rows, set how many tiles the top row
  shows, and pin games to the front from their hub.
- **PS5 search.** The top-bar search opens a unified PS5-style search over your library, shortcuts and friends.
- **Trophy overview.** A profile-wide trophies page with a trophy level, points, tier totals, completion and
  per-game progress; reachable from Media, Home shortcuts, Search and the hub.
- **Richer hub and Media tab.** The game hub lists friends playing the game and its captures, and adds
  Community hub / Steam achievements / Manage shortcuts. The Media tab shows an Apps row and recent captures.
- **Capture actions.** Filter captures by game, delete them, copy their path, or set one as the home background.
- **Settings backup, reduce motion.** Copy/import settings as JSON from the panel, and turn off animations and
  smooth scrolling with Reduce motion.
- **Large libraries.** The library pages its tiles (with a Show more tile), shows Deck Verified badges and adds
  a Deck Verified view when Steam provides the compatibility data.

## Screenshots

| | |
|:-:|:-:|
| <img src="docs/screenshots/home.jpeg" alt="Play button focused on Cyberpunk 2077"><br>**Play** focused, with the info cards | <img src="docs/screenshots/store.jpeg" alt="Steam Store tile selected"><br>**Steam Store** tile with shortcut cards |
| <img src="docs/screenshots/favorites.jpeg" alt="Favorites, Installed and Shortcuts rows"><br>**Favorites, Installed and Shortcuts** | <img src="docs/screenshots/library.jpeg" alt="Game Library grid with filter pills"><br>**Game Library** |
| <img src="docs/screenshots/media.jpeg" alt="Media tab cards"><br>**Media** tab | |

> Screenshots taken from SteamOS (ArmadaOS) running on Retroid Pocket 6.

## Installation

### From the release ZIP

1. Install [Decky Loader](https://decky.xyz) if you haven't already.
2. Download **`ps5-dashboard.zip`** from the [latest release](https://github.com/kromossomom-debug/decky-ps5-dashboard/releases/latest)
   (it's also in the repository root: [`ps5-dashboard.zip`](ps5-dashboard.zip)).
3. In Game Mode, open **Quick Access (`…`) → Decky → ⚙ Settings → General** and turn on **Developer mode**.
4. Go to **Developer → Install plugin from ZIP** and pick `ps5-dashboard.zip`.
5. Open **Quick Access → Decky → PS5 Dashboard** to adjust it.

To update, install the new ZIP the same way. Your settings are kept.

> Use one dashboard theme at a time. If you also have **Xbox Dashboard** or a CSS Loader theme that restyles the home
> screen, turn it off first, or the two will fight over the home screen and Steam's colors.

## Controls

| Button | Where | Action |
|---|---|---|
| **L1 / R1** | Anywhere | Switch between the Games and Media tabs |
| **A** | Game tile or Play | Play (or resume / view the game if it isn't installed) |
| **Select (View) / ≡** | Any game tile | Steam's game menu: Favorites, Manage, Properties, SteamGridDB's *Change artwork…* |
| **⋯ button** | Game info | Same game menu |
| **Y** | Game tile | Game details page |
| **D-pad down** | Home | Play button → info cards → Favorites, Installed, Shortcuts, collection rows |
| **B** | Media, Game Library | Back to Games |
| **Pin button** | Game hub | Pin/unpin the game at the front of the home row |
| **Y** | Capture viewer | Zoom in/out |
| **Options (≡)** | Capture viewer | Delete the capture (asks to confirm) |
| **Select (View)** | Capture viewer | Set the capture as home background |
| **Start** | Capture viewer | Copy the capture's file path |
| **A** | Capture delete prompt | Confirm delete |

## Settings

Everything lives in the plugin panel in Quick Access. Settings are saved to
`~/homebrew/settings/ps5-dashboard/settings.json`.

| Setting | What it does | Default |
|---|---|---|
| Enable PS5 look | Turns the whole theme on or off | On |
| PS5 home screen | Replaces Steam's home with the PS5 one | On |
| Info cards | HowLongToBeat, playtime, reviews and achievement cards in a row under the Play button | On |
| HowLongToBeat | Looks up how long each game takes to beat | On |
| Open Steam's library | The Game Library tile and shortcuts open Steam's own library (handy with TabMaster) | Off |
| PS5 colors everywhere | Repaints Steam's own colors | On |
| Accent color | PlayStation blue or a console / DualSense color | PlayStation blue |
| Home background | Game art, accent gradient or dark | Game art |
| Focus | White glow (PS5) or accent glow | White |
| Space for the art | Free space above the recent row on Steam's own home (PS5 home screen off) | 18 vh |
| Tile corner radius | 0–24 px | 12 px |
| UI scale | Scales the PS5 screens, 80–160% (handy on small handhelds or large TVs) | 100% |
| Reduce motion | Turns off art crossfades, tile animations and smooth scrolling | Off |
| Home background | Game art, accent gradient, dark, or a custom image set from Captures | Game art |
| Recent games on home | How many tiles the home's top row shows (pinned games included) | 10 |
| Home rows / Home collection rows | Which built-in rows appear and in what order, and up to three of your own collections | Favorites, Installed, Shortcuts |
| Back up settings | Copy settings JSON to the clipboard or paste a backup to import | — |
| Control Center-style menus | Restyles the Steam menu, Quick Access and option menus | On |
| Style Steam's library | PS5-style capsules, focus and tabs in Steam's own library; turn off for Steam's look or TabMaster | On |
| Clean home screen | Hides What's New, Friends and Recommended on Steam's own home | Off |
| Hide bottom bar | Hides the controller button hints (A, B, X, Y) at the bottom of the screen | Off |
| Hide Steam's top bar | Keeps Steam's own top bar (search, clock, WiFi, battery, avatar) off the PS5 screens, and moves our layout up into that space | On |
| Network status | Shows the online / wired / offline glyph in the PS5 top bar | On |
| Downloads | Shows the active download and its progress in the top bar | On |
| Notifications | Shows the unread notification count; opens Steam's notification tray | On |
| Online friends | Shows how many friends are online; opens Steam's Friends tab | On |
| PlayStation-style font | Uses SST if installed, otherwise Noto Sans | On |

## Performance

The plugin is built to stay out of the way of your games:

- **GPU-only animation.** Every animation is a transform or an opacity change, so the GPU runs it without the page
  being laid out again. There are no blur filters and no animation that loops forever.
- **No work while you scroll fast.** HowLongToBeat is only looked up after the selection rests on a game for half a
  second, and each answer is cached on disk for a week (misses for a day). Achievements are cached for five minutes.
- **Light DOM.** Rows are memoized, so moving the focus re-renders only the background and the game info. At most
  two background images exist at once.
- **In-place repaint.** Steam's colors are swapped inside its own stylesheets instead of adding a large override
  sheet, and only new stylesheets are scanned afterwards.

## How it works

Steam's CSS class names are hashed and change with every client update, so the plugin never hard-codes them. At
runtime it finds Steam's class modules by their stable key names (`RecentGamesContainer`, `BasicGameCarouselItem`,
`contextMenuItem`…) and builds its stylesheet from them. Steam ships several copies of some modules, like the main
menu and Quick Access, so every copy is matched. The stylesheet goes into each Game Mode window (`SP`, `QuickAccess`,
`MainMenu`) and is put back if Steam recreates one.

The home screen replaces the `/library/home` route through Decky's router patching. If it ever fails to render, Steam's
own home is shown instead. The game menu is Steam's own `LibraryContextMenu`, which is why other plugins' menu items
show up in it.

HowLongToBeat has no public API. The Python backend does what the website does (a short-lived search token, then a
search), matches the Steam name to the closest HowLongToBeat entry and caches the result. Lookups run off the loader's
event loop.

Turning the plugin off or uninstalling it removes everything and restores Steam's original colors.

## Building from source

Requirements: Node.js 18+ and npm.

```bash
git clone https://github.com/kromossomom-debug/decky-ps5-dashboard.git
cd decky-ps5-dashboard
npm install
npm run build
npm test               # pure-logic and locale-shape tests
./scripts/package.sh   # creates ps5-dashboard.zip
```

```
src/
  index.tsx      plugin entry, Quick Access panel, route patches
  Shell.tsx      tabs, top-right icons, page switching
  Media.tsx      Media tab: apps row, captures strip, shortcuts
  Ps5Home.tsx    home row, background, game info
  InfoCards.tsx  HowLongToBeat, playtime, reviews and achievement cards
  Library.tsx    Game Library grid
  Search.tsx     unified library/shortcut/friend search
  Trophies.tsx   per-game trophies and the profile-wide trophy overview
  theme.ts       stylesheet for Steam's own screens
  palette.ts     in-place repaint of Steam's colors
  classes.ts     runtime lookup of Steam's class modules
  styles.ts      stylesheet for the plugin's screens
  i18n.ts        picks Steam's language; locales/ holds one file per language
py_modules/
  hltb_client.py HowLongToBeat lookups with a disk cache
main.py          Decky backend: settings and HowLongToBeat
```

## Known limitations

- A Steam client update can rename the modules the plugin relies on. Parts of the theme then stop applying until the
  plugin is updated. Nothing breaks: the home screen falls back to Steam's own.
- HowLongToBeat matching works by name, so a few games with unusual Steam names may show no times.
- Non-Steam shortcuts have no achievements or reviews, so those cards are hidden for them.

## Support

If you enjoy the plugin, you can buy the author a coffee. It helps keep it updated. The plugin's panel in Quick Access
has a **Buy Me a Coffee** button too.

<a href="https://buymeacoffee.com/thucommix"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>

Bug reports and ideas are welcome in [Issues](https://github.com/thucommix/decky-ps5-dashboard/issues).

## Disclaimer

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by Sony Interactive
Entertainment, Valve or HowLongToBeat. PlayStation, PS5 and DualSense are trademarks of Sony Interactive
Entertainment Inc. Game artwork shown in the screenshots belongs to its respective owners.

## License

[MIT](LICENSE) © 2026 kromossomo
