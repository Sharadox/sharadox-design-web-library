import type { ReactNode } from "react";

export interface ApplicationLayoutProperties {
  /** Before everything (a skip link). */
  before?: ReactNode;
  /** The header (`ApplicationHeader`). */
  header: ReactNode;
  /** The footer's content: it stands at the page's end, as wide as the screen, its line above it. */
  footer: ReactNode;
  /** What is between them: the page (`ApplicationBody`). */
  children: ReactNode;
  /** After everything (a cookie panel). */
  after?: ReactNode;
  className?: string;
}
