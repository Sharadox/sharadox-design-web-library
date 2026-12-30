"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { Drawer } from "@sharadox/sharadox-design-web-library/drawer";
import { FloatingButton } from "@sharadox/sharadox-design-web-library/floating-button";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";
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
/** How far under its narrowest a drag folds it. */
const FOLD_DISTANCE = 64;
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

/**
 * A column beside the page's content (a local navigation at its start, On This Page at its end), parted from it by a
 * line, sticky under the site's header (following it as it hides and shows, `--application-header-offset`) and
 * scrolling on its own. Its top row holds its title and its Fold and Hide buttons. Folded, it is a thin strip: its
 * Open button and its `folded` content (icons); hidden, only a small button over the content's corner brings it back.
 * Dragging its border (a separator, which the keyboard moves too: arrows by 16, Home and End to its narrowest and
 * widest, Enter back) makes it wider or narrower, between `minimumWidth` and `maximumWidth`; dragged well under its
 * narrowest it folds, and a double-click on its border gives it back its width. This device remembers its width and,
 * apart for a tablet and a computer, its state (`storageKey`); `defaultStates` says each range's state at first (an On
 * This Page hidden on a tablet), right from the first paint.
 *
 * On a phone (under 768 pixels) it leaves the page: a drawer from its side holds its content, opened by a floating
 * button the visitor can drag elsewhere (`phone="floating-button"`, `FloatingButton`), or by dragging a finger in from
 * the screen's edge on its side (`phone="edge"`; for the keyboard, a button that shows only while it has the focus); a
 * link tapped in it closes it, and so does the screen widening.
 *
 * @example
 * <SideColumn side="end" label="On This Page" storageKey="page-outline" phone="edge" defaultStates={{ tablet: "hidden" }} words={words}>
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
  phone = "floating-button",
  icon = "menu",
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
  // Before the page runs (and on a phone, where it isn't in the page), the style sheet decides from the defaults.
  const state = range === undefined || range === "phone" ? undefined : ranged.value;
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
  // Dragging away from the content widens it: rightward for a column at the start of left-to-right text.
  const signOf = (target: Element) => (side === "start" ? 1 : -1) * (rightToLeft(target) ? -1 : 1);
  const press = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, from: width.value, sign: signOf(event.currentTarget) };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const raw = (event: PointerEvent<HTMLElement>) =>
    drag.current!.from + (event.clientX - drag.current!.x) * drag.current!.sign;
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    draw(hold(raw(event)));
  };
  const release = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const wanted = raw(event);
    drag.current = undefined;
    width.set(hold(wanted));
    if (wanted < minimumWidth - FOLD_DISTANCE) ranged.set("folded");
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const sign = signOf(event.currentTarget);
    const next: Record<string, () => number> = {
      ArrowRight: () => width.value + KEYBOARD_STEP * sign,
      ArrowLeft: () => width.value - KEYBOARD_STEP * sign,
      Home: () => minimumWidth,
      End: () => maximumWidth,
      Enter: () => defaultWidth,
    };
    const change = next[event.key];
    if (!change) return;
    event.preventDefault();
    width.set(hold(change()));
  };
  const reset = () => width.forget();
  // On a phone by its edge: a drag in from it, past 24 pixels, opens the drawer.
  const edgePress = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    edge.current = { x: event.clientX, sign: rightToLeft(event.currentTarget) ? 1 : -1 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const edgeMove = (event: PointerEvent<HTMLElement>) => {
    if (!edge.current || (event.clientX - edge.current.x) * edge.current.sign < EDGE_DISTANCE) return;
    edge.current = undefined;
    setDrawer(true);
  };
  const edgeRelease = () => (edge.current = undefined);
  const openLabel = `${words.open} ${label}`;
  const foldIcon = side === "start" ? "chevron-double-start" : "chevron-double-end";
  const unfoldIcon = side === "start" ? "chevron-double-end" : "chevron-double-start";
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
        {state === "hidden" ? (
          <div className={styles.hidden}>
            <Button
              square
              variant="outlined"
              size={32}
              icon={icon}
              backgroundColor="background"
              opaqueTransparency
              aria-label={openLabel}
              className={styles.reopen}
              onClick={() => ranged.set("open")}
            />
          </div>
        ) : (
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
                  <span className={styles.title}>{title ?? label}</span>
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
                    icon="eye-off"
                    aria-label={words.hide}
                    onClick={() => ranged.set("hidden")}
                  />
                </div>
                {children}
              </>
            )}
          </div>
        )}
        {state !== "hidden" && state !== "folded" && (
          <div
            role="separator"
            tabIndex={0}
            aria-label={words.resize}
            aria-orientation="vertical"
            aria-valuenow={width.value}
            aria-valuemin={minimumWidth}
            aria-valuemax={maximumWidth}
            className={styles.handle}
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={release}
            onKeyDown={keys}
            onDoubleClick={reset}
          />
        )}
      </aside>
      {phone === "floating-button" ? (
        <FloatingButton
          label={openLabel}
          icon={icon}
          storageKey={`${storageKey}-place`}
          expanded={drawer}
          className={styles.phone}
          onClick={() => setDrawer(true)}
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            data-side-column-edge=""
            className={classNames(styles.phone, styles.edge)}
            onPointerDown={edgePress}
            onPointerMove={edgeMove}
            onPointerUp={edgeRelease}
            onPointerCancel={edgeRelease}
          />
          <Button
            variant="outlined"
            size={32}
            icon={icon}
            backgroundColor="background"
            opaqueTransparency
            aria-haspopup="dialog"
            aria-expanded={drawer}
            className={classNames(styles.phone, styles.edgeButton)}
            onClick={() => setDrawer(true)}
          >
            {openLabel}
          </Button>
        </>
      )}
      {range === "phone" && (
        <Drawer open={drawer} onClose={() => setDrawer(false)} title={label} closeLabel={words.close} edge={side}>
          {/* A link tapped in it closes it: the page it leads to shows. */}
          <div
            className={styles.drawer}
            onClickCapture={(event: MouseEvent<HTMLElement>) => {
              if ((event.target as Element).closest("a[href]")) setDrawer(false);
            }}
          >
            {children}
          </div>
        </Drawer>
      )}
    </>
  );
}
