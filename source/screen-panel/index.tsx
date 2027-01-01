"use client";
import { useEffect, useRef, type MouseEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { focusableElements } from "@sharadox/sharadox-design-web-library/focusable";
import { usePresence } from "@sharadox/sharadox-design-web-library/presence";
import { useScrollLock } from "@sharadox/sharadox-design-web-library/scroll-lock";
import type { ScreenPanelProperties } from "@sharadox/sharadox-design-web-library/screen-panel/type";
import styles from "./index.module.scss";

/**
 * What opens over the whole screen under the header on a phone (the header's menu, a side column): one way for all of
 * them. It has no surface of its own: while it is open the root says so (`data-screen-panel`) and the header's own
 * surface (`ApplicationHeader`) spreads from under its row over the whole screen, so the two are one, with no seam;
 * its content sits on it, 16 in, scrolling when long. It fades in where it stands and out the same way (out of reach
 * meanwhile) as the surface shrinks back; the page holds still behind it, its scrollbar's room kept (`useScrollLock`).
 * Opening moves the keyboard's focus in; Escape, or a link tapped in it, asks it to close (`onClose`); its buttons
 * leave it open. Named (`label`), it is a dialog so named; without one, a plain region of the page.
 *
 * @example
 * <ScreenPanel open={open} onClose={() => setOpen(false)} label="On This Page">…</ScreenPanel>
 */
export function ScreenPanel({ open, onClose, label, id, children, className }: ScreenPanelProperties) {
  const { present, leaving, onAnimationEnd } = usePresence(open);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.setAttribute("data-screen-panel", "");
    focusableElements(panel.current!)[0]?.focus();
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
    };
    document.addEventListener("keydown", keyDown);
    return () => {
      root.removeAttribute("data-screen-panel");
      document.removeEventListener("keydown", keyDown);
    };
  }, [open]);
  if (!present) return null;
  return (
    <div
      ref={panel}
      id={id}
      data-screen-panel=""
      data-lenis-prevent=""
      {...(label !== undefined && { role: "dialog", "aria-label": label })}
      {...(leaving && { "data-leaving": "", inert: true })}
      className={classNames(styles.panel, className)}
      onAnimationEnd={onAnimationEnd}
      onClickCapture={(event: MouseEvent<HTMLElement>) => {
        if ((event.target as Element).closest("a[href]")) onClose();
      }}
    >
      {children}
    </div>
  );
}
