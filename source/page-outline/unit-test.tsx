import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Icon } from "@sharadox/icon-web-library/icon";
import { PageOutline, headingId } from "@sharadox/sharadox-design-web-library/page-outline";

const WORDS = { fold: "Fold", open: "Open", hide: "Hide", resize: "Resize", close: "Close" };

/** Each heading's top on the screen, by id. */
const tops: Record<string, number> = {};
let reduced = false;

beforeEach(() => {
  localStorage.clear();
  reduced = false;
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  document.body.innerHTML = `<main>
    <h1>Title</h1>
    <h2 id="first">First Part</h2>
    <h3>A Detail</h3>
    <h2>Last Part</h2>
    <h2>Last Part</h2>
  </main>`;
  for (const [index, heading] of [...document.querySelectorAll("h2, h3")].entries()) {
    heading.scrollIntoView = vi.fn();
    heading.getBoundingClientRect = () => ({ top: tops[heading.id] ?? 1000 + index * 500 }) as DOMRect;
  }
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  for (const key of Object.keys(tops)) delete tops[key];
  document.documentElement.style.removeProperty("--application-header-offset");
});

const outline = () => screen.getByRole("navigation", { name: "On This Page" });
const link = (name: string) => within(outline()).getAllByRole("link", { name })[0]!;

test("headingId makes an id from a heading's words, unique on the page", () => {
  expect(headingId("Last Part!", new Set())).toBe("last-part");
  expect(headingId("Last Part", new Set(["last-part"]))).toBe("last-part-2");
  expect(headingId("Água Ação", new Set())).toBe("agua-acao");
  expect(headingId("***", new Set())).toBe("section");
});

test("a column at the end, hidden at first on a tablet, listing the page's headings and subheadings, ids given", () => {
  render(<PageOutline label="On This Page" words={WORDS} className="mine" />);
  const column = screen.getByRole("complementary", { name: "On This Page" });
  expect(column.getAttribute("data-side")).toBe("end");
  expect(column.getAttribute("data-tablet-state")).toBe("hidden");
  expect(column.classList.contains("mine")).toBe(true);
  expect(link("First Part").getAttribute("href")).toBe("#first");
  expect(link("A Detail").getAttribute("href")).toBe("#a-detail");
  expect(link("A Detail").closest("li")!.getAttribute("data-level")).toBe("3");
  expect(
    within(outline())
      .getAllByRole("link")
      .map((each) => each.getAttribute("href")),
  ).toEqual(["#first", "#a-detail", "#last-part", "#last-part-2"]);
  expect(document.querySelectorAll("h2")[1]!.id).toBe("last-part");
  expect(link("First Part").getAttribute("aria-current")).toBe("location");
  expect(link("First Part").getAttribute("data-size")).toBe("32");
});

test("given headings are shown as given; none at all draws nothing", () => {
  const { unmount } = render(
    <PageOutline label="On This Page" words={WORDS} items={[{ id: "first", label: "Start Here", level: 2 }]} />,
  );
  expect(link("Start Here").getAttribute("href")).toBe("#first");
  unmount();
  document.body.innerHTML = "<main><p>Nothing</p></main>";
  render(<PageOutline label="On This Page" words={WORDS} />);
  expect(screen.queryByRole("complementary")).toBeNull();
});

test("its own selector and storage key", () => {
  render(<PageOutline label="On This Page" words={WORDS} selector="main h3" storageKey="outline" />);
  expect(within(outline()).getAllByRole("link")).toHaveLength(1);
  fireEvent.click(within(screen.getByRole("complementary")).getByRole("button", { name: "Hide" }));
  expect(localStorage.getItem("outline-state-computer")).toBe('"hidden"');
});

test("scrolling marks the last heading that reached the header's line, and the last one at the page's bottom", () => {
  document.documentElement.style.setProperty("--application-header-offset", "65px");
  render(<PageOutline label="On This Page" words={WORDS} />);
  tops.first = -400;
  tops["a-detail"] = 60;
  act(() => fireEvent.scroll(window));
  expect(link("A Detail").getAttribute("aria-current")).toBe("location");
  expect(link("First Part").getAttribute("aria-current")).toBeNull();
  Object.defineProperty(window, "scrollY", { configurable: true, value: 4200 });
  act(() => fireEvent.scroll(window));
  expect(within(outline()).getAllByRole("link").at(-1)!.getAttribute("aria-current")).toBe("location");
});

test("choosing one glides there, marks it until the visitor scrolls themselves, and moves the focus there", () => {
  const replaceState = vi.spyOn(history, "replaceState");
  render(<PageOutline label="On This Page" words={WORDS} />);
  fireEvent.click(link("Last Part"));
  const heading = document.getElementById("last-part")!;
  expect(heading.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  expect(replaceState).toHaveBeenCalledWith(history.state, "", "#last-part");
  expect(document.activeElement).toBe(heading);
  expect(heading.getAttribute("tabindex")).toBe("-1");
  // Gliding past the others keeps it marked.
  act(() => fireEvent.scroll(window));
  expect(link("Last Part").getAttribute("aria-current")).toBe("location");
  // The visitor's own scrolling marks by reading again.
  act(() => {
    fireEvent.wheel(window);
    fireEvent.scroll(window);
  });
  expect(link("First Part").getAttribute("aria-current")).toBe("location");
});

test("under reduced motion it jumps; a heading keeps its own tabindex; a heading gone does nothing", () => {
  reduced = true;
  render(<PageOutline label="On This Page" words={WORDS} />);
  const heading = document.getElementById("first")!;
  heading.setAttribute("tabindex", "0");
  fireEvent.click(link("First Part"));
  expect(heading.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  expect(heading.getAttribute("tabindex")).toBe("0");
  document.getElementById("a-detail")!.remove();
  fireEvent.click(link("A Detail"));
  expect(link("A Detail").getAttribute("aria-current")).toBe("location");
});

test("in a drawer that holds the page still, the glide waits until it lets go", async () => {
  const root = document.documentElement;
  root.setAttribute("data-scroll-locked", "");
  render(<PageOutline label="On This Page" words={WORDS} />);
  fireEvent.click(link("Last Part"));
  const heading = document.getElementById("last-part")!;
  expect(heading.scrollIntoView).not.toHaveBeenCalled();
  root.setAttribute("data-scroll-locked", "scrollbar");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(heading.scrollIntoView).not.toHaveBeenCalled();
  root.removeAttribute("data-scroll-locked");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(heading.scrollIntoView).toHaveBeenCalled();
});

test("anything else the selector reads counts as a heading; a heading gone from the page is never reached", () => {
  document.querySelector("main")!.insertAdjacentHTML("beforeend", '<p data-part id="part">A Part</p>');
  document.getElementById("part")!.getBoundingClientRect = () => ({ top: 3000 }) as DOMRect;
  render(<PageOutline label="On This Page" words={WORDS} selector="main [data-part], main h2" />);
  expect(link("A Part").closest("li")!.getAttribute("data-level")).toBe("2");
  document.getElementById("first")!.remove();
  tops["last-part"] = -10;
  act(() => fireEvent.scroll(window));
  expect(link("Last Part").getAttribute("aria-current")).toBe("location");
});

test("hidden, the button bringing it back shows three bars, the same as the local navigation's and the phone menu's", () => {
  render(<PageOutline label="On This Page" words={WORDS} />);
  fireEvent.click(within(screen.getByRole("complementary")).getByRole("button", { name: "Hide" }));
  const reopen = screen.getByRole("button", { name: "Open On This Page" });
  const { container } = render(<Icon name="menu" />);
  expect(reopen.querySelector("svg")!.innerHTML).toBe(container.querySelector("svg")!.innerHTML);
});
