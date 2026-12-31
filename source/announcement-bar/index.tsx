"use client";
import { useEffect, useState, useSyncExternalStore, type AnimationEvent } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { newTab } from "@sharadox/web-library/navigation/new-tab";
import { Box } from "@sharadox/sharadox-design-web-library/box";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { useRememberedValue } from "@sharadox/sharadox-design-web-library/remembered-value";
import type { AnnouncementBarProperties } from "@sharadox/sharadox-design-web-library/announcement-bar/type";
import styles from "./index.module.scss";

/** The longest its fade out takes before it goes anyway (reduced motion runs none). */
const LEAVING_MILLISECONDS = 400;

/** Whether the page runs never changes once it does: nothing to follow. */
const nothingToFollow = () => () => {};

/** Takes a list of ids. */
const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((each) => typeof each === "string");

/**
 * A bar of notices and warnings for every visitor, to put in the header over its main row (`ApplicationHeader`'s
 * `announcement`), so it hides and shows with it: a region filled in the brand color, square, its row wrapped like
 * the header's (at most the wrapper's width, centered, 16 in at its sides, 32 high): the announcement's words (and
 * its link, another site's opening in a new tab) from the start, and an X at the end (a 32 square transparent icon
 * button in the text's color, its name in a tip). One at a time, in their order: closing one fades it out, then the
 * next fades in. This device remembers each one closed, by its id (`storageKey`), so a new one shows again; as that is
 * known only once the page runs, the server draws nothing.
 *
 * @example
 * <ApplicationHeader announcement={<AnnouncementBar announcements={[{ id: "maintenance-2027-01-04", text: "…" }]}
 *   label="Announcement" closeLabel="Close the Announcement" />} … />
 */
export function AnnouncementBar({
  announcements,
  label,
  closeLabel,
  storageKey = "announcement-closed",
  className,
}: AnnouncementBarProperties) {
  const closed = useRememberedValue<string[]>(storageKey, [], isIdList);
  // What this device closed is read once the page runs: before (on the server, at the first paint), nothing shows.
  const running = useSyncExternalStore(
    nothingToFollow,
    () => true,
    () => false,
  );
  // The one going out, kept while it fades.
  const [closing, setClosing] = useState<string>();
  const shown = running
    ? announcements.find((each) => each.id === closing || !closed.value.includes(each.id))
    : undefined;
  // Once it has gone (its fade ended, or at the latest after it: reduced motion runs none), it is remembered and the
  // next comes.
  const gone = () => {
    if (closing === undefined) return;
    closed.set([...closed.value, closing]);
    setClosing(undefined);
  };
  useEffect(() => {
    if (closing === undefined) return;
    const timer = setTimeout(gone, LEAVING_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  if (!shown) return null;
  return (
    <Box
      key={shown.id}
      as="section"
      aria-label={label}
      variant="filled"
      color="brand"
      corner="square"
      data-announcement-bar=""
      className={classNames(styles.bar, className)}
      {...(closing !== undefined && { "data-leaving": "" })}
      onAnimationEnd={(event: AnimationEvent<HTMLElement>) => {
        if (event.target === event.currentTarget) gone();
      }}
    >
      <div className={styles.row} data-announcement-bar-row="">
        <p className={styles.text}>
          {shown.text}
          {shown.link && (
            <>
              {" "}
              <Button variant="inline" color="inherit" href={shown.link.href} {...newTab(shown.link.href)}>
                {shown.link.label}
              </Button>
            </>
          )}
        </p>
        <Button
          square
          variant="transparent"
          color="inherit"
          size={32}
          icon="close"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={() => setClosing(shown.id)}
        />
      </div>
    </Box>
  );
}
