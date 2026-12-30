"use client";
import { useState } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Box, defined } from "@sharadox/sharadox-design-web-library/box";
import { usePresence } from "@sharadox/sharadox-design-web-library/presence";
import { responsiveAttributes } from "@sharadox/sharadox-design-web-library/responsive";
import type { IndicatorProperties } from "@sharadox/sharadox-design-web-library/indicator/type";
import styles from "./index.module.scss";

/** The most a count shows by default before it says "99+". */
const MAXIMUM = 99;

/**
 * A count as an indicator shows it: as it is up to `maximum` (99 by default), then the maximum and a plus.
 *
 * @example
 * indicatorText(120); // "99+"
 * indicatorText(12, 9); // "9+"
 */
export function indicatorText(count: number, maximum = MAXIMUM): string {
  return count > maximum ? `${maximum}+` : String(count);
}

/**
 * An indicator: a little mark over a corner or an edge of any piece (a box, a button, an avatar…), centered on any
 * place along each axis (`horizontal`, `vertical`: every position of the interface, logical ones following the reading
 * direction, per breakpoint too), the end of the end by default. With nothing inside it is a dot half its size's
 * height; it can hold a count (99+ past its `maximum`; a count of 0 hides it unless `showZero`) or any short content. Its drawn content is never heard: its
 * `label`, visually hidden, is heard with a host named by its content; a host named by `aria-label` says it there.
 * It pops in, and pops out the same way backwards when it goes (its count reaching 0, or its host's `indicator` turning
 * `false`), its last look still drawn while it leaves; neither under reduced motion. It builds on Box: every base property works and wins over its defaults
 * (a 16, filled, active `span` in its host's color: `inherit`, what its host hands down, its color or the text on
 * its fill, so it always shows). Its host must be positioned (every box is): the easiest way is a box's
 * `indicator` property, which every piece built on Box takes.
 *
 * @example
 * <Button square icon="mail" aria-label="Inbox, 3 unread" indicator={{ count: 3 }} />
 * <Avatar name="Ana" indicator={{ color: "success", label: "Online", vertical: "start" }} />
 * <Button icon="mail" indicator={{ count: 0, showZero: true }}>Inbox</Button>
 */
export function Indicator(properties: IndicatorProperties) {
  // A count of none: nothing to tell, unless asked to show it. Leaving, it keeps its last look.
  const shown = !(properties.count === 0 && !properties.showZero);
  const [kept, setKept] = useState(properties);
  if (shown && kept !== properties) setKept(properties);
  const { present, leaving, onAnimationEnd } = usePresence(shown);
  if (!present) return null;
  const { count, maximum, label, horizontal, vertical, children, className, ...base } = shown ? properties : kept;
  // Whether a count of none shows was decided above; it is no attribute of its box.
  delete (base as { showZero?: boolean }).showZero;
  const content = count === undefined ? children : indicatorText(count, maximum);
  const empty = content === undefined || content === null || content === false || content === "";
  const dot = empty && base.icon === undefined && base.prefix === undefined && base.suffix === undefined;
  return (
    <Box
      as="span"
      variant="filled"
      color="inherit"
      state="active"
      size={16}
      {...defined(base)}
      {...responsiveAttributes("data-indicator-horizontal", horizontal, "end")}
      {...responsiveAttributes("data-indicator-vertical", vertical, "end")}
      data-indicator=""
      {...(dot && { "data-dot": "" })}
      {...(leaving && { "data-leaving": "" })}
      onAnimationEnd={onAnimationEnd}
      {...(label === undefined && { "aria-hidden": "true" })}
      className={classNames(
        styles.indicator,
        dot ? styles.dot : base.padding === undefined && styles.padded,
        className,
      )}
    >
      {!empty && (
        <span aria-hidden="true" data-indicator-content="">
          {content}
        </span>
      )}
      {label !== undefined && (
        <span className={styles.label} data-indicator-label="">
          {label}
        </span>
      )}
    </Box>
  );
}
