import { classNames } from "@sharadox/web-library/class-name";
import type { ApplicationBodyProperties } from "@sharadox/sharadox-design-web-library/application-body/type";
import styles from "./index.module.scss";

/**
 * A row of the page between the header and the footer: its `start` (an area's `LocalNavigation`), the content, and
 * its `end` (`PageOutline`), each column parted from the content by its own straight line. The content takes the
 * whole width left (no reading width: text too), in `<main id="content">` with 16 of padding, its items 8 apart; its
 * headings and anything with an id stop clear of the header when scrolled to. An area's layout (persisting while its
 * pages change) uses it `as="div"` with its navigation, and each page brings its own inside, with its outline.
 *
 * @example
 * // src/app/[locale]/portfolio/layout.tsx
 * <ApplicationBody as="div" start={<LocalNavigation … />}>{children}</ApplicationBody>
 * // a page
 * <ApplicationBody end={<PageOutline label="On This Page" words={words} />}>…</ApplicationBody>
 */
export function ApplicationBody({ start, end, as: Content = "main", children, className }: ApplicationBodyProperties) {
  return (
    <div className={classNames(styles.body, className)}>
      {start}
      <Content {...(Content === "main" && { id: "content" })} data-content={Content} className={styles.content}>
        {children}
      </Content>
      {end}
    </div>
  );
}
