/** A box's edges on the screen, in pixels (a `DOMRect` is one). */
export interface FloatingPointerBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where a floating panel's pointer goes: the panel's edge facing its button, and the button's center from the panel's top left corner. */
export interface FloatingPointerPlace {
  /** The panel's edge it sits on: `top` when the panel is below its button (the tip up), and so on. */
  side: "top" | "bottom" | "left" | "right";
  /** The button's center across, in pixels from the panel's left edge. */
  x: number;
  /** The button's center down, in pixels from the panel's top edge. */
  y: number;
}
