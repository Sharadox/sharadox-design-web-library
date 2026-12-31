"use client";
import { usePathname } from "next/navigation";
import { SideColumn } from "@sharadox/sharadox-design-web-library/side-column";
import { useSubmenuNavigation } from "@sharadox/sharadox-design-web-library/submenu-navigation";
import type { LocalNavigationProperties } from "@sharadox/sharadox-design-web-library/local-navigation/type";
import styles from "./index.module.scss";

/**
 * An area's navigation, in a column at the start of the page (`SideColumn`: resizable, foldable to its icons and
 * hidden, remembered on the device; on a phone, a drawer opened by a button below the header or a drag in from the
 * screen's edge). Its rows are those of every navigation with submenus (`useSubmenuNavigation`, as in a phone's
 * menu): 32 transparent buttons, a page (marked, active and `aria-current`, while it is the one shown; another site
 * opens in a new tab), or a submenu, ending with a ">", that replaces the rows with its own, sliding in the reading
 * direction (forward from the end, back from the start; not for reduced motion). The column's small title is the open
 * menu's name, and in a submenu an arrow icon button before it goes back (named for where it goes, in a tip). The
 * focus moves to it, and back to the submenu's row. A page inside a submenu opens the navigation there, whenever it is
 * shown; a row holding the page shown is marked too. Folded, its strip shows each row's icon (or its first letter), named and with the name in a
 * tip.
 *
 * @example
 * <LocalNavigation label="Portfolio" items={[{ label: "All Projects", href: "/en/portfolio" }, { label: "Luis Pires Decor", items: [...] }]} words={words} />
 */
export function LocalNavigation({
  label,
  items,
  words,
  storageKey = "local-navigation",
  path: given,
  ...column
}: LocalNavigationProperties) {
  const browserPath = usePathname();
  const path = (given ?? browserPath).replace(/(.)\/+$/, "$1");
  const navigation = useSubmenuNavigation({ label, items, back: words.back, path });
  const draw = (folded: boolean) => (
    <nav
      aria-label={label}
      data-local-navigation=""
      data-submenu-navigation=""
      className={folded ? styles.strip : styles.root}
    >
      {navigation.draw(folded)}
    </nav>
  );
  return (
    <SideColumn
      side="start"
      label={label}
      title={navigation.title}
      leading={navigation.back}
      storageKey={storageKey}
      words={words}
      folded={draw(true)}
      {...column}
    >
      {draw(false)}
    </SideColumn>
  );
}
