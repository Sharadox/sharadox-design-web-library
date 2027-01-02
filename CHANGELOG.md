# Changelog

What changed in each version of `@sharadox/sharadox-design-web-library`, newest first.

## 0.4.2

Documentation from one source: documentation.json, llms.txt and the README are written from the JSDoc and the guide (source/guide/index.md, the README's prose) by library-build-web-library's documentation-generate; lint fails when they are out of date. documentation.json ships in the package; the homepage is the library's section of sharadox.com/documentation.

## 0.4.1

The header's line gives way while its surface spreads over the screen (no seam under a phone's menu or side column panel); a Button with actions pads its control as any button's content, a link's words sitting where a button's do.

## 0.4.0

Its seventh round: every dropdown opens 16 from its button, its box padded 8 with its items 8 apart (`FloatingFrame`, `Popover`, `Menu`; `--floating-gap` and `--floating-panel-gap` are gone, and so is the header's own gap); floating pieces and dialogs land on whole CSS pixels with no translate (`wholePixel` rounds, `useWholePixelPlace` only grows sizes, one more pixel where centering leaves a half), so their 1px line is as crisp on every side at densities 1 and 2; `Button` takes `actions` (its own controls in its suffix, never pressing it); `CommunicationMenu`'s communications are full-width buttons, Mark as Read an open envelope (`email-open`, icon-web-library 0.12.0) and Delete in each one's suffix, pressing one marking it read; the new `ScreenPanel`, the one way anything opens over a phone's screen: `ApplicationHeader`'s menu and `SideColumn` on a phone (full screen under the header, never a card from the side, a cross in its top row), the header's own surface spreading behind it (covering its line, so no seam) and shrinking back; a hidden `SideColumn`'s button pops in and out like the phone's; `ApplicationHeader`'s `hideOnScroll` is off by default; the fonts are tokens (`font-family`, `monospace-font-family`, `serif-font-family`, `pixel-font-family`); `relativeTime` has its own module (`…/relative-time`); `NotificationBell` and `Drawer` are deprecated (`CommunicationMenu`, `ScreenPanel`).

## 0.3.0

Actions are named by their verb: the export path `@sharadox/sharadox-design-web-library/chart-tessellation` is now
`…/chart-tessellate` (`fillTriangles`, `strokeTriangles`, `segmentTriangles` and `shapeOutline` keep their names).
Scripts: `documentation:build`; CI job `prerelease-delete`.

The application layout: `ApplicationLayout`, `ApplicationHeader` (hides scrolling down, shows scrolling up, a phone
menu), `GlobalNavigation`, `ApplicationBody`, `SideColumn` (open, folded or hidden, resizable, remembered; a drawer on
phones from a draggable `FloatingButton` or the screen's edge), `LocalNavigation` (submenus with a way back),
`PageOutline` (On This Page), `CommunicationMenu` with `useBrowserCommunications`, and `useRememberedValue`. Its
dependencies move to released versions.

Its fourth round: `ApplicationHeader` hides and shows only after 16 pixels of travel one way (a shaking scrollbar drag no longer makes it flicker), sits on the floating surface (the page's color, mostly opaque, blurred behind), and its phone menu fills the screen under it, holding the page still with its scrollbar's room kept, its button's three bars swapping to a cross (out, then in); `GlobalNavigation`'s vertical rows are a local navigation's, its dropdowns `>` submenus with a back button (`backLabel`), through the new `useSubmenuNavigation`; dropdowns (`Popover`, `Menu`, `NotificationBell`) get a pointer aiming at their button (`FloatingPointer`, `floatingPointerPlace`; `pointer={false}` leaves it out); an `Indicator` pops out when its count reaches 0; `SideColumn`'s phone button is three bars and pops in and out; `SideMenu` follows the header as it hides.

Its fifth round: dropdowns (`Popover`, `Menu`, `NotificationBell`) float in the new `FloatingFrame`, one element in the top layer holding the panel and its pointer, so the two come and go as one, growing out of the pointer's tip and shrinking back into it (`FloatingPointer` takes no properties now, `floatingPointerPlace(button, panel)` gives the button's center from the panel's corner; `NotificationBell` takes `defaultOpen`); every floating panel is placed by `useTopLayer` on whole device pixels, its size grown to them (no CSS anchor positioning: a box on a fraction of a pixel drew its 1px line thinner on some sides), marking `data-top-layer-side` and `--top-layer-anchor-x`/`-y`, and is kept inside the screen when neither side has room; dialogs and drawers are moved onto whole pixels too (`useWholePixelPlace`, `wholePixel`, `wholePixelUp`); the phone menu and drawers fade in and out where they stand, never sliding; `ApplicationBody` lines its outer edges (drawn over them, taking no room, so its columns' contents stay lined up with the header's row) and lets a part marked `data-full-bleed` cancel the content's 16 of padding, reaching the column's lines; `ApplicationLayout`'s footer is one wrapped box with its own 16 of padding, built as the header is.

Its sixth round: `ApplicationBody`'s outer side lines show only while it doesn't touch the screen's edges (its page, now a size container in `ApplicationLayout`, wider than the wrapper; never full screen), the content having none of its own and each side column one on its content's side only; the new `AnnouncementBar` (notices over the header's row, filled in the brand color, one at a time, closing remembered on the device by id) and `ApplicationHeader`'s `announcement`; `Menu`'s panel is outlined like every dropdown whatever its button's variant (Communications' three-dot More now shows its box and pointer); `SideColumn` holds anything (`leading` before its title; its `icon` property is gone: hidden and on phones its button is always three bars), folds with a single chevron toward its outer edge and hides with a cross; `useSubmenuNavigation` returns `back`, an arrow icon button to draw before the title (the submenu's name), in place of the back row, in `LocalNavigation`'s column and drawer and in `GlobalNavigation`'s phone menu. Communications' More opens centered on its button like every other dropdown (its box no longer stops short of it), its pointer on it. `AnnouncementBar` draws no line of its own and keeps no room for one, so its row lines up with the header's to the pixel.

Its third round: the wrapper is back without boxing the page: `ApplicationHeader`'s row, `ApplicationLayout`'s footer contents and `ApplicationBody` (its columns and content) are each wrapped at `--wrapper-width` (1280, padding included), their lines still edge to edge; `ApplicationBody` takes `fullScreen`; the header keeps its 16 gaps on every screen.

Its second round: popovers and menus open below their button, centered on it, 8 away (a header's 16, through
`--floating-gap`) and 16 from the screen's edges, and a popover's buttons line their words up at their start; an icon
button shows its name in the browser's own tip; `TruncatedText` shows cut words whole in a tip; `IconChoice` (and
`Choice`'s `iconOnly`) for icon radio groups framed like a switch; `ApplicationHeader` puts its sections 16 apart (8, and its buttons 4, under 360) and
takes `hideOnScroll`; `useRememberedValue` keeps every use of a key on the page in step; `SideColumn` snaps between open, folded and hidden as its border is dragged, comes back from a
16 pixel strip at the page's edge, and on phones opens from a fixed button below the header and from either edge
(its `phone` property is gone); `GlobalNavigation`'s dropdown chevron sits with its words; a `Switch`'s knob is painted whichever style sheet loads last.

## 0.2.1

- The first 34 earlier changes (see the git history), then:
- Charts: a drawing-independent engine (model, SVG and WebGL renderers, shared interaction and accessibility) (#37)
- Changelog: batch 22 (#38)
- Charts at scale: shared WebGL context, lean SVG, lazy table, thinned axis words, palette lead (#39)
- Sizes by height: 16, 24, 32 and 48; tags one size down, 16 without their outline (#40)
- Charts, range, image, form, scroll lock and scrollbar corners (#41)
- Scroll lock: keep the gutter only where the scrollbar takes room (#42)
- Changelog: sizes by height and batch 23 (#43)
- Rename to sharadox-design-web-library (#44)
- License hub layout; AGENTS.md (#48)
- The tool's path in the flat workspace (#49)
- License names, client copyright and the tool's sibling path (#50)
- PhoneField: a bare page language takes its region (pt-PT, en-US) before Intl (#51)

## 0.2.0

- The library is now `@sharadox/sharadox-design-web-library`, Sharadox's own design system (was
  `@sharadox/graphical-user-interface-web-library`). Nothing else changes: only the import name.
- A 16 phone field is exactly 16px tall (its country button keeps no room for an edge it doesn't draw).
- Sizes are named by their height and written as numbers: `16`, `24` (new), `32` (the default) and `48` (were small,
  medium and large), per breakpoint too; text and icons 10, 12, 14 and 16px; CSS values `--size-<height>-<value>`.
  Tags inside a tag field are one size down (a 16 field holds 16 tags without their outline). Box takes
  `outline="none"`. The range's knobs and chosen area are one bar, its rounded ends the knobs, and a shown value keeps
  the room of the widest it can show. Image shows the library's skeleton in its own look until the picture loads. A
  form with a surface pads 16. Fields show the library's own words for the browser's checks, translatable once
  (`InterfaceWords`) or per field (`validityMessages`). While a dialog is open the page can't scroll at all, its
  scrollbar's place kept with the track's look (only where scrollbars take room). Line charts take
  `points="automatic" | "always" | "never"` (automatic hides crowded dots); a chart with a direction per screen width
  shimmers until it knows which applies.
- Charts are one drawing-independent engine: a model (data, scales, layout and every mark's shape, in any `direction`: left-to-right, right-to-left, top-to-bottom, bottom-to-top, following the page's direction by default), an SVG renderer, a WebGL renderer chosen past `CHART_WEB_GL_THRESHOLD` marks (or by `renderer`), and shared interaction (a spatial index, the keyboard, HTML tooltips and legend) and accessibility (labels, announcements, the hidden table). Bars round their corners clamped to half their smaller side (never an oval); lines follow the marks' rule (pale at rest, full when focused).
- Surfaces. `opaqueTransparency` flips only see-through backgrounds (gradients too), never borders or text; one shared backdrop. The phone menu always fills the screen. Scrollbars are cut by their box's corners, and the page keeps its scrollbar drawn while it is locked. Code's copy button floats over its top end corner. The focus ring is magenta. A drawer's content starts at the top.
- Pieces. The range is drawn like the switch (an outlined track, filled knobs and chosen area; small by default). Grid stretches its items by default. Image takes the picture's own shape unless given a ratio. Form turns off the browser's pop-ups and lists its checks in each field's errors, padded when it has a surface. An inline button group keeps its gap. On one day, a date range's end time is never before its start. A popover's trigger looks pressed while it is open. Pagination, breadcrumb, menu and date picker use the icons' relative names, so their arrows follow the reading direction.
- Fundamentals. New pieces, each on Box: `Grid` and `GridItem` (tracks, areas, flow, gaps and every alignment,
  per breakpoint, with breakpoint values for free lengths), `Image` (next/image with ratio, fit, a shimmer until
  loaded and a fallback), `ButtonGroup` (joined buttons, toolbar keys), `ScrollArea` (fading edges, snap),
  `Popover` (a panel anchored to any trigger), `Drawer` (a modal sheet from any edge; Dialog and Drawer share
  `Modal`) and `Form` (reveals every rule error, focuses the first broken field and blocks sending; pending state).
  `opaqueTransparency` mirrors a box's see-through alphas (15% → 85%), on by default for every floating piece. The date
  picker selects ranges (`selection="range"`, days and/or times, `disabledDays`). On filled charts the hovered mark
  turns the others transparent; the line chart and the legend follow the same focus. The picture picker shows the whole
  picture in a square frame with three cyan guides and zooms with a slider between minus and plus buttons (no preview).
  The scrollbar thumb rests transparent and active, filled on hover, on a glass background track. The skip link is
  filled brand medium, placeable, 16px from the edges. A bar link to the current page scrolls to the top. The phone
  menu is only as tall as its items. Code lines are 1.75 high. The indicator follows its host's color and hides at 0
  (`showZero`). A field with errors takes the error color over a passed one, and its list is announced once typing
  settles. Pagination's first and last use double chevrons. Fixes: the drawer's dialog carries its style sheet's class.
- Refinements. An `Indicator` any box carries (Box's `indicator`: a dot, a count with `maximum` (99+) or short
  content, at any vertical and horizontal position, end and end by default; filled brand active small by default). The
  `NotificationBell` is a plain icon button (outlined, index, medium) showing its unread count in an indicator (its
  `badge` part is now `indicator`). The `Spinner` draws the icon library's `spinner` and animates its bars;
  `Pagination` uses `chevron-first` and `chevron-last`, shown unless `firstAndLast={false}`. Fields list every
  problem below them (`rules`, `fieldErrors`, `useFieldCheck`), checked once something was typed and the field left
  (or on a submit attempt), then live. Code boxes: typing on a filled box replaces it and moves on; Delete removes the
  next box's character. Tag input: every remove button is a Tab stop; sizes and gaps like the other fields. Phone
  field: the guessed country, then `fallbackCountry`, else none. Progress and range show a visible label row
  (`hideLabel`). Steps are vertical below 640. Every color has a `highlight` part (index: brand) for marks. Chart
  marks are transparent and active except on a filled chart, the one interacted with turns filled; filled charts show
  their grid. QR codes merge touching modules into shapes, rounding only outside corners (square 0, rounded 1/4,
  circle 1/2 module). The picture picker shows the whole picture with cyan crop guides for every corner style. The
  scrollbar defaults to brand, outlined, enabled (`defaultScrollbar`), its thumb filled on hover and grab. The phone
  menu lives in the bar's own box (one surface); the side menu shares the bar's surface (`bar-surface`). The
  countdown is padded. Divider, separator and indicator lines are never curved. `DescriptionList` is removed.
  Fixes: text replaced right after a field is focused (a paste, a fill) stays instead of going back to the chosen
  option; progress and range show their value once (in the label's row, or only where `showValue` puts it); a file
  drop's hidden input no longer draws its words in a gradient color; icons take a gradient color's gradient wherever
  its text does (`InterfaceGradients`, drawn by `InterfaceStyle`), so pagination's chevrons are rainbow too.
- A `SearchField` (a search input in a search landmark, a clear button in its suffix, Escape clears, Enter searches,
  a debounced change, optional suggestions), a `PhoneField` (a country button with flag and calling code opening a
  searchable list named in the page's language, E.164 value and parts, a pasted international number picks its
  country; `phone-number` holds the compact table of calling codes) and a `TagInput` (badges with remove buttons,
  Enter or comma adds, paste splits, Backspace removes, arrow keys between tags, maximum, duplicates, validation,
  suggestions, hidden inputs). A listbox option may show `content` beside its label; a field box's click handler that
  prevents the default keeps the press its own.
- Text, code and QR codes. `Text` draws any kind of text (`kind`: title, headings, subtitle, lead, paragraph, label,
  caption, quote, address, and running text: emphasis, strong, code, keyboard, mark, time…) in the element that means
  it, with that kind's look (`as` picks another element); inline variant, following its container's alignment. `Code`
  shows highlighted code (highlight.js core and 13 common languages, synchronous on the server), as a block (a title,
  a copy button, line numbers, scrolling or wrapping lines) or inline; its token colors are interface values
  (`--code-*-color`, from the palette) and take the fill's text on a fill. `QrCode` draws any value as SVG in the
  piece's color, its modules shaped by the corner style, with any error correction, quiet zone and a center logo.
  New interface values: `monospace-font-family` and the code colors; a box's `--box-on-fill` says whether it is
  filled. New dependencies: `highlight.js`, `uqr`.
- Data and navigation pieces, each building on Box with every part taking every base property: `Table` (a semantic
  table from columns and rows or its own rows: sortable columns with `aria-sort`, controlled or not; row selection
  with checkboxes and select all; sticky header; scrolling across on narrow screens; empty and loading rows; zebra
  rows and lines in the line style; density from the size; `compareValues`), `Pagination` (pages with ellipses,
  previous and next, optional first and last, buttons or links, compact on phones, any orientation;
  `paginationRange`), `EmptyState`, `Breadcrumb` (inline links, direction-aware chevrons, the current page marked,
  long ones collapsing into a `…` menu), `Menu` (the WAI-ARIA menu button: actions, links, separators, labelled
  groups, checkable, disabled and destructive items, icons, submenus, typeahead, any placement, in the top layer) and
  `Steps` (done, current and upcoming steps, clickable to go back, connectors in the line style, any orientation).
- Application pieces for the account system: `Alert` (an in-page message in any color, the role colors' icons, alert
  or status by color, a close button, a full-width banner), `Countdown` (to a time, `mm:ss` or `h:mm:ss` in the
  locale's digits, `onEnd`, heard only at checkpoints, paused while hidden), `DescriptionList` (read-only label and
  value rows in a `dl`, horizontal or vertical, a value skeleton while loading, an action per row), `FileDrop` (a drop
  zone with a real file input behind its button: type, size and count checks with messages passed in, the active state
  while files are over it), `PicturePicker` (chooses a picture, crops it in a square or round frame by dragging,
  pinching, the wheel, a zoom range or the keyboard, previews it in an Avatar and hands out a Blob; `cropRectangle`),
  `SideMenu` (the sticky menu that glides to a page's sections and marks the one being read, floating on the background color's blurred tint like the bar) and `NotificationBell`
  (the unread count on a bell opening the latest notifications in a panel). The role colors' icons and roles are shared
  (`colorIcon`, `colorRole`).
- `Progress`: a track filled to any value between `minimum` and `maximum` (role `progressbar`, or `indeterminate`),
  or with `adjustable` a slider (a thumb the pointer drags and the keyboard moves, a hidden input for forms); its value
  shown at the end, start, above, below or inside, as a percent, a `currency`, a `unit` or a `format` of your own;
  horizontal (direction-aware) or vertical. `Range`: the same with a low and a high thumb. Shared: `Track`,
  `track-value`, `value-format`.
- Charts in their own SVG, no dependency: `PieChart` (and donuts), `BarChart` (vertical or horizontal, grouped or
  stacked), `LineChart` (areas, points). Each mark is a box drawn in SVG in its series' color (`CHART_PALETTE` order
  from the chart's color by default); a tip shows a mark's value on hover or from the keyboard; screen readers get an
  image named by the label and a hidden table; axes, grid and legend; they scale to their width, their height and
  text follow the size, and they animate in only where motion is welcome.
- The bar's first paint is final: it undoes the browser's popover defaults (centered, fit to its content) before the
  script shows it in the top layer, so nothing shifts on load.
- The skip link enters the top layer while focused, above the bar, floating panels and notifications.
- The scrollbar's line is the scrollbar's own edge: it shows even when there is nothing to scroll.
- Filled floating pieces (dialogs, notifications, tips' bubbles, lists, the date picker's panel, the bar and its phone
  menu) fill in their own color, in their color style, ignoring a `backgroundColor` passed (which still tints them
  outlined or transparent: `floatingBackgroundColor({ variant, color, backgroundColor })`).
- A dialog's bottom line always shows: its panel scrolls itself, the dialog around it clips nothing.
- `background="opaque"` is gone: a box's background is `index` or `none`; floating pieces sit on the `background`
  color's 15% tint.
- `DatePicker standalone`: the panel's content (any of the date, time and zone) by itself in the page, no field,
  never in the top layer, never closing.
- `Avatar` shows any one thing: a picture, a CSS `gradient`, any `text`, an `icon`, children, or its color alone
  (`swatch`, gradient colors such as rainbow too); the user icon only with nothing at all.

- Icons (`@sharadox/icon-web-library` 0.8) come in three corner versions; each corner style shows its own
  (`--icon-corner-*`), a brand's own corner style the rounded one.
- Sections hold only real action buttons: a select's and combobox's chevron sits at the end of the main section, the
  date picker shows its icon there and its field is the combobox (`openLabel` and `openButton` are gone). Tips are
  small. The keyboard ring is cyan. The page always shows its scrollbar, with up/down buttons and the thumb 4px in.
- Dialogs lock the page's scroll (`useScrollLock`), give their color to their index-colored children, write index
  running text in middleground, have the bar's backdrop and leave smoothly. The phone menu wears the bar's look,
  padded 16 above and a side.
- A `backgroundColor` property on every box: its background's color (outlined, transparent: that color's 15% tint,
  at rest too; filled: the fill). Floating pieces are back to 15%: active, on the `background` color's tint when
  outlined or transparent (`floatingBackgroundColor`). A field with an error
  opens its panel in the error color.
- `Navigation` takes a `position`: top (default), bottom, left, right, vertical-start, vertical-end,
  horizontal-start, horizontal-end (side bars are `--bar-width` wide, top bars below the collapse width); the page
  keeps room for it and notifications stay clear of it (`--bar-inset-*`). Its phone menu scrolls. The bar is active,
  on the background's tint.
- A tip opens with one tap on a phone and closes on a press outside.
- A `background` property on every box: `index` (its variant's own), `none` (none in any state; the `no-background`
  variant is gone: `variant="transparent" background="none"`), `opaque` (the tint at 100% − its alpha, over what it
  sits on). The bar, dialogs, notifications, tips' bubbles, the date picker's panel and lists are opaque and enabled
  by default, in their piece's look; the bar is above every floating panel, a modal dialog above it.
- Inside a filled piece, everything without a color of its own takes the fill's text color (`isFilled`, `insideLook`,
  `insidePartProperties`); index acts as inherit inside a fill.
- While any notification is hovered or focused, none leaves. A large date picker's calendar is medium below 640px.
- Submit buttons are filled in brand. One scrollbar style everywhere (thumb and inner line in the foreground border
  color, no background), from the interface's style sheet. Filled boxes part their sections with a line in their
  text color. The keyboard ring is 4px away. Checkboxes and radios are small; a switch that is on is active; a
  choice's options are transparent.
- Floating panels (select and combobox lists, the date picker's panel) take their field's look in the active state,
  with no glass background of their own; the dialog is outlined and active, its close button transparent; a tip's
  button is active while its tip is open. The time selector is centered, its 12-hour switch small; long options grow
  with their wrapped lines.
- Notifications share one store: ordered by time (newest first at the top and the center, last at the bottom), five
  per stack whatever their colors, kept while hovered or focused. The navigation bar is a box like any other (outlined,
  foreground, active by default), its only line the one parting it from the page; opening its phone menu keeps the
  page's scrollbar room.
- Notifications: `notify(message, color?)` takes any color (success, information, warn and error keep their icons;
  `tone` and `"plain"` are gone: leave the color out for index). Every provider's notifications at one position share
  one stack (`data-notification-stack`), so they never overlap; padding 8, gap 8, 16 from the page's edges and the
  bar (`--bar-height`). The close button is transparent. Outlined notifications and tips' bubbles take the ordinary
  active tint and blur; an inline tip's bubble is outlined.
- The date picker opens when its field takes focus. The controls in a field's sections (number fields' minus and plus,
  the password's eye, the date picker's open button) are no-background and index. Every 1px gap is 4px.
- The corner style `rounded-square` is now `rounded` (still 4px, the default).
- A new variant, `no-background`: like transparent, never a background in any state.
- The active state keeps the hand cursor, like hover.
- Defaults: badges small, avatars index, number fields' buttons no-background and square. Notifications take their
  tone's color (success, information, warn, error); a notification given no tone is `plain` (index, no icon).
- A password `TextField` has an eye button in its suffix to show and hide it (`showPasswordLabel`, `passwordButton`).
- Typing in the date picker opens its panel. A tip's bubble sits over its button again (centered axes span the
  anchor). A radio follows the pointer like a checkbox, and is active when checked.
- The keyboard's focus ring is outside the piece: 1px away, twice a line thick, magenta (the new `focus` color),
  following its corners, only for the keyboard (`…/focus-source`). The `--*-focus-color*` and `--box-focus-color`
  variables are gone. A field is active while its control has focus.
- The date picker's field takes a typed date and time in the page's format (`openLabel` names its open button;
  `invalidError`; `display` and `suffix` are gone; `placeholder` is text). `…/date-time` parses and formats local
  dates and times (`parseLocalDate`, `formatLocalDate`…).
- Owner-set defaults: switches small, avatars foreground, the wrapper 32 above and below, navigation buttons
  transparent (`ButtonDefault`), notifications outlined index and active (tones keep their icon and role), checked marks
  active, lists' chosen option active without a check, options transparent 1px apart, lists exactly their field's
  width, tabs transparent, number fields' buttons foreground, tips' bubbles active and reachable by the pointer, code
  boxes any character (`characters="numbers"` for digits only).
- Lists, the date picker's panel and tips open in the browser's top layer (Popover API): nothing that scrolls or clips
  cuts them. CSS anchor positioning places them, flipping where there's no room; a script where it's unsupported.
  `…/top-layer` (`useTopLayer`, the `panel` mixin) and `…/top-layer-position`. A list is at least its field's width.
- `DatePicker` is composable: `date` (on), `time`, `timeZone` and `seconds` (off), time alone too. Its value is parts
  (`{ year, month, day, hour, minute, second, utcTimeZone }`, 24-hour, an IANA zone); the month and year in its header
  open selectors to jump; time columns with a 24h/12h switch (24h by default); a zone list searchable by place. Its
  panel (`panel`, was `calendar`) takes its field's look; the field is active while it is open. Days and the month
  buttons are transparent, 1px apart, the chosen one active. `…/date-time` turns parts into ISO strings, instants and
  any display style (`parseDay`, `formatDay`, `monthDays` moved there, months now 1–12).
- Select and combobox lists take their field's look (variant included), the field active while open.
- A checkbox's (and radio's, and switch's) mark follows the pointer over it and its words; Space unchecks the chosen
  radio. A tip's bubble is at rest (`enabled`) by default.
- Neutral defaults: every piece starts outlined, index and medium, in the interface's corner and line (Button, Badge
  and Avatar were filled; the avatar round; tips, tabs, choices, days, navigation links transparent). Pressable boxes
  start `index` (they follow the pointer), everything else `enabled`. Code boxes are large by default.
- A state never changes a variant: filled stays still on hover and press (only the cursor shows it), a checked mark
  only shows its check, a switch that is on only moves its knob, and a chosen tab, option or day keeps the others'
  variant in the active state (`Button`'s `chosen`). A tip's bubble is its button's variant, pressed. Code boxes'
  digits are squares of their size (medium by default), spread over the width.
- `circle` corners are 24px. Elements inside a section sit 8px apart (4px in inline boxes, whose sections sit 4px
  from their text). Every sized piece is exactly 16, 32 or 48 pixels tall (a small badge was 17; a closed accordion
  item was 50).
- `color="inherit"` follows the parent (its text color inside a filled parent).
- Dotted and dashed gradient lines show the gradient (`background-clip: border-area`; flat where unsupported).
- `aria-*` reach a field's, checkbox's or switch's real control (`…/control-aria`).
- `RadioGroup`: pressing the chosen radio unchecks it; `value` and `onChange` take `null` for none.
- Close buttons take their piece's size; the navigation bar's buttons and links, style switches and tips are medium.
- A piece's own looks give way to a passed variant, corner or padding.
- Every box follows the pointer unless a `state` is set, a plain `<Box>` included.
- Every piece follows the pointer by default (hover and pressed looks) unless a `state` is set; the hand cursor only
  where a click does something (`data-pressable`). Text and icons are always the size's text size (an avatar's
  initial and icon, a card's description, hints, errors, weekdays, code digits).
- The line between a box's sections follows its direction, at every breakpoint. A sectioned box pads inside its
  sections, every control alone in a section fills it to the box's edge, and a click on the border presses the
  section under it (the number field's plus, say).
- Every piece builds on Box: each takes all of Box's properties (every look, every layout value, `as`, any attribute)
  plus its own, and what is passed wins over the piece's defaults. A piece made of several boxes takes them on its main
  box, and each part through a property of its own (`listbox`, `panel`, `closeButton`…), starting from the piece's
  look (`partProperties`). `BaseProperties` is the typed base every piece's properties extend.
- Moved to parts: a variant or state for tabs goes in `tab`, for a choice's options in `option`, for a radio
  group's radios in `checkbox`, for code boxes' digits in `digit`, for accordion items in `item` (on the piece itself
  they style its main box). A field's `className` reaches its field box (the column is `container`).
- `ownProperties(caller, own)`: a piece's own handlers join the caller's instead of replacing them (the caller's
  first; `preventDefault()` stops the piece's). `defined(properties)`: a property passed as `undefined` keeps the
  piece's default, as before.
- A box holding nothing renders no children, so `as` can be a void element; `Separator` is an `hr` again, and a void
  element's glow is always outside it.
- `Button` has one properties interface (a link with `href`), so other pieces can extend it. `PieceLook` and
  `InteractiveLook` are gone: `BaseProperties` is the one base.
- A click just outside a rounded corner misses the piece: a box's content and sections leave the pointer to the box.
- `Avatar` draws only the data it gets: without a `name`, the user icon (named by `label`, "Signed Out"); with one, its
  first character exactly as written (`initial`, which replaces `initials`); with a `picture` (was `src`), the
  picture as the box's own background, inside its border and over its fill.
- Everything comes in with a fade and goes out the same way, backwards: `usePresence` keeps a piece while it leaves
  and the `presence` style mixin runs its coming animation backwards (`--presence-translate`, `--presence-scale` for
  a move). Lists, the calendar, the phone menu, notifications, tips, spinners and tab panels use it. The dialog stays
  on top with its backdrop while both fade away, through leaving keyframes of their own, on
  `--leaving-easing` (the coming curve turned around).
- `CrossFade`: content that changes fades out, then the new content in, in the same place (its size never jumps).
  The copy button's words give way to a check that way, keeping its size and its name.
- Modifications are properties of their own: `glass` (on by default, `false` to take it away) and `glow` (alone, or
  `{ horizontal, vertical, boundary, cursor }`); `modifications`, `glowPosition` and `glowBoundary` are gone.
- Positions along each axis apart, every combination possible: horizontal `start`, `center`, `end`, `left`, `right`;
  vertical `start`, `center`, `end`, `top`, `bottom`. A glow rests at the center of the end by default; the
  notifications sit anywhere (`horizontal`, `vertical`; the end of the top by default), and so does a tip around its
  button.
- Every component takes every look that applies: variant, color, color style, corner, line, size, glass, glow, state,
  prefix, suffix and icon (Tip, Avatar, CopyButton, Choice, Switch, Tabs, Accordion, Dialog, CodeBoxes, the fields,
  Skeleton, SkeletonValue, Spinner, Separator). `icon` is a Box property.
- `RadioGroup` holds `Checkbox`es, which become its radios: one component, the same look, the right semantics.
- Form controls: `Field`, `TextField` (and text areas), `Checkbox`, `RadioGroup` and `Switch`; a box can hold a
  form control (`field`).
- Layout pieces: `Wrapper` (the page's width), `Card`, `Separator`, `Badge` and `Avatar`.
- Choosing: `Select` (the interface's own, never the browser's), `Combobox` (filters as you type, ignoring case and
  accents) and `NumberField` (minus and plus sections), on a shared `Listbox`.
- Feedback and helpers: `Dialog`, `Tip`, `NotificationProvider` with `useNotification` (tones in the interface's
  colors), `Skeleton`, `SkeletonValue`, `CopyButton` and `CodeBoxes`.
- `Navigation`: the sticky bar with its links and actions, and a phone menu below a chosen width.
- `Tabs`, `Accordion` (smooth, one or several open) and `DatePicker` (a calendar grid in the page's language).
- A button's forced `disabled` state looks disabled and refuses clicks but stays focusable; only `disabled` makes it
  natively disabled.
- Every module style sheet is tested to compile as a pure CSS module, as Next.js needs.
- States: `index` (the default) follows the pointer; any other state is set and stays (`enabled` never turns on
  hover). `active` and `loading` look pressed with the default cursor, and a button ignores clicks in them.
- Transparent colors at 15%.
- Colors have parts, each another color: `on`, `hover`, `active` (its hover by default), `background` and `border`
  (its background by default). Middleground is a color like any other.
- `index`: every component's color by default (middleground text turning foreground, on foreground's fill and
  border); titles are in their color's active color (on a fill, its text color).
- Filled and transparent boxes have no border: the line's thickness is padding instead, so every variant is the same
  size. Outlined boxes part their sections with a border.
- The focus ring is drawn inside the box's edge: brand, or foreground on a brand fill, or background on a
  foreground fill. `SkipLink`: the first link, to the main content, shown only to the keyboard.
- Every component's default size is medium.
- Gradient colors (`gradient: ["red", …]`, at every alpha) and `rainbow`: the six hues on fills, text, hover
  backgrounds, outlined borders and separators. A field's typed text is the flat color (browsers don't scroll text
  clipped from a gradient).
- Boxes are exactly their size (16, 32 or 48): a line of text fits inside the minimum size, and a number field's minus
  and plus fill their sections.
- Glass only where there is a background: an outlined or transparent box blurs what is behind it only while hovered
  or pressed.
- A field is pressable on its whole surface: a click on its edge, padding or an icon-only prefix or suffix focuses its
  control (or presses it, a select's). A number field's minus and plus take the corner style; tab lists' lines run
  straight. Skeletons share one light across the screen that loops without a seam.
- A box with sections pads inside them, so the lines between them run from edge to edge. The bar's line has no
  corners.
- Positions: every physical and logical place on a box, and a brand's own (`positions`).
- Modifications (`modifications={["glass", "glow"]}`): glass, the default, and a glow that breathes, floats, rests at
  `glowPosition` (or follows the pointer at `cursor`), glides toward the pointer and swells while pressed, outside
  the box or inside it (`glowBoundary`), from `@sharadox/pointer-web-library`'s `followPointerPosition`.
- The wrapper's 1280 includes its padding. The navigation bar spans the screen, its content in a wrapper.
- Polish from using the new pieces: `Steps` connectors take only the room between steps (words go under the marker,
  steps onto a new row, never overlapping) and `orientation` takes a value per breakpoint (`responsiveMap`). `Alert`
  icons are the text's size, its actions wrap under the text when narrow (`contentBox`), and the role icons are
  `success`, `information`, `warning` and `error` (`colorIcon`, notifications and the bell too). `Code` without a
  title has no header: a square copy button sits in its top end corner; a `square` `CopyButton` shows only its icon.
  `Pagination`'s first and last show double chevrons and, on a fill, the current page is underlined. `Breadcrumb`'s
  chevrons take its color. `Countdown` is exactly its size. A filled `Table`'s sticky header sits on its fill.
  `SideMenu` keeps the chosen item marked until the person scrolls (reduced motion too). `NotificationBell`: a small
  badge at any size (the bell exactly its size), the focus kept in the panel when an action removes its button, 16
  from the screen's edge. Charts: on a filled chart the first series is the text on its fill (`chartColors`
  `filled`); gradient colors paint marks and lines with their gradient (`chart-paint`); a legend beside the drawing
  goes under it when there is no room. Visually hidden text (a chart's table, status lines) shares one mixin with
  paint containment, so a gradient color's text paint never shows it.

## 0.1.0

- The interface's configuration (`defineInterface`), its style sheet from one source of truth per value
  (`interfaceStyleSheet`, `InterfaceStyle`), values per breakpoint (`responsiveAttributes`), the box's axes, `Box`,
  `Spinner`, `Button` (a client component; its axes in `button-axis`), `Choice`, `interfaceStyles` and
  `StyleSwitch`.
