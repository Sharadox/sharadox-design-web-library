import type { SideColumnProperties, SideColumnWords } from "@sharadox/sharadox-design-web-library/side-column/type";

/** One heading of the page: its element's id, its words, and its level (2 a heading, 3 a subheading under it…). */
export interface PageOutlineItem {
  id: string;
  label: string;
  level: number;
}

export interface PageOutlineProperties extends Pick<
  SideColumnProperties,
  "defaultWidth" | "minimumWidth" | "maximumWidth" | "defaultStates" | "className"
> {
  /** Its name ("On This Page"). */
  label: string;
  /** The page's headings; read from the page by `selector` once it runs when not given. */
  items?: readonly PageOutlineItem[];
  /** The headings to read from the page when `items` aren't given (`main :is(h2, h3)` by default). */
  selector?: string;
  words: SideColumnWords;
  /** Where this device remembers its width and state (`page-outline` by default). */
  storageKey?: string;
}
