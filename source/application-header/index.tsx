"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useMenu } from "@sharadox/menu-web-library/use-menu";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import type { ApplicationHeaderProperties } from "@sharadox/sharadox-design-web-library/application-header/type";
import styles from "./index.module.scss";

/** How far the page scrolls before the header hides or shows: smaller moves are a hand's tremble. */
const SCROLL_THRESHOLD = 8;

/**
 * The application's header, sticky at the top of the screen and as wide as it, its line under it: the owner's logotype
 * at its start, the global navigation after it, and its icon buttons at its end, 16 apart. It hides as the page scrolls
 * down past it and shows again as soon as it scrolls up (never while something in it is open: a dropdown, the menu;
 * never at all with `hideOnScroll={false}`, a visitor's setting). Its dropdowns open 16 under their buttons
 * (`--floating-gap`), their box on its line. It tells
 * what sits under it on the root: `--application-header-offset` (its height while shown, 0 while hidden, which sticky
 * columns follow) and `--application-header-block-size` (its height). On a phone (under 768 pixels) the navigation
 * leaves it: its end's buttons stay, followed by a menu button opening `menu` under it, which closes on Escape, on any
 * link or button tapped in it, and when the screen widens.
 *
 * @example
 * <ApplicationHeader start={<Logo />} navigation={<GlobalNavigation … />} end={<SettingsMenu … />}
 *   menu={<GlobalNavigation orientation="vertical" … />} menuLabel="Open the Menu" closeLabel="Close the Menu" />
 */
export function ApplicationHeader({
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
  // Down past it hides it, up shows it; something open in it keeps it.
  useEffect(() => {
    if (!hideOnScroll) return;
    let last = scrollY;
    const scrolled = () => {
      const now = scrollY;
      const header = element.current!;
      const open = header.querySelector('[aria-expanded="true"]') !== null;
      if (open || now <= header.offsetHeight) setHidden(false);
      else if (now > last + SCROLL_THRESHOLD) setHidden(true);
      else if (now < last - SCROLL_THRESHOLD) setHidden(false);
      else return;
      last = now;
    };
    addEventListener("scroll", scrolled, { passive: true });
    return () => removeEventListener("scroll", scrolled);
  }, [hideOnScroll]);
  return (
    <header
      ref={element}
      {...(hidden && { "data-hidden": "" })}
      className={classNames(styles.header, className)}
      {...phone.closer}
    >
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
              icon={phone.open ? "close" : "menu"}
              aria-label={phone.open ? closeLabel : menuLabel}
              className={styles.toggle}
              {...phone.toggle}
            />
          )}
        </div>
      </div>
      {phone.open && (
        <div id={id} className={styles.menu} data-lenis-prevent="">
          {menu}
        </div>
      )}
    </header>
  );
}
