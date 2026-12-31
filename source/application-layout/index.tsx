import { classNames } from "@sharadox/web-library/class-name";
import type { ApplicationLayoutProperties } from "@sharadox/sharadox-design-web-library/application-layout/type";
import styles from "./index.module.scss";

/**
 * One layout for a whole site or application, the same on every page: the header (`ApplicationHeader`) at the top,
 * the page in between (`ApplicationBody`: the local navigation, the content and On This Page), filling at least the
 * screen, and the footer at its end, as wide as the screen, its straight line above it and 16 of padding. The whole
 * page scrolls. Drawn on the server: what moves lives in its pieces.
 *
 * @example
 * <ApplicationLayout header={<ApplicationHeader … />} footer={<SiteFooter … />}>
 *   <ApplicationBody>…</ApplicationBody>
 * </ApplicationLayout>
 */
export function ApplicationLayout({ before, header, footer, children, after, className }: ApplicationLayoutProperties) {
  return (
    <div className={classNames(styles.layout, className)}>
      {before}
      {header}
      <div className={styles.page}>{children}</div>
      <footer className={styles.footer}>
        <div className={styles.row}>{footer}</div>
      </footer>
      {after}
    </div>
  );
}
