"use client";
import { useEffect, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@sharadox/icon-web-library/icon";
import { newTab } from "@sharadox/web-library/navigation/new-tab";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { SideColumn } from "@sharadox/sharadox-design-web-library/side-column";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import type {
  LocalNavigationItem,
  LocalNavigationProperties,
} from "@sharadox/sharadox-design-web-library/local-navigation/type";
import styles from "./index.module.scss";

/** A path without its trailing slash (the root stays "/"). */
const plain = (path: string) => path.replace(/(.)\/+$/, "$1");

/** Whether a row is the page shown. */
const isCurrent = (item: LocalNavigationItem, path: string) => item.href !== undefined && plain(item.href) === path;

/** Whether a row is the page shown or holds it, at any depth. */
const holds = (item: LocalNavigationItem, path: string): boolean =>
  isCurrent(item, path) || (item.items ?? []).some((each) => holds(each, path));

/** The submenus to open, from the first menu down, to show the page shown's row; none when no submenu holds it. */
function trailTo(items: readonly LocalNavigationItem[], path: string): number[] | undefined {
  for (const [index, item] of items.entries()) {
    if (!item.items || !holds(item, path)) continue;
    return [index, ...(trailTo(item.items, path) ?? [])];
  }
  return undefined;
}

/** Where the focus goes once the rows change: the back button, or the submenu row it came back from. */
type FocusTarget = { root: Element; selector: string };

/**
 * An area's navigation, in a column at the start of the page (`SideColumn`: resizable, foldable to its icons and
 * hidden, remembered on the device; on a phone, a drawer opened by a button below the header or a drag in from the screen's edge). Its rows are 32 transparent buttons:
 * a page (marked, active and `aria-current`, while it is the one shown; another site opens in a new tab), or a
 * submenu, ending with a ">", that replaces the rows with its own and a back button carrying the name of the menu it
 * goes back to, sliding in the reading direction (forward from the end, back from the start; not for reduced motion).
 * The focus moves to the back button, and back to the submenu's row. A page inside a submenu opens the navigation
 * there, whenever it is shown; a row holding the page shown is marked too. The column's title is the open menu's
 * name. Folded, its strip shows each row's icon (or its first letter), named and with the name in a tip.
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
  const path = plain(given ?? browserPath);
  // The submenus open, how the rows last moved, and where the focus goes once they have.
  const [view, setView] = useState<{ trail: number[]; move?: "forward" | "back"; focus?: FocusTarget }>(() => ({
    trail: trailTo(items, path) ?? [],
  }));
  const { trail, move } = view;
  // Moving to a page inside another submenu opens it there; to a page outside any, the rows stay as they were.
  const [shownPath, setShownPath] = useState(path);
  if (path !== shownPath) {
    setShownPath(path);
    const opened = trailTo(items, path);
    if (opened) setView({ trail: opened });
  }
  useEffect(() => {
    const target = view.focus;
    target?.root.querySelector<HTMLElement>(target.selector)?.focus();
  }, [view]);
  const menus = trail.reduce<LocalNavigationItem[]>(
    (open, index) => [...open, (open.at(-1)?.items ?? items)[index]!],
    [],
  );
  const shown = menus.at(-1)?.items ?? items;
  const parentName = menus.length > 1 ? menus.at(-2)!.label : label;
  const rootOf = (event: MouseEvent<HTMLElement>) => event.currentTarget.closest("[data-local-navigation]")!;
  const open = (event: MouseEvent<HTMLElement>, index: number) => {
    setView({
      trail: [...trail, index],
      move: "forward",
      focus: { root: rootOf(event), selector: "[data-local-navigation-back]" },
    });
  };
  const back = (event: MouseEvent<HTMLElement>) => {
    setView({
      trail: trail.slice(0, -1),
      move: "back",
      focus: { root: rootOf(event), selector: `[data-local-navigation-submenu="${trail.at(-1)}"]` },
    });
  };
  const backLabel = words.back.replace("{name}", parentName);
  const draw = (folded: boolean) => (
    <nav aria-label={label} data-local-navigation="" className={folded ? styles.strip : styles.root}>
      <div key={trail.join(" ")} data-move={move} className={folded ? styles.foldedMenu : styles.menu}>
        {trail.length > 0 && (
          <Button
            variant="transparent"
            size={32}
            icon="chevron-start"
            justify="start"
            textAlign="start"
            square={folded}
            aria-label={backLabel}
            {...(folded && { title: backLabel })}
            data-local-navigation-back=""
            onClick={back}
          >
            {!folded && <TruncatedText>{parentName}</TruncatedText>}
          </Button>
        )}
        <ul className={styles.list}>
          {shown.map((item, index) => {
            const current = isCurrent(item, path);
            const look = {
              variant: "transparent" as const,
              size: 32 as const,
              justify: "start" as const,
              textAlign: "start" as const,
              square: folded,
              ...(item.icon && { icon: item.icon }),
              ...(folded && { "aria-label": item.label, title: item.label }),
            };
            const words = folded ? !item.icon && item.label.charAt(0) : <TruncatedText>{item.label}</TruncatedText>;
            return (
              <li key={`${index} ${item.label}`} className={styles.item}>
                {item.items ? (
                  <Button
                    {...look}
                    chosen={holds(item, path)}
                    {...(!folded && { suffix: <Icon name="chevron-end" /> })}
                    data-local-navigation-submenu={index}
                    onClick={(event: MouseEvent<HTMLElement>) => open(event, index)}
                  >
                    {words}
                  </Button>
                ) : (
                  <Button
                    {...look}
                    href={item.href!}
                    chosen={current}
                    {...(current && { "aria-current": "page" as const })}
                    {...newTab(item.href!)}
                  >
                    {words}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
  return (
    <SideColumn
      side="start"
      label={label}
      title={menus.at(-1)?.label ?? label}
      storageKey={storageKey}
      words={words}
      folded={draw(true)}
      {...column}
    >
      {draw(false)}
    </SideColumn>
  );
}
