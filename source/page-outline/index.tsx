"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { SideColumn } from "@sharadox/sharadox-design-web-library/side-column";
import type { PageOutlineItem, PageOutlineProperties } from "@sharadox/sharadox-design-web-library/page-outline/type";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import styles from "./index.module.scss";

/** What a person scrolls with themselves: after any, reading marks headings again. */
const BY_HAND = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
/** How far under the header's line a heading still counts as reached. */
const READING_LINE = 24;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * An id for a heading from its words: lowercase, accents dropped, words joined by hyphens, unique among `taken` (a
 * number after it otherwise); `section` for words with no letter or digit.
 *
 * @example
 * headingId("Água Ação", new Set()); // "agua-acao"
 */
export function headingId(words: string, taken: ReadonlySet<string>): string {
  const base =
    words
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
      .replace(/^-|-$/g, "") || "section";
  let id = base;
  for (let count = 2; taken.has(id); count++) id = `${base}-${count}`;
  return id;
}

/** The page's headings by `selector`, each given an id when it has none. */
function readHeadings(selector: string): PageOutlineItem[] {
  const headings = [...document.querySelectorAll<HTMLElement>(selector)];
  const taken = new Set([...document.querySelectorAll("[id]")].map((each) => each.id));
  return headings.map((heading) => {
    const label = heading.textContent!.trim();
    if (!heading.id) {
      heading.id = headingId(label, taken);
      taken.add(heading.id);
    }
    return { id: heading.id, label, level: Number(heading.tagName.slice(1)) || 2 };
  });
}

/** Runs `then` once nothing holds the page still (a drawer leaving), at once when nothing does. */
function whenScrollFree(then: () => void) {
  const root = document.documentElement;
  if (!root.hasAttribute("data-scroll-locked")) return then();
  const watch = new MutationObserver(() => {
    if (root.hasAttribute("data-scroll-locked")) return;
    watch.disconnect();
    then();
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-scroll-locked"] });
}

/**
 * On This Page: a column at the end of the page (`SideColumn`: resizable, foldable to a thin strip and hidden,
 * remembered on the device; hidden at first on a tablet; on a phone, a drawer opened by a button below the header at
 * the top end, or by dragging in from the screen's end edge) listing the page's headings and subheadings (`items`, or read from the page by `selector`, each heading
 * given an id from its words when it has none), a subheading 16 further in. Choosing one glides there (at once for
 * reduced motion; in a drawer, once it has let the page go), puts it in the address, moves the keyboard's focus to it
 * and marks it until the visitor scrolls themselves; while reading, it marks the last heading that reached the line
 * under the header (`--application-header-offset`), and the last one at the very bottom of the page, active and
 * `aria-current="location"`. Without any heading it draws nothing. Give the headings a `scroll-margin-block-start`
 * clearing the header (`ApplicationBody` does).
 *
 * @example
 * <PageOutline label="On This Page" words={words} />
 */
export function PageOutline({
  label,
  items: given,
  selector = "main :is(h2, h3)",
  words,
  storageKey = "page-outline",
  defaultStates,
  ...column
}: PageOutlineProperties) {
  const [read, setRead] = useState<PageOutlineItem[]>();
  const items = given ?? read;
  const [current, setCurrent] = useState<string>();
  const held = useRef(false);
  // The page's headings, read once it runs (and again for another selector).
  useEffect(() => {
    const load = () => setRead(readHeadings(selector));
    if (!given) load();
  }, [given, selector]);
  const ids = (items ?? []).map((each) => each.id).join(" ");
  useEffect(() => {
    const order = ids.split(" ").filter(Boolean);
    const mark = () => {
      if (held.current) return;
      const root = document.documentElement;
      const line =
        (parseFloat(getComputedStyle(root).getPropertyValue("--application-header-offset")) || 0) + READING_LINE;
      const bottom = innerHeight + scrollY >= root.scrollHeight - 1;
      const reached = order.filter(
        (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line,
      );
      setCurrent(bottom ? order.at(-1) : (reached.at(-1) ?? order[0]));
    };
    const scrolled = () => requestAnimationFrame(mark);
    const release = () => (held.current = false);
    mark();
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("resize", scrolled, { passive: true });
    for (const type of BY_HAND) addEventListener(type, release, { passive: true, capture: true });
    return () => {
      removeEventListener("scroll", scrolled);
      removeEventListener("resize", scrolled);
      for (const type of BY_HAND) removeEventListener(type, release, { capture: true });
    };
  }, [ids]);
  if (items?.length === 0) return null;
  const glide = (event: MouseEvent<HTMLElement>, id: string) => {
    event.preventDefault();
    held.current = true;
    setCurrent(id);
    const heading = document.getElementById(id);
    if (!heading) return;
    whenScrollFree(() => {
      heading.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      history.replaceState(history.state, "", `#${id}`);
      // The keyboard goes on from the heading, as after a skip link.
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    });
  };
  return (
    <SideColumn
      side="end"
      label={label}
      storageKey={storageKey}
      icon="align-end"
      defaultStates={{ tablet: "hidden", ...defaultStates }}
      words={words}
      {...column}
    >
      <nav aria-label={label}>
        <ul className={styles.list}>
          {(items ?? []).map((item) => (
            <li key={item.id} data-level={item.level} className={styles.item}>
              <Button
                variant="transparent"
                size={32}
                justify="start"
                textAlign="start"
                href={`#${item.id}`}
                chosen={item.id === current}
                {...(item.id === current && { "aria-current": "location" as const })}
                onClick={(event: MouseEvent<HTMLElement>) => glide(event, item.id)}
              >
                <TruncatedText>{item.label}</TruncatedText>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    </SideColumn>
  );
}
