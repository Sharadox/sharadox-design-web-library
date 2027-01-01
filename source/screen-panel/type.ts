import type { ReactNode } from "react";

export interface ScreenPanelProperties {
  /** Shown, or fading out and gone. */
  open: boolean;
  /** Asked to close: Escape, or a link tapped in it. */
  onClose: () => void;
  /** Its name: given, it is a dialog so named (a side column's); without one, a plain region (the header's menu). */
  label?: string;
  /** Its id, for the button that opens it (`aria-controls`). */
  id?: string;
  children?: ReactNode;
  className?: string;
}
