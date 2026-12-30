/** A value this device remembers (in the browser's local storage), and what changes it. */
export interface RememberedValue<Value> {
  /** The remembered value once the page runs; the fallback before (on the server and the first paint) or without one. */
  value: Value;
  /** Whether the value comes from this device's memory (or was set), not the fallback. */
  remembered: boolean;
  /** Changes it, and remembers it. */
  set: (value: Value) => void;
  /** Goes back to the fallback, and forgets it. */
  forget: () => void;
}
