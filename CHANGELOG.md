# Changelog

## 1.14.0

- **Trophy overview.** A new profile-wide trophies page (from Media, Home shortcuts, Search or the hub) scans
  installed games through the shared trophy cache and shows a trophy level with points, tier totals, overall
  completion and every game's progress; selecting a game opens its trophy list.
- **PS5 search.** The top-bar search opens the plugin's own search screen over the library, shortcuts and
  friends — games and apps as tiles, matching shortcuts as cards, matching friends with chat/profile actions.
- **Home personalization.** Pin a game to the front of the home row from its hub (the pin button), choose how
  many tiles the recent row shows (5–20), and add up to three of your own Steam collections as extra lower rows
  in the panel (each with a See all tile into that collection view).
- **Richer game hub.** Friends playing the game are listed with chat on A and a See all chip that opens the
  Friends hub filtered to that game; captures from the game appear as a horizontal strip; quick actions now
  include Community hub, Steam achievements and Manage (Steam's app settings).
- **Media tab is a real media home.** An Apps row lists your software entries, a Recent captures strip shows
  the latest screenshots (with See all), and the shortcuts are grouped together with a new Trophies entry.
- **Capture gallery actions.** Filter captures by game, delete a capture (Options in the viewer, with a
  confirmation), copy its file path (Start), and set it as the home background (Select) — shown as a new
  "Custom image (from Captures)" background mode that can also be cleared in the panel.
- **Settings backup.** Copy the current settings as JSON to the clipboard from the panel, and paste/import a
  backup back (normalized with defaults for any missing or invalid fields).
- **Reduce motion.** A new Appearance toggle disables art crossfades, tile animations, transitions and smooth
  scrolling in the plugin and in Steam's themed UI while active.
- **Large libraries.** The Game Library renders in pages of 120 tiles with a "Show N more" tile instead of
  creating hundreds of focus nodes at once, and adds a Deck Verified filter/view plus verified badges on tiles
  when Steam exposes Deck compatibility.
- **Tests.** `npm test` compiles and tests the pure logic (settings normalization, trophy parsing/stats,
  duration/byte formatting, home-card scroll geometry, and that every locale has the full key set).

## 1.13.0

- **Game hub.** Options (Y) on a tile, or the new round button next to Play, opens a PS5-style game page: hero
  art and logo, Play/Resume and the game menu, the info cards, trophy progress and the latest trophies, and a
  shortcut to the store and Steam's achievement page.
- **Trophies.** Steam achievements are shown as PS5 trophies — platinum for completing the set, gold/silver/
  bronze from global rarity — with earned/locked filters, unlock dates and a per-tier summary. A thin progress
  line under home and library tiles shows each game's completion.
- **Friends hub.** The top-bar friends icon now opens a PS5-style list grouped by playing / online / offline,
  with chat on A and the Steam profile on Options.
- **Captures.** A new gallery lists local screenshots and opens a full-screen viewer with bumper/arrow
  navigation, zoom (Y) and panning with the d-pad.
- **Home rows.** The panel can choose which of Favorites / Installed / Shortcuts appears under the game info
  and in which order.
- **Quick Access and the Steam menu reach the top again.** Steam reserves the top bar's height at the top
  of both menus (`--basicui-header-height`, 40px fallback) — with the bar hidden that was an empty strip and
  the menus started ~40px down. The variable is zeroed while a PS5 screen is showing, for both the embedded
  and the separate menu windows, so the panels start at the screen's top edge. Their own bottom reserve above
  the button hints stays. Steam's own pages are untouched.
- **The WiFi glyph is a button.** It sits in the same round button as the other top-bar icons and opens
  Settings → Internet (the network page); red while offline, as before.
- **PS5-style top bar.** The search, settings, power and status icons are bare white glyphs on the art
  now instead of sitting in grey discs all the time. Focus gives the PS5's white rounded-square highlight
  (the profile picture gets a white ring instead, and it now sits right before the clock, like the
  console). The Games / Media tabs got the PS5's stronger contrast: white bold active, mid-grey inactive.
  The battery cell shrank to the bare-glyph scale and the percentage to just under the clock's size.
- **PS5-style Downloads page.** Steam's transfer list now uses the PS5's look: the navy page, rounded
  translucent cards per download, sentence-case section headings with a muted count, an accent-blue
  progress line, PS5 pill buttons for pause/remove/settings, and the live speed graph hidden (speed and
  time remaining stay on each row). The current-download banner at the top is collapsed when nothing is
  in flight, instead of leaving an empty band, and returns as soon as a transfer is active. The clear-
  completed action sits at the far right of its heading row instead of flush against the label. Steam's
  native top bar (search, clock, status icons) is hidden on this page as well, and the list moves up into
  its height. Part of the Steam library theming, so it follows that toggle.
- **Panel order.** The **Top bar** section (network, downloads, notifications, friends) moved above
  **Layout**, so the reset-to-defaults button is the last setting in the panel again.
- **The PS5 top bar now covers what Steam's own bar used to.** Hiding Steam's bar in 1.12 also took its network
  status, download progress, notification bell and friends indicator with it. They are in the PS5 bar now: a WiFi /
  wired / offline glyph, the active download with its percent, the unread notification count and the number of
  online friends. Each one has its own toggle under **Top bar**, and the bell and friends icons open Steam's own
  notification tray and Friends tab.
- **Friends playing.** The game info line under a game's logo now adds "3 friends are playing" (hovering it lists
  their names), like the PS5's friends-who-play row.
- **See all.** Favorites and Installed end with a **See all** tile that opens that collection in the Game Library;
  the rows still show the first 14 on Home.
- **Home remembers your place.** Leaving Home for a game or the Library and coming back restores the game or tile
  you had selected instead of jumping back to the first recent game. A running game moves to the front of the row.
- **The rows stay current.** Installed, Favorites and recent games now refresh when Steam's collections change
  (install/uninstall, favourite, playtime) instead of only on the next visit.
- **Library search and order.** The Game Library has a search field for the current view and cycles its order
  through Recent, A–Z, Playtime and Size. The view and order are remembered between visits.
- **HowLongToBeat failures are visible.** A lookup that could not reach HowLongToBeat now says it is unreachable
  instead of claiming there is no data for the game.
- **Diagnostics.** A new panel section shows which Steam class modules the current client didn't provide, with a
  **Copy debug info** button and a re-check. That is the fastest way to report a Steam-update breakage.
- **Numbers follow Steam's language.** Durations, file sizes and the clock use Steam's locale and number format
  now (no more hardcoded "min", "h" or "½"); the clock no longer follows the operating system's locale.

## 1.12.1

- **No leftovers when the bar does turn up.** Steam still re-opens its bar in a few cases (coming back from one of
  its own pages, waking from sleep, a notification arriving), and its global search and notification buttons used
  to stay visible there while the clock and status icons were already hidden. The whole bar is hidden on the PS5
  screens now, whatever the buttons are called; Steam's own pages and its notification pop-ups are untouched.
- **The clock follows Steam's 12/24-hour setting again.** Steam keeps that format in its *friend* settings, not
  under the clock settings the plugin was reading, so switching it left the clock on the old format until the
  plugin reloaded. It's read from there now, mirrored from Steam's own clock as a backstop, and re-checked every
  couple of seconds — it flips within a moment of the change.

## 1.12.0

- **Steam's own top bar is kept off the PS5 screens.** Pressing up from the top row no longer slides Steam's bar in
  over the PS5 home — the global search plus the clock, WiFi, battery and avatar that the PS5 bar already shows.
  Steam's own pages (store, settings, its library) keep their bar, and with the setting off the press behaves
  exactly like stock Steam.
- **More room for the layout.** The space the native bar reserved is now ours: the Games / Media tabs, the top
  icons, the Media page and the home content all move up together, so every screen gains a little height. The
  setting is the existing one, now called **Hide Steam's top bar**.
- Changing a setting in the panel now applies to the PS5 screens immediately — the shell re-renders when a setting
  changes, instead of only picking the new value up on the next visit.

## 1.11.1

- **The home screen no longer shows through the tabs.** Scrolling down used to push the game row, the info
  cards and the rows below up behind the Games / Media tabs and the top icons, so two layers of text sat on
  top of each other. The home screen's scrolling area now starts just under the tab bar (the same place the
  Media tab's page starts), so whatever scrolls up is clipped there and the tabs stay readable.
- **Favorites / Installed / Shortcuts anchor under the tabs.** Moving down to one of the lower rows now
  scrolls that row's title flush with the top of the visible area instead of stopping a third of the way down
  the screen, so the game info and cards above it are no longer peeking into view. The scroll slack at the
  bottom grew along with it, so even the last row can reach that spot.

## 1.11.0

- **The clock is on the dashboard.** The PS5's top-right corner now shows the current time, ticking live and
  following SteamOS' own "24-hour clock" setting, so it's 12-hour or 24-hour exactly the way you set it. It reads
  the setting from the Steam client's own API rather than parsing Steam's config files, so it always matches.
- **Battery indicator.** Beside the clock sits the PS5's monochrome battery: a vertical outlined cell that fills
  with the charge level, a terminal on top, a bolt while it's on AC power, and the percentage next to it — but only
  when SteamOS' "Show Battery Percentage" toggle is on. Low charge tints the cell yellow (11–20%) or red (0–10%),
  and on a console without a battery the icon simply disappears.
- **New setting: UI scale.** Under the Appearance section, scales the plugin's own screens between 80% and 160%
  (100% is the default) — handy on a small handheld or a large TV display.
- **New setting: Hide top bar status.** Under the Layout section, hides the clock, WiFi, battery and avatar from
  Steam's own top bar, since the PS5 bar already shows them. It only applies while the PS5 home screen is on, so
  Steam's bar is never left without a status bar of its own.
- **Correct playtime for non-Steam games.** Steam's library overview reports 0 for non-Steam shortcuts (it only
  counts the running session), so the "Your time" card and the playtime under the Play button now read Steam's own
  playtime, which knows the accumulated hours. Lookups run only for shortcuts and are cached for a minute.
- **Info cards sit under Play again.** The time-to-beat, playtime, reviews and achievements cards are back in a
  row under the Play button, full screen width, so they can be larger. At a high UI scale that row falls below
  the visible screen, so scrolling down focuses the cards first — one more press then reaches the rows below —
  rather than jumping straight past them to the lower rows.
- The game's hero area caps its height at high UI scale, so the cards' row keeps a stable spot below it and the
  game info never drifts off screen.

## 1.10.0

- **The plugin speaks your Steam language.** 1.9.0 detected Steam's language, but the plugin only had English and
  Portuguese text. It now ships 14 languages: English, Portuguese, Spanish, French, German, Italian, Polish, Russian,
  Ukrainian, Turkish, Japanese, Korean, Simplified Chinese and Traditional Chinese. Any other Steam language gets
  English, never the operating system's language.
- Plurals follow each language's rules ("2 дня" / "5 дней", "2 miesiące" / "5 miesięcy"...).
- Translations live in `src/locales/`, one file per language, all checked against the English one so no string
  can go missing.
- **Rounded corners actually work now.** Steam registers a CSS property called `--r` as an angle, and the plugin used
  that same name for its corner radius, so Steam threw the value away and every tile, card and button on the plugin's
  screens came out square. The plugin's variables now have their own names, and the **Tile corner radius** setting
  (0–24 px) rounds the game covers on the home row, the lower rows, the Game Library, the info cards and the buttons.
- **The glass aura follows the corners.** The animated edge around the focused game now curves with the tile, and its
  light shades through grey and the accent blue as well as white and translucent black.

## 1.9.0

- **New setting: Hide bottom bar (Ocultar barra inferior).** Under the Layout section, users can now toggle off the
  controller button hints footer bar (A, B, X, Y buttons, Legion Go / Xbox / Steam glyphs) at the bottom of the screen.
- **Fixed SteamOS native language detection.** Robust locale detection mapping 30+ internal Steam language codes
  (such as "brazilian", "portuguese", "latam", etc.) to proper ISO prefixes, ensuring SteamOS in Portuguese or English
  always shows the matching UI text seamlessly.
- **Improved header and game row spacing.** Adjusted spacing between the top-right option buttons (search, settings,
  power, profile avatar) and the main home game tiles to prevent overlap when tiles or avatar focus labels are selected.

## 1.8.0

- **New setting: Open Steam's library.** When it's on, the Game Library tile at the end of the home row, its shortcut
  cards, the Game Library shortcut and the Media tab's Apps card open Steam's own library instead of the PS5 Game
  Library, so your TabMaster tabs and sorting are right there. The tile then shows "Steam Library". It's off by
  default, so the PS5 Game Library stays the default. Requested by a user on Reddit.

## 1.7.0

- **New setting: Style Steam's library.** Turn it off to leave Steam's own library as Steam draws it (capsule corners,
  focus, tabs and page background), for example to use TabMaster's tabs and sorting. The PS5 home screen, menus and
  Game Library are not affected. Requested by a user on Reddit.

## 1.6.0

- **Steam menu pills fixed.** Steam scaled the focused and the current item to 110%, pushing the pill past the
  panel's edge, where it lost its right corners. Items now stay inside the panel, the focus gets a gentle 2% lift,
  and its glow is no longer cut into a hard band.
- **Long labels fit.** Items are sized so "Friends & Chat" and similar labels fit instead of turning into Steam's
  scrolling marquee, and the focused label is always black on white.
- **Quick Access tabs are real circles.** The tabs are 48 × 64 px, so rounding them gave stretched ovals; a fixed
  circle behind the icon is the highlight now, without Steam's scale-and-clip focus effect.
- **Steam's library looks like the PS5.** A navy gradient page, tabs as pills in sentence case with dimmed counts, and
  a crisp white edge with a soft lift on the focused capsule instead of a wide white bloom.

## 1.5.0

- **Steam menu (left side) in PS5 style.** Dark navy glass panel, rounded items, a white focused item with black text
  and a soft glow, and the current page in bold with a small PlayStation-blue dot. Steam's blue panel and its
  translucent focus animation are gone.
- **The theme now reaches the Steam menu and Quick Access windows.** In Game Mode they don't always appear in Steam's
  popup list, so the plugin also looks them up through Steam's controller navigation, the way Steam itself tracks them.
- **Your time** card: non-Steam games show when you last played them instead of "Not played yet".
- The plugin panel shows its version, so you can check which build Steam has loaded.

## 1.4.0

- **Home row like the PS5.** The next games now sit right after the selected one instead of leaving a wide gap, and
  the game's name moves under them. The tile before the selected one peeks in at the left edge.
- **Lift and glass aura.** The focused game lifts slightly with a drop shadow, and a glass light band keeps circling
  its edge, blending white, grey and translucent black. It only rotates (a GPU transform), so it costs nothing per
  frame, and only the focused tile has it.

## 1.3.0

- **Game options on Select.** Press Select (View) or ≡ on any game tile, on Home, in the lower rows or in the Game
  Library, to open Steam's own game menu, with whatever other plugins add to it, such as SteamGridDB's
  "Change artwork…".
- The round **⋯** button next to Play now opens the same game menu, like on the PS5.
- If Steam's game menu can't be found after a client update, these buttons open the game's page instead.

## 1.2.0

- **Info cards under Play:** Time to beat (HowLongToBeat), Your time, Reviews and Achievements. Each opens the
  matching page. The Store and Game Library tiles get shortcut cards.
- HowLongToBeat lookups run only after the selection rests on a game, and are cached on disk for a week.
- **Menus are PlayStation blue and white now.** The Power menu and every other option menu get a dark rounded panel
  and a white focused item. Steam used to paint "Switch to Desktop" and other items red or green.
- The Steam menu and Quick Access are themed reliably: Steam bundles several copies of their style modules, and every
  copy is matched now instead of only the first.
- Shortcut tiles are glass tiles with a round icon instead of flat grey boxes.
- The background dims to PlayStation navy in the lower rows, and the game row and info fade out instead of sliding
  under the tabs.

## 1.1.0

- The selected game on the home row no longer hides or gets cut off. The row now slides by whole tiles with a GPU
  transform instead of resizing tiles and scrolling mid-animation, and the browser can no longer scroll it on its own.
- The game art crossfades with a slight zoom, and the row slides in when Home opens.
- Lighter on performance: every animation is a transform or an opacity change.

## 1.0.0

- First release: PS5 home screen, Games and Media tabs, Game Library, PS5 colors everywhere, Control Center-style
  menus, accent colors and PlayStation-style font.
