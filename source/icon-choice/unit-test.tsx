import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { IconChoice } from "@sharadox/sharadox-design-web-library/icon-choice";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

afterEach(cleanup);

const OPTIONS = [
  { value: "inherit", label: "System", icon: "monitor" },
  { value: "black", label: "Black", icon: "moon" },
  { value: "white", label: "White", icon: "sun" },
] as const;

test("a radio group in a 32 outlined frame, like a switch's track: transparent icon buttons, the chosen one active", () => {
  const change = vi.fn();
  render(<IconChoice label="Color" options={OPTIONS} value="black" onChange={change} className="own" />);
  const group = screen.getByRole("radiogroup", { name: "Color" });
  expect(group.getAttribute("data-variant")).toBe("outlined");
  expect(group.getAttribute("data-size")).toBe("32");
  expect(group.getAttribute("class")).toContain("own");
  const radios = screen.getAllByRole("radio");
  expect(radios.map((radio) => radio.getAttribute("aria-label"))).toEqual(["System", "Black", "White"]);
  expect(radios.map((radio) => radio.getAttribute("title"))).toEqual(["System", "Black", "White"]);
  expect(radios.map((radio) => radio.getAttribute("data-variant"))).toEqual([
    "transparent",
    "transparent",
    "transparent",
  ]);
  expect(radios.map((radio) => radio.getAttribute("data-state"))).toEqual(["index", "active", "index"]);
  expect(radios.every((radio) => radio.hasAttribute("data-square"))).toBe(true);
  fireEvent.click(radios[2]!);
  expect(change).toHaveBeenCalledWith("white");
});

test("its style: the frame's line, then a gap of one line, then its options, as tall as the frame's inside allows", () => {
  const sheet = compiledStyle("icon-choice");
  expect(sheet).toMatch(/\.frame \{[^}]*gap: var\(--line-thickness\);[^}]*padding: var\(--line-thickness\);/);
  expect(sheet).toMatch(
    /\.frame \{[^}]*--icon-choice-option-size: calc\(var\(--current-minimum-size\) - 4 \* var\(--line-thickness\)\);/,
  );
  expect(sheet).toMatch(
    /\.frame > \.option \{[^}]*inline-size: var\(--icon-choice-option-size\);[^}]*block-size: var\(--icon-choice-option-size\);/,
  );
});
