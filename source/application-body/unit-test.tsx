import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";

afterEach(cleanup);

test("its start, the content in main (the skip link's target), then its end", () => {
  const { container } = render(
    <ApplicationBody start={<aside>Local</aside>} end={<aside>Outline</aside>} className="mine">
      Content
    </ApplicationBody>,
  );
  const body = container.firstElementChild!;
  expect(body.classList.contains("mine")).toBe(true);
  expect([...body.children].map((each) => each.textContent)).toEqual(["Local", "Content", "Outline"]);
  const main = screen.getByRole("main");
  expect(main.id).toBe("content");
  expect(main.getAttribute("data-content")).toBe("main");
});

test("as a div, for an area's layout: no main and no id, the page inside brings its own", () => {
  const { container } = render(<ApplicationBody as="div">Pages</ApplicationBody>);
  expect(screen.queryByRole("main")).toBeNull();
  const content = container.firstElementChild!.firstElementChild!;
  expect(content.tagName).toBe("DIV");
  expect(content.id).toBe("");
  expect(content.getAttribute("data-content")).toBe("div");
});

test("wrapped: its columns and content at most the wrapper's width, centered, so they line up with the header", () => {
  const sheet = compiledStyle("application-body");
  expect(sheet).toMatch(
    /\.body \{[^}]*box-sizing: border-box;[^}]*inline-size: 100%;[^}]*max-inline-size: var\(--wrapper-width\);[^}]*margin-inline: auto;/,
  );
});

test("full screen: as wide as the screen, each part of its content wrapping its own unless itself full screen", () => {
  const { container } = render(
    <ApplicationBody fullScreen>
      <section>Wrapped</section>
    </ApplicationBody>,
  );
  expect(container.firstElementChild!.hasAttribute("data-full-screen")).toBe(true);
  cleanup();
  const plain = render(<ApplicationBody>Words</ApplicationBody>);
  expect(plain.container.firstElementChild!.hasAttribute("data-full-screen")).toBe(false);
  const sheet = compiledStyle("application-body");
  expect(sheet).toMatch(/\.body\[data-full-screen\] \{\s*max-inline-size: none;/);
  expect(sheet).toMatch(
    /\.body\[data-full-screen\] > \.content > :where\(:not\(\[data-full-screen\]\)\) \{\s*padding-inline: max\(0px, \(100% - var\(--wrapper-width\) \+ 2 \* var\(--wrapper-padding\)\) \/ 2\);/,
  );
});

test("each column its own box: the outer lines its own, then 16 of padding, then the content; none doubled inside", () => {
  const sheet = compiledStyle("application-body");
  // Its outer edges are its first and last columns' lines (the content's where it has no column beside it), running
  // its whole height, so they meet the header's and the footer's lines; between columns, each column's own line.
  // Drawn over its edges, taking no room, so its columns' contents stay 16 in from its edges, lined up with the
  // header's row; above what its columns draw.
  expect(sheet).not.toMatch(/\.body \{[^}]*border-inline/);
  expect(sheet).toMatch(/\.body \{[^}]*position: relative;/);
  expect(sheet).toMatch(
    /\.body::after \{[^}]*position: absolute;[^}]*inset: 0;[^}]*border-inline: 0 var\(--line-style\) var\(--foreground-border-color\);[^}]*pointer-events: none;[^}]*content: "";/,
  );
  // Only while it doesn't touch the screen's edges (its page wider than the wrapper: the page is a container, so the
  // width is the page's, its scrollbar left out); touching them, none: the content column has no side lines of its own.
  expect(sheet).toMatch(
    /\.body::after \{[^}]*border-inline-width: clamp\(0px, \(100cqi - var\(--wrapper-width\)\) \* 1000, var\(--line-thickness\)\);/,
  );
  // Full screen, it always touches them: none.
  expect(sheet).toMatch(/\.body\[data-full-screen\]::after \{\s*content: none;/);
  // A body inside another's content (an area's page) draws none: the area's lines and columns are already there.
  expect(sheet).toMatch(/\.content > \.body::after \{\s*content: none;/);
  // The content: its line, then 16 of padding (the column's), then what it holds.
  expect(sheet).toMatch(/\.content\[data-content=main\] \{[^}]*padding: var\(--application-body-padding\);/);
  expect(sheet).toMatch(/\.content \{[^}]*--application-body-padding: var\(--scale-16\);/);
});

test("a part marked full bleed cancels the content's padding: it reaches the column's lines, never past them", () => {
  render(
    <ApplicationBody>
      <section data-full-bleed="">Edge to Edge</section>
    </ApplicationBody>,
  );
  const sheet = compiledStyle("application-body");
  expect(sheet).toMatch(
    /\.content > \[data-full-bleed\] \{[^}]*margin-inline: calc\(-1 \* var\(--application-body-padding\)\);/,
  );
  // First, it starts on the header's line; last, it ends on the footer's.
  expect(sheet).toMatch(
    /\.content > \[data-full-bleed\]:first-child \{[^}]*margin-block-start: calc\(-1 \* var\(--application-body-padding\)\);/,
  );
  expect(sheet).toMatch(
    /\.content > \[data-full-bleed\]:last-child \{[^}]*margin-block-end: calc\(-1 \* var\(--application-body-padding\)\);/,
  );
  // Never wider than the content between its lines; its own side lines give way to the column's (never doubled).
  expect(sheet).toMatch(/\.content > \[data-full-bleed\] \{[^}]*max-inline-size: none;/);
  expect(sheet).toMatch(/\.content > \[data-full-bleed\] \{[^}]*border-inline-width: 0;/);
});
