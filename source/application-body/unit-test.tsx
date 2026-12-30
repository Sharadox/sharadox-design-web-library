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
