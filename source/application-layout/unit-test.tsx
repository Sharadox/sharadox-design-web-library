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

test("its footer is built as the header is: its line edge to edge, one wrapped box with its own 16 of padding inside", () => {
  render(
    <ApplicationLayout header={<header>Header</header>} footer={<p>Footer</p>}>
      Page
    </ApplicationLayout>,
  );
  const footer = screen.getByRole("contentinfo");
  // One box inside it, holding its sections: what the developer tools show for the header's row.
  expect(footer.children).toHaveLength(1);
  expect(footer.firstElementChild!.textContent).toBe("Footer");
  const sheet = compiledStyle("application-layout");
  expect(sheet).toMatch(
    /\.footer \{[^}]*border-block-start: var\(--line-thickness\) var\(--line-style\) var\(--foreground-border-color\);/,
  );
  expect(sheet).not.toMatch(/\.footer \{[^}]*padding/);
  expect(sheet).toMatch(
    /\.row \{[^}]*box-sizing: border-box;[^}]*inline-size: 100%;[^}]*max-inline-size: var\(--wrapper-width\);[^}]*margin-inline: auto;[^}]*padding: var\(--scale-16\);[^}]*gap: var\(--scale-16\);/,
  );
});

test("its page is the container its body measures itself against: as wide as the screen less its scrollbar", () => {
  render(
    <ApplicationLayout header={<header>Header</header>} footer={<p>Footer</p>}>
      Page
    </ApplicationLayout>,
  );
  expect(compiledStyle("application-layout")).toMatch(/\.page \{[^}]*container-type: inline-size;/);
});
