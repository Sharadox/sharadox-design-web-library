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
