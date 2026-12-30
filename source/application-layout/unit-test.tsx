import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ApplicationLayout } from "@sharadox/sharadox-design-web-library/application-layout";

afterEach(cleanup);

test("the header, the page, then the footer (a contentinfo landmark), with what goes before and after", () => {
  const { container } = render(
    <ApplicationLayout
      before={<a href="#content">Skip</a>}
      header={<header>Header</header>}
      footer={<p>Footer</p>}
      after={<p>Cookies</p>}
      className="mine"
    >
      <main>Page</main>
    </ApplicationLayout>,
  );
  const layout = container.firstElementChild!;
  expect(layout.classList.contains("mine")).toBe(true);
  expect([...layout.children].map((each) => each.textContent)).toEqual(["Skip", "Header", "Page", "Footer", "Cookies"]);
  expect(screen.getByRole("contentinfo").textContent).toBe("Footer");
});

test("nothing before or after when none is given", () => {
  const { container } = render(
    <ApplicationLayout header={<header>Header</header>} footer="Footer">
      Page
    </ApplicationLayout>,
  );
  expect(container.firstElementChild!.children).toHaveLength(3);
});

test("its footer's line runs edge to edge; its contents are wrapped, 16 inside the wrapper's edges", () => {
  const sheet = compiledStyle("application-layout");
  expect(sheet).toMatch(
    /\.footer \{[^}]*padding-inline: max\(var\(--scale-16\), \(100% - var\(--wrapper-width\)\) \/ 2 \+ var\(--scale-16\)\);/,
  );
});
