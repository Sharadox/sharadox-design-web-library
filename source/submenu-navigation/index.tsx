"use client";
import { useEffect, useId, useState } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { newTab } from "@sharadox/web-library/navigation/new-tab";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { TruncatedText } from "@sharadox/sharadox-design-web-library/truncated-text";
import type {
  SubmenuNavigation,
  SubmenuNavigationItem,
  SubmenuNavigationOptions,
} from "@sharadox/sharadox-design-web-library/submenu-navigation/type";
import styles from "./index.module.scss";

/** A page's row is the page shown when its address is the path (without a trailing slash; the root stays "/"). */
const exactly = (item: SubmenuNavigationItem, path: string) =>
  item.href !== undefined && item.href.replace(/(.)\/+$/, "$1") === path;

/**
 * Focuses the first of the elements a selector finds that takes the focus: the same rows can be drawn twice (a column
 * hidden on a phone, and its drawer), and only the shown one does.
 */
function focusShown(selector: string) {
  for (const element of document.querySelectorAll<HTMLElement>(selector)) {
    element.focus();
    if (document.activeElement === element) return;
  }
}

/**
 * A navigation whose rows can be submenus (the local navigation's column, a phone's menu): its rows are 32 transparent
 * buttons filling their place, a page (marked, active and `aria-current`, while it is the one shown; another site
 * opens in a new tab), or a submenu, ending with a ">", that replaces the rows with its own, sliding in the reading
 * direction (forward from the end, back from the start; not for reduced motion), never indented. Its `title` is the
 * open menu's name, and in a submenu `back` is the way back: a 32 square transparent icon button (an arrow toward the
 * start) named for the menu it goes back to (and in a tip), to draw before the title (a side column's `leading`); a
 * folded strip, with no title, has it as its first row. The focus moves to the back button, and back to the submenu's
 * row. A page inside a submenu opens it there, whenever it is shown; a row holding the page shown is marked too.
 * Folded, each row is its icon (or its first letter), named and with the name in a tip.
 *
 * @example
 * const navigation = useSubmenuNavigation({ label: "Main", items, back: "Back to {name}", path });
 * return (
 *   <nav aria-label="Main">
 *     {navigation.back && <div>{navigation.back}<span>{navigation.title}</span></div>}
 *     {navigation.draw(false)}
 *   </nav>
 * );
 */
export function useSubmenuNavigation<Item extends SubmenuNavigationItem>({
  label,
  items,
  back: backWords,
  path,
  isCurrent = exactly,
}: SubmenuNavigationOptions<Item>): SubmenuNavigation {
  // Whether a row is the page shown or holds it, at any depth.
  const holds = (item: Item, at: string): boolean =>
    isCurrent(item, at) || ((item.items ?? []) as readonly Item[]).some((each) => holds(each, at));
  // The submenus to open, from the first menu down, to show the page shown's row; none when no submenu holds it.
  const trailTo = (rows: readonly Item[], at: string): number[] | undefined => {
    for (const [index, item] of rows.entries()) {
      if (!item.items || !holds(item, at)) continue;
      return [index, ...(trailTo(item.items as readonly Item[], at) ?? [])];
    }
    return undefined;
  };
  // The submenus open, how the rows last moved, and where the focus goes once they have.
  const id = useId();
  // Where the focus goes once the rows have changed: the back button, or the row of the submenu it came back from.
  const [view, setView] = useState<{ trail: number[]; move?: "forward" | "back"; focus?: "back" | number }>(() => ({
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
    if (view.focus === undefined) return;
    const marker = CSS.escape(id);
    focusShown(
      view.focus === "back"
        ? `[data-submenu-navigation-back="${marker}"]`
        : `[data-submenu-navigation-submenu="${marker} ${view.focus}"]`,
    );
  }, [view, id]);
  const menus = trail.reduce<Item[]>(
    (open, index) => [...open, ((open.at(-1)?.items ?? items) as readonly Item[])[index]!],
    [],
  );
  const shown = (menus.at(-1)?.items ?? items) as readonly Item[];
  const parentName = menus.length > 1 ? menus.at(-2)!.label : label;
  const open = (index: number) => setView({ trail: [...trail, index], move: "forward", focus: "back" });
  const goBack = () => setView({ trail: trail.slice(0, -1), move: "back", focus: trail.at(-1) });
  const backLabel = backWords.replace("{name}", parentName);
  const back = trail.length > 0 && (
    <Button
      square
      variant="transparent"
      size={32}
      icon="arrow-start"
      aria-label={backLabel}
      title={backLabel}
      data-submenu-navigation-back={id}
      onClick={goBack}
    />
  );
  const draw = (folded: boolean) => (
    <div key={trail.join(" ")} data-move={move} className={folded ? styles.foldedMenu : styles.menu}>
      {folded && back}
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
                  data-submenu-navigation-submenu={`${id} ${index}`}
                  onClick={() => open(index)}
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
  );
  return { title: menus.at(-1)?.label ?? label, back: back || undefined, draw };
}
