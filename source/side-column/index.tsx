"use client";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { usePresence } from "@sharadox/sharadox-design-web-library/presence";
import { ScreenPanel } from "@sharadox/sharadox-design-web-library/screen-panel";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import type {
  SideColumnProperties,
  SideColumnRange,
  SideColumnState,
} from "@sharadox/sharadox-design-web-library/side-column/type";
import styles from "./index.module.scss";

/** Where a tablet starts, and a computer. */
const TABLET = "(min-width: 768px)";
const COMPUTER = "(min-width: 1280px)";
/** How far the keyboard's arrows move its border. */
const KEYBOARD_STEP = 16;
/** A folded strip's width: its 32 buttons and 16 of padding on each side. */
const FOLDED_WIDTH = 64;
/** How far in from the edge a finger drags before the column opens on a phone. */
const EDGE_DISTANCE = 24;

const STATES: readonly SideColumnState[] = ["open", "folded", "hidden"];
const isState = (value: unknown): value is SideColumnState => STATES.includes(value as SideColumnState);
const isWidth = (value: unknown): value is number => typeof value === "number";

/**
 * The screen's range now: a `phone` under 768 pixels wide, a `tablet` under 1280, a `computer` from there.
 *
 * @example
 * screenRange(); // "computer"
 */
export function screenRange(): SideColumnRange | "phone" {
  if (matchMedia(COMPUTER).matches) return "computer";
  return matchMedia(TABLET).matches ? "tablet" : "phone";
}

/** The screen's range, followed as it changes; unknown before the page runs (the first paint is the style sheet's). */
function useScreenRange(): SideColumnRange | "phone" | undefined {
  const [range, setRange] = useState<SideColumnRange | "phone">();
  useEffect(() => {
    const queries = [matchMedia(TABLET), matchMedia(COMPUTER)];
    const update = () => setRange(screenRange());
    update();
    for (const query of queries) query.addEventListener("change", update);
    return () => {
      for (const query of queries) query.removeEventListener("change", update);
    };
  }, []);
  return range;
}

/** Whether an element is in right-to-left text. */
const rightToLeft = (element: Element) => element.closest("[dir]")?.getAttribute("dir") === "rtl";

/** The state a drag to `width` lands on, and its width when open. */
interface Snap {
  state: SideColumnState;
  width: number;
}

/**
 * Where a drag to `width` lands: open from its narrowest up (held under its widest); under it, the nearest of hidden
 * (nothing), folded (its strip) and open at its narrowest.
 *
 * @example
 * snapWidth(70, 192, 480); // { state: "folded", width: 192 }
 */
export function snapWidth(width: number, minimumWidth: number, maximumWidth: number): Snap {
  if (width >= minimumWidth) return { state: "open", width: Math.min(width, maximumWidth) };
  const nearest = (
    [
      ["hidden", 0],
      ["folded", FOLDED_WIDTH],
      ["open", minimumWidth],
    ] as const
  ).reduce((best, each) => (Math.abs(each[1] - width) < Math.abs(best[1] - width) ? each : best));
  return { state: nearest[0], width: minimumWidth };
}

/**
 * A column beside the page's content, holding anything: a navigation, a page's headings, filters, a calendar's month
 * list… Its title, folding, hiding, resizing and snapping are its own, whatever it holds (`LocalNavigation` and
 * `PageOutline` are two uses of it). It is parted from the content by a line on its content's side only (the page's
 * outer lines are the body's), sticky under the site's header (following it as it hides and shows,
 * `--application-header-offset`) and scrolling on its own. Its top row holds what `leading` gives (a submenu's back
 * button), its title (cut with an ellipsis, whole in a tip), and its Fold (a chevron toward its outer edge) and Hide
 * (a cross) buttons. Folded, it is a thin strip: its Open button (a chevron back in) and its `folded` content (icons);
 * hidden, a small button with three bars (the phone menu's icon) below the header, at the page's top start (or end, on
 * its side), popping in and out, brings it back.
 *
 * Its border (a separator) drags it: wider or narrower while open, between `minimumWidth` and `maximumWidth`; under
 * its narrowest, it snaps as it moves to the nearest of open (at its narrowest), folded and hidden, and stays there
 * once let go. Folded, its border drags it open or hidden; hidden, a 16 pixel strip at the page's edge on its side
 * drags it back, folded at first, then open as the drag goes on. The keyboard moves the border too (arrows by 16, Home
 * and End to its narrowest and widest, Enter back; narrowed under its narrowest it folds, and folded, widened it
 * opens), and a double-click on it gives it back its width. This device remembers its width and, apart for a tablet
 * and a computer, its state (`storageKey`); `defaultStates` says each range's state at first (an On This Page hidden
 * on a tablet), right from the first paint.
 *
 * On a phone (under 768 pixels) it leaves the page: it opens over the whole screen under the header (`ScreenPanel`, the
 * one way everything opens over the screen on a phone, on the header's own surface spread behind it), never as a card
 * from its side: a row with `leading`, its title and a cross that closes it, then its content. A 32 square button
 * (three bars) fixed below the header at the top start (or end) of the screen opens it; it moves up with the header as
 * it hides and pops in as it comes (once the page runs, already below the header) and out as it goes, as the button
 * bringing back a hidden column does at every size. A finger dragged in from the screen's edge on its side opens it
 * too; Escape, a link tapped in it and the screen widening close it.
 *
 * @example
 * // A shop's filters, beside its products: anything can go in it.
 * <SideColumn side="start" label="Filters" storageKey="product-filter" words={words} folded={<FilterIcons />}>
 *   <PriceRange … />
 *   <CheckboxGroup … />
 * </SideColumn>
 * // On This Page, hidden at first on a tablet.
 * <SideColumn side="end" label="On This Page" storageKey="page-outline" defaultStates={{ tablet: "hidden" }} words={words}>
 *   <PageOutline … />
 * </SideColumn>
 */
export function SideColumn({
  side,
  label,
  title,
  storageKey,
  defaultWidth = 256,
  minimumWidth = 192,
  maximumWidth = 480,
  defaultStates,
  leading,
  words,
  folded,
  children,
  className,
}: SideColumnProperties) {
  const range = useScreenRange();
  const tablet = defaultStates?.tablet ?? "open";
  const computer = defaultStates?.computer ?? "open";
  const width = useRememberedValue(`${storageKey}-width`, defaultWidth, isWidth);
  const tabletState = useRememberedValue(`${storageKey}-state-tablet`, tablet, isState);
  const computerState = useRememberedValue(`${storageKey}-state-computer`, computer, isState);
  const ranged = range === "tablet" ? tabletState : computerState;
  // While its border is dragged, the state it would land on shows.
  const [preview, setPreview] = useState<SideColumnState>();
  // Before the page runs (and on a phone, where it isn't in the page), the style sheet decides from the defaults.
  const state = range === undefined || range === "phone" ? undefined : (preview ?? ranged.value);
  const [drawer, setDrawer] = useState(false);
  const element = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; from: number; sign: number }>(undefined);
  const edge = useRef<{ x: number; sign: number }>(undefined);
  // The screen changing range closes the drawer (a wider one has the column in the page).
  const [drawerRange, setDrawerRange] = useState(range);
  if (range !== drawerRange) {
    setDrawerRange(range);
    setDrawer(false);
  }
  const hold = (value: number) => Math.max(minimumWidth, Math.min(maximumWidth, value));
  const draw = (value: number) => element.current!.style.setProperty("--side-column-width", `${value}px`);
  // How wide it shows now: open, its width; folded, its strip; hidden, nothing.
  const shownWidth = state === "folded" ? FOLDED_WIDTH : state === "hidden" ? 0 : width.value;
  // Dragging away from the content widens it: rightward for a column at the start of left-to-right text.
  const signOf = (target: Element) => (side === "start" ? 1 : -1) * (rightToLeft(target) ? -1 : 1);
  const press = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, from: shownWidth, sign: signOf(event.currentTarget) };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const snapped = (event: PointerEvent<HTMLElement>) =>
    snapWidth(drag.current!.from + (event.clientX - drag.current!.x) * drag.current!.sign, minimumWidth, maximumWidth);
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const landing = snapped(event);
    setPreview(landing.state);
    if (landing.state === "open") draw(landing.width);
  };
  const release = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const landing = snapped(event);
    drag.current = undefined;
    setPreview(undefined);
    if (landing.state === "open") width.set(landing.width);
    ranged.set(landing.state);
  };
  // A cancelled drag keeps the state and the width it had.
  const cancel = () => {
    if (!drag.current) return;
    drag.current = undefined;
    setPreview(undefined);
    draw(width.value);
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const sign = signOf(event.currentTarget);
    const steps: Record<string, number> = { ArrowRight: KEYBOARD_STEP * sign, ArrowLeft: -KEYBOARD_STEP * sign };
    if (state === "folded") {
      // Folded, widening opens it; nothing else moves it (its strip has no narrower state to reach by the keyboard).
      if ((steps[event.key] ?? 0) <= 0) return;
      event.preventDefault();
      ranged.set("open");
      return;
    }
    const next: Record<string, () => number> = {
      ArrowRight: () => width.value + steps.ArrowRight!,
      ArrowLeft: () => width.value + steps.ArrowLeft!,
      Home: () => minimumWidth,
      End: () => maximumWidth,
      Enter: () => defaultWidth,
    };
    const change = next[event.key];
    if (!change) return;
    event.preventDefault();
    const wanted = change();
    if (wanted < minimumWidth) ranged.set("folded");
    else width.set(hold(wanted));
  };
  const reset = () => {
    if (state !== "folded") width.forget();
  };
  // On a phone by its edge: a drag in from it, past 24 pixels, opens the drawer.
  const edgePress = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    edge.current = { x: event.clientX, sign: signOf(event.currentTarget) };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const edgeMove = (event: PointerEvent<HTMLElement>) => {
    if (!edge.current || (event.clientX - edge.current.x) * edge.current.sign < EDGE_DISTANCE) return;
    edge.current = undefined;
    setDrawer(true);
  };
  const edgeRelease = () => (edge.current = undefined);
  const openLabel = `${words.open} ${label}`;
  // The phone's button, once the page runs on a phone (the header measured, so it comes in already below it).
  const opener = usePresence(range === "phone");
  // Hidden on a tablet or a computer, its button pops in and out the same way.
  const reopen = usePresence(state === "hidden");
  const panelId = `${useId()}-panel`;
  // Folding points toward its outer edge, opening from folded back in (both following the reading direction).
  const foldIcon = side === "start" ? "chevron-start" : "chevron-end";
  const unfoldIcon = side === "start" ? "chevron-end" : "chevron-start";
  const shownTitle = title ?? label;
  const titled =
    typeof shownTitle === "string" ? (
      <TruncatedText className={styles.title}>{shownTitle}</TruncatedText>
    ) : (
      <span className={styles.title}>{shownTitle}</span>
    );
  return (
    <>
      <aside
        ref={element}
        aria-label={label}
        data-side={side}
        data-state={state}
        data-tablet-state={tablet}
        data-computer-state={computer}
        className={classNames(styles.column, className)}
        style={{ "--side-column-width": `${width.value}px` } as CSSProperties}
      >
        {reopen.present && (
          <div className={styles.hidden}>
            <Button
              square
              variant="outlined"
              size={32}
              icon="menu"
              backgroundColor="background"
              opaqueTransparency
              aria-label={openLabel}
              className={styles.reopen}
              {...(reopen.leaving && { "data-leaving": "" })}
              onAnimationEnd={reopen.onAnimationEnd}
              onClick={() => ranged.set("open")}
            />
          </div>
        )}
        {state !== "hidden" && (
          <div className={styles.sticky} data-lenis-prevent="">
            {state === "folded" ? (
              <>
                <Button
                  square
                  variant="transparent"
                  size={32}
                  icon={unfoldIcon}
                  aria-label={words.open}
                  onClick={() => ranged.set("open")}
                />
                {folded}
              </>
            ) : (
              <>
                <div className={styles.bar}>
                  {leading}
                  {titled}
                  <Button
                    square
                    variant="transparent"
                    size={32}
                    icon={foldIcon}
                    aria-label={words.fold}
                    onClick={() => ranged.set("folded")}
                  />
                  <Button
                    square
                    variant="transparent"
                    size={32}
                    icon="close"
                    aria-label={words.hide}
                    onClick={() => ranged.set("hidden")}
                  />
                </div>
                {children}
              </>
            )}
          </div>
        )}
        {/* Its border in every state (hidden, a strip at the page's edge): one element, so a drag goes on through them. */}
        <div
          role="separator"
          tabIndex={state === "hidden" ? -1 : 0}
          aria-label={words.resize}
          aria-orientation="vertical"
          aria-valuenow={shownWidth}
          aria-valuemin={0}
          aria-valuemax={maximumWidth}
          className={styles.handle}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={cancel}
          onKeyDown={keys}
          onDoubleClick={reset}
        />
      </aside>
      <div
        aria-hidden="true"
        data-side-column-edge=""
        className={classNames(styles.phone, styles.edge)}
        onPointerDown={edgePress}
        onPointerMove={edgeMove}
        onPointerUp={edgeRelease}
        onPointerCancel={edgeRelease}
      />
      {opener.present && (
        <Button
          square
          variant="outlined"
          size={32}
          icon="menu"
          backgroundColor="background"
          opaqueTransparency
          aria-label={openLabel}
          aria-haspopup="dialog"
          aria-expanded={drawer}
          {...(drawer && { "aria-controls": panelId })}
          className={classNames(styles.phone, styles.opener)}
          {...(opener.leaving && { "data-leaving": "" })}
          onAnimationEnd={opener.onAnimationEnd}
          onClick={() => setDrawer(true)}
        />
      )}
      {range === "phone" && (
        <ScreenPanel id={panelId} open={drawer} onClose={() => setDrawer(false)} label={label}>
          <div className={styles.bar}>
            {leading}
            {titled}
            <Button
              square
              variant="transparent"
              size={32}
              icon="close"
              aria-label={words.close}
              onClick={() => setDrawer(false)}
            />
          </div>
          {children}
        </ScreenPanel>
      )}
    </>
  );
}
