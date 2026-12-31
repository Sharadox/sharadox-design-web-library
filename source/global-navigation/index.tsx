"use client";
import { usePathname } from "next/navigation";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { Popover } from "@sharadox/sharadox-design-web-library/popover";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import { useSubmenuNavigation } from "@sharadox/sharadox-design-web-library/submenu-navigation";
import type {
  GlobalNavigationItem,
  GlobalNavigationLink,
  GlobalNavigationProperties,
} from "@sharadox/sharadox-design-web-library/global-navigation/type";
import styles from "./index.module.scss";

/** A path without its trailing slash. */
const plain = (path: string) => path.replace(/(.)\/+$/, "$1");

/**
 * Whether a page of the navigation is the one shown, or (unless `exact`) holds it: `/en/portfolio` is current on
 * `/en/portfolio/luis-pires-decor`.
 *
 * @example
 * isCurrentPath({ label: "Portfolio", href: "/en/portfolio" }, "/en/portfolio/a"); // true
 */
export function isCurrentPath(link: GlobalNavigationLink, path: string): boolean {
  const own = plain(link.href);
  const shown = plain(path);
  return shown === own || (!link.exact && shown.startsWith(`${own}/`));
}

/** The look of every page of it: a 32 transparent button. */
const LOOK = { variant: "transparent", size: 32 } as const;

/**
 * The site's global navigation, in its header's middle: a row of 32 transparent buttons, the page shown's (or its
 * parent's, unless `exact`) chosen and `aria-current`, and dropdowns (`items`) whose button (its words, then a chevron, 8 apart) opens a panel of their
 * pages (`Popover`), marked while one of them is shown; a page chosen there closes it. `vertical`, for a phone's menu,
 * its rows are those of a local navigation (`useSubmenuNavigation`): the same 32 transparent buttons filling the
 * menu's width, the page shown's (or its parent's) chosen, and each dropdown a row ending with a ">" that swaps in its
 * pages under a row of its own: an arrow icon button back (`backLabel`, "Back to {name}"), then the dropdown's name;
 * never indented; the dropdown holding the page shown is open at first.
 *
 * @example
 * <GlobalNavigation label="Main" items={[{ label: "Home", href: "/en", exact: true }, { label: "Legal", items: [...] }]} />
 * <GlobalNavigation label="Main" items={items} orientation="vertical" backLabel="Voltar a {name}" />
 */
export function GlobalNavigation({
  label,
  items,
  orientation = "horizontal",
  path: given,
  backLabel = "Back to {name}",
  className,
}: GlobalNavigationProperties) {
  const browserPath = usePathname();
  const path = given ?? browserPath;
  const rows = useSubmenuNavigation<GlobalNavigationItem>({
    label,
    items,
    back: backLabel,
    path: plain(path),
    isCurrent: (item, shown) => item.href !== undefined && isCurrentPath(item as GlobalNavigationLink, shown),
  });
  if (orientation === "vertical")
    return (
      <nav
        aria-label={label}
        data-orientation={orientation}
        data-submenu-navigation=""
        className={classNames(styles.navigation, className)}
      >
        {rows.back && (
          <div className={styles.heading}>
            {rows.back}
            <TruncatedText className={styles.title}>{rows.title}</TruncatedText>
          </div>
        )}
        {rows.draw(false)}
      </nav>
    );
  const page = (link: GlobalNavigationLink, onClick?: () => void) => {
    const current = isCurrentPath(link, path);
    // In a dropdown's panel its words line up at their start; in the row, centered.
    const along = onClick ? "start" : "center";
    return (
      <Button
        {...LOOK}
        justify={along}
        textAlign={along}
        href={link.href}
        chosen={current}
        {...(current && { "aria-current": "page" as const })}
        {...(onClick && { onClick })}
      >
        {link.label}
      </Button>
    );
  };
  const holds = (item: GlobalNavigationItem) => item.items!.some((link) => isCurrentPath(link, path));
  return (
    <nav aria-label={label} data-orientation={orientation} className={classNames(styles.navigation, className)}>
      <ul className={styles.list}>
        {items.map((item, index) => (
          <li key={`${index} ${item.label}`} className={styles.item}>
            {!item.items ? (
              page(item as GlobalNavigationLink)
            ) : (
              <Popover
                padding={8}
                gap={8}
                trigger={
                  <Button {...LOOK} chosen={holds(item)}>
                    {item.label}
                    <Icon name="chevron-down" />
                  </Button>
                }
              >
                {({ close }) => (
                  <ul className={classNames(styles.list, styles.panel)}>
                    {item.items!.map((link) => (
                      <li key={link.href} className={styles.item}>
                        {page({ ...link }, close)}
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
