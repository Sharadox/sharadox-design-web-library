import type { ReactNode } from "react";

export interface ApplicationBodyProperties {
  /** At its start: the area's navigation (`LocalNavigation`). */
  start?: ReactNode;
  /** At its end: On This Page (`PageOutline`). */
  end?: ReactNode;
  /**
   * The content's element: `main` (the page's content, `id="content"`, 16 of padding) by default, or `div` for an
   * area's layout holding pages that bring their own `ApplicationBody`.
   */
  as?: "main" | "div";
  children: ReactNode;
  /**
   * As wide as the screen instead of wrapped: each part of its content wraps its own contents, unless it is marked
   * `data-full-screen` (then as wide as the content, less its padding). Off by default.
   */
  fullScreen?: boolean;
  className?: string;
}
