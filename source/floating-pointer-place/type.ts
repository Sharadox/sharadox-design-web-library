/** A box's edges on the screen, in pixels (a `DOMRect` is one). */
export interface FloatingPointerBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where a floating panel's pointer goes: the panel's edge it sits on and its center on the screen. */
export interface FloatingPointerPlace {
  /** The panel's edge it sits on: `top` when the panel is below its button (the tip up), and so on. */
  side: "top" | "bottom" | "left" | "right";
  x: number;
  y: number;
}
