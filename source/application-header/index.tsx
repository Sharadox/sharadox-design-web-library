"use client";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { useMenu } from "@sharadox/menu-web-library/use-menu";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { usePresence } from "@sharadox/sharadox-design-web-library/presence";
import { useScrollLock } from "@sharadox/sharadox-design-web-library/scroll-lock";
import type { ApplicationHeaderProperties } from "@sharadox/sharadox-design-web-library/application-header/type";
import styles from "./index.module.scss";

/**
 * How far the page travels one way before the header hides or shows: from the furthest place it reached the other
 * way, so a hand's tremble, or a scrollbar slipping back a little as it is dragged, never makes it flicker.
 */
const SCROLL_THRESHOLD = 16;

/** The longest the menu button's icon takes to go out or come in before it moves on anyway (reduced motion runs none). */
const SWAP_MILLISECONDS = 400;

/**
 * The menu button's icon: three bars while the menu is closed, a cross while open. It goes out (shrinking and
 * fading), then the other comes in, the same way back; `swap` says which half is running.
 */
function useIconSwap(open: boolean) {
  const wanted = open ? "close" : "menu";
  const [shown, setShown] = useState<"menu" | "close">(wanted);
  const [swap, setSwap] = useState<"out" | "in" | undefined>();
  if (shown !== wanted && swap !== "out") setSwap("out");
  const next = () => {
    if (swap === "out") {
      setShown(wanted);
      setSwap("in");
    } else setSwap(undefined);
  };
  useEffect(() => {
    if (!swap) return;
    const timer = setTimeout(next, SWAP_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  return { shown, swap, next };
}

/**
 * The application's header, sticky at the top of the screen and as wide as it, its line under it, on the floating
 * surface (the page's color, mostly opaque, what is behind blurred): over its main row, an `announcement` when there
 * is one (`AnnouncementBar`), hiding and showing with it; then the owner's logotype at its start, the global
 * navigation after it, and its icon buttons at its end, 16 apart. It hides as the page scrolls down past it and shows
 * again as it scrolls up, each only after 16 pixels of travel that way from the furthest place the page reached the
 * other way, so a shaking scrollbar drag never makes it flicker (never while something in it is open: a dropdown, the
 * menu; never at all with `hideOnScroll={false}`, a visitor's setting). Its dropdowns open 16 under their buttons
 * (`--floating-gap`), their box on its line. It tells what sits under it on the root: `--application-header-offset`
 * (its height while shown, 0 while hidden, which everything sticky follows) and `--application-header-block-size` (its
 * height). On a phone (under 768 pixels) the navigation leaves it: its end's buttons stay, followed by a menu button
 * (three bars, swapping to a cross as the menu opens: the one going out, then the other coming in) opening `menu`,
 * which fills the screen under the header on the same floating surface, scrolling when long, the page held still
 * behind it with its scrollbar's room kept (`useScrollLock`). It closes on Escape, on a link tapped in it, on a link or
 * button of the header's own row, and when the screen widens; a button in it (a submenu's, a back button) leaves it
 * open.
 *
 * @example
 * <ApplicationHeader start={<Logo />} navigation={<GlobalNavigation … />} end={<SettingsMenu … />}
 *   menu={<GlobalNavigation orientation="vertical" … />} menuLabel="Open the Menu" closeLabel="Close the Menu" />
 */
export function ApplicationHeader({
  announcement,
  start,
  navigation,
  end,
  menu,
  menuLabel,
  closeLabel,
  hideOnScroll = true,
  className,
}: ApplicationHeaderProperties) {
  const id = useId();
  const phone = useMenu({ wide: "(min-width: 768px)", id });
  const [hidden, setHidden] = useState(false);
  // Told not to hide on scroll, a hidden header shows at once.
  if (hidden && !hideOnScroll) setHidden(false);
  const element = useRef<HTMLElement>(null);
  // The page holds still behind the open menu, its scrollbar's room kept.
  useScrollLock(phone.open);
  // It fades in and out where it stands: kept, out of reach, while it fades out.
  const shown = usePresence(phone.open);
  const icon = useIconSwap(phone.open);
  // Its height on the root, measured again as it changes; 0 as the offset while hidden.
  useEffect(() => {
    const header = element.current!;
    const rootStyle = document.documentElement.style;
    const measure = () => {
      const height = `${header.offsetHeight}px`;
      rootStyle.setProperty("--application-header-block-size", height);
      rootStyle.setProperty("--application-header-offset", header.hasAttribute("data-hidden") ? "0px" : height);
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(header);
    return () => resized.disconnect();
  }, [hidden]);
  // Down past it hides it, up shows it, each after its travel from the furthest place reached the other way; something
  // open in it keeps it.
  useEffect(() => {
    if (!hideOnScroll) return;
    let shownNow = true;
    let furthest = scrollY;
    const show = (now: number, shown: boolean) => {
      shownNow = shown;
      furthest = now;
      setHidden(!shown);
    };
    const scrolled = () => {
      const now = scrollY;
      const header = element.current!;
      const open = header.querySelector('[aria-expanded="true"]') !== null;
      if (open || now <= header.offsetHeight) show(now, true);
      // Shown, the furthest is the highest place reached; hidden, the lowest.
      else if (shownNow ? now < furthest : now > furthest) furthest = now;
      else if (Math.abs(now - furthest) >= SCROLL_THRESHOLD) show(now, !shownNow);
    };
    addEventListener("scroll", scrolled, { passive: true });
    return () => removeEventListener("scroll", scrolled);
  }, [hideOnScroll]);
  return (
    <header
      ref={element}
      {...(hidden && { "data-hidden": "" })}
      className={classNames(styles.header, className)}
      onClickCapture={(event: MouseEvent<HTMLElement>) => {
        const target = event.target as Element;
        // In the menu only a link closes it (its buttons open and leave submenus); in the row, any link or button.
        const closing = target.closest(`#${CSS.escape(id)}`) ? target.closest("a[href]") : target.closest("a, button");
        if (closing && !target.closest("[data-menu-toggle]")) phone.close();
      }}
    >
      {announcement}
      <div className={styles.row}>
        <div className={styles.start}>{start}</div>
        <div className={styles.navigation}>{navigation}</div>
        <div className={styles.end}>
          {end}
          {menu !== undefined && (
            <Button
              square
              variant="outlined"
              size={32}
              icon={icon.shown}
              aria-label={phone.open ? closeLabel : menuLabel}
              className={styles.toggle}
              data-icon-shown={icon.shown}
              {...(icon.swap && { "data-icon-swap": icon.swap })}
              onAnimationEnd={(event: { target: EventTarget }) => {
                if ((event.target as Element).tagName.toLowerCase() === "svg") icon.next();
              }}
              {...phone.toggle}
            />
          )}
        </div>
      </div>
      {shown.present && (
        <div
          id={id}
          className={styles.menu}
          data-lenis-prevent=""
          {...(shown.leaving && { "data-leaving": "", inert: true })}
          onAnimationEnd={shown.onAnimationEnd}
        >
          {menu}
        </div>
      )}
    </header>
  );
}
