import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);
import type { ButtonLinkProperties } from "@sharadox/sharadox-design-web-library/button/type";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { ButtonDefault } from "@sharadox/sharadox-design-web-library/button-default";
import { FormContext } from "@sharadox/sharadox-design-web-library/form-context";
import { buildsOnBox } from "@sharadox/sharadox-design-web-library/test-fixture/builds-on-box";
import { compiledStyle } from "@sharadox/sharadox-design-web-library/test-fixture/compiled-style";

test("without href it is a button: outlined, index, 32, left to the pointer (state index)", () => {
  const click = vi.fn();
  render(<Button onClick={click}>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" });
  expect(button.tagName).toBe("BUTTON");
  expect(button.getAttribute("type")).toBe("button");
  expect(button.getAttribute("data-variant")).toBe("outlined");
  expect(button.getAttribute("data-color")).toBe("index");
  expect(button.getAttribute("data-state")).toBe("index");
  expect(button.getAttribute("data-interactive")).toBe("");
  fireEvent.click(button);
  expect(click).toHaveBeenCalledOnce();
});

test("with href it is a next/link link with the same look", () => {
  render(
    <Button href="/en/contact" variant="filled" color="middleground">
      Contact
    </Button>,
  );
  const link = screen.getByRole("link", { name: "Contact" });
  expect(link.tagName).toBe("A");
  expect(link.getAttribute("href")).toBe("/en/contact");
  expect(link.getAttribute("type")).toBeNull();
  expect(link.getAttribute("data-variant")).toBe("filled");
  expect(link.getAttribute("data-color")).toBe("middleground");
});

test("a site's own link component can draw the link", () => {
  const Own = ({ children, ...anchor }: ButtonLinkProperties) => (
    <a {...anchor} data-own="">
      {children}
    </a>
  );
  render(
    <Button href="/en#booking" link={Own}>
      Book
    </Button>,
  );
  expect(screen.getByRole("link", { name: "Book" }).getAttribute("data-own")).toBe("");
});

test("disabled: the button is disabled, a link loses its address and says it is disabled", () => {
  const click = vi.fn();
  const { rerender } = render(
    <Button disabled onClick={click}>
      Save
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Save" });
  expect(button.hasAttribute("disabled")).toBe(true);
  expect(button.getAttribute("data-state")).toBe("disabled");
  rerender(
    <Button disabled href="/en">
      Home
    </Button>,
  );
  const link = screen.getByText("Home").closest("a")!;
  expect(link.hasAttribute("href")).toBe(false);
  expect(link.getAttribute("aria-disabled")).toBe("true");
  expect(link.getAttribute("role")).toBe("link");
});

test("loading: busy, the spinner instead of the words, and clicks ignored", () => {
  const click = vi.fn();
  render(
    <Button loading onClick={click} type="submit">
      Send
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Send" });
  expect(button.getAttribute("type")).toBe("submit");
  expect(button.getAttribute("aria-busy")).toBe("true");
  expect(button.getAttribute("data-state")).toBe("loading");
  expect(button.querySelector("[data-spinner]")).not.toBeNull();
  fireEvent.click(button);
  expect(click).not.toHaveBeenCalled();
});

test("any state, size, corner, prefix and suffix, and icons sized like the words", () => {
  render(
    <Button state="hover" size={{ base: 16, 960: 48 }} corner="circle" prefix="+" suffix={<span>→</span>}>
      Add
    </Button>,
  );
  const button = screen.getByRole("button");
  expect(button.getAttribute("data-state")).toBe("hover");
  expect(button.getAttribute("data-size")).toBe("16");
  expect(button.getAttribute("data-size-960")).toBe("48");
  expect(button.getAttribute("data-style-corner")).toBe("circle");
  expect([...button.children].map((section) => section.getAttribute("data-section"))).toEqual([
    "prefix",
    "content",
    "suffix",
  ]);
});

test("an icon button is square and named by its label", () => {
  render(<Button square icon="close" aria-label="Close" />);
  const button = screen.getByRole("button", { name: "Close" });
  expect(button.getAttribute("data-square")).toBe("");
  expect(button.querySelector("svg")).not.toBeNull();
});

test("a forced disabled state looks disabled and refuses clicks, yet stays focusable (a calendar's day past a limit)", () => {
  const click = vi.fn();
  render(
    <Button state="disabled" onClick={click}>
      4
    </Button>,
  );
  const button = screen.getByRole("button", { name: "4" }) as HTMLButtonElement;
  expect(button.disabled).toBe(false);
  expect(button.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(button);
  expect(click).not.toHaveBeenCalled();
});

test("a set active state looks pressed and refuses clicks; a set enabled or hover state still works", () => {
  const click = vi.fn();
  const { rerender } = render(
    <Button state="active" onClick={click}>
      Current
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Current" });
  fireEvent.click(button);
  expect(click).not.toHaveBeenCalled();
  for (const state of ["enabled", "hover"] as const) {
    rerender(
      <Button state={state} onClick={click}>
        Current
      </Button>,
    );
    fireEvent.click(button);
  }
  expect(click).toHaveBeenCalledTimes(2);
});

test("chosen: the active look over any set state, still taking clicks and focus; disabled and loading still win", () => {
  const click = vi.fn();
  const { rerender } = render(
    <Button chosen state="hover" onClick={click}>
      Chosen
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Chosen" });
  expect(button.getAttribute("data-state")).toBe("active");
  expect(button.hasAttribute("chosen")).toBe(false);
  fireEvent.click(button);
  expect(click).toHaveBeenCalledTimes(1);
  button.focus();
  expect(document.activeElement).toBe(button);
  rerender(
    <Button chosen disabled onClick={click}>
      Chosen
    </Button>,
  );
  expect(button.getAttribute("data-state")).toBe("disabled");
  fireEvent.click(button);
  rerender(
    <Button chosen loading onClick={click}>
      Chosen
    </Button>,
  );
  expect(button.getAttribute("data-state")).toBe("loading");
  fireEvent.click(button);
  expect(click).toHaveBeenCalledTimes(1);
});

test("it builds on Box: every base property reaches it and wins over its defaults, a button or a link", () => {
  // Always a real button (for the keyboard) or its link component (`link`): its tag can't change.
  buildsOnBox(
    (base) => <Button {...base}>Save</Button>,
    (container) => container.querySelector("[data-interactive]")!,
    { without: ["as"] },
  );
  buildsOnBox(
    (base) => (
      <Button href="/en" {...base}>
        Home
      </Button>
    ),
    (container) => container.querySelector("[data-interactive]")!,
    { without: ["as"] },
  );
});

test("a submit button is filled in brand by default; what it is given, and a ButtonDefault around it, win", () => {
  const { rerender } = render(<Button type="submit">Send</Button>);
  const button = () => screen.getByRole("button", { name: "Send" });
  expect(button().getAttribute("type")).toBe("submit");
  expect(button().getAttribute("data-variant")).toBe("filled");
  expect(button().getAttribute("data-color")).toBe("brand");
  rerender(
    <Button type="submit" variant="outlined" color="red">
      Send
    </Button>,
  );
  expect(button().getAttribute("data-variant")).toBe("outlined");
  expect(button().getAttribute("data-color")).toBe("red");
  rerender(
    <ButtonDefault value={{ variant: "transparent" }}>
      <Button type="submit">Send</Button>
    </ButtonDefault>,
  );
  expect(button().getAttribute("data-variant")).toBe("transparent");
  expect(button().getAttribute("data-color")).toBe("brand");
  rerender(<Button type="reset">Send</Button>);
  expect(button().getAttribute("data-variant")).toBe("outlined");
  expect(button().getAttribute("data-color")).toBe("index");
});

test("a property passed as undefined keeps its default", () => {
  const { container } = render(<Button variant={undefined}>Save</Button>);
  expect(container.querySelector("button")!.getAttribute("data-variant")).toBe("outlined");
});

test("in a sending form, a submit button is busy and every other button disabled; links and idle forms change nothing", () => {
  const draw = (pending: boolean) => (
    <FormContext.Provider value={{ pending, register: () => () => {} }}>
      <Button type="submit">Save</Button>
      <Button>Cancel</Button>
      <Button href="/en/help">Help</Button>
    </FormContext.Provider>
  );
  const { rerender } = render(draw(true));
  expect(screen.getByRole("button", { name: "Save" }).getAttribute("data-state")).toBe("loading");
  const cancel = screen.getByRole("button", { name: "Cancel" });
  expect(cancel.getAttribute("data-state")).toBe("disabled");
  expect((cancel as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByRole("link", { name: "Help" }).getAttribute("data-state")).toBe("index");
  rerender(draw(false));
  expect(screen.getByRole("button", { name: "Save" }).getAttribute("data-state")).toBe("index");
  expect(screen.getByRole("button", { name: "Cancel" }).getAttribute("data-state")).toBe("index");
});

test("an icon alone (square, named) shows its name in the browser's own tip; a tip of its own wins", () => {
  render(<Button square icon="close" variant="transparent" aria-label="Close" />);
  expect(screen.getByRole("button", { name: "Close" }).getAttribute("title")).toBe("Close");
  cleanup();
  render(<Button square icon="close" aria-label="Close" title="Close the Panel" />);
  expect(screen.getByRole("button", { name: "Close" }).getAttribute("title")).toBe("Close the Panel");
  cleanup();
  // With words, the words already say it: no tip.
  render(<Button icon="close">Close</Button>);
  expect(screen.getByRole("button", { name: "Close" }).hasAttribute("title")).toBe(false);
});

test("buttons of its own at its end (actions): one box holding its control and them, each pressed on its own", () => {
  const open = vi.fn();
  const read = vi.fn();
  const remove = vi.fn();
  const { container } = render(
    <Button
      variant="transparent"
      onClick={open}
      actions={
        <>
          <Button square icon="check" aria-label="Mark as Read" onClick={read} />
          <Button square icon="trash" aria-label="Delete" onClick={remove} />
        </>
      }
    >
      New Sign-In
    </Button>,
  );
  const box = container.firstElementChild as HTMLElement;
  // The box wears the look and follows the pointer; never a button inside a button.
  expect(box.tagName).toBe("DIV");
  expect([box.getAttribute("data-variant"), box.getAttribute("data-state")]).toEqual(["transparent", "index"]);
  expect(box.querySelector("button button")).toBeNull();
  const control = screen.getByRole("button", { name: "New Sign-In" });
  expect(control.closest("[data-section='content']")!.parentElement).toBe(box);
  const actions = box.querySelector(":scope > [data-section='suffix']")!;
  expect(actions.contains(screen.getByRole("button", { name: "Mark as Read" }))).toBe(true);
  // Its actions press only themselves.
  fireEvent.click(screen.getByRole("button", { name: "Mark as Read" }));
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect([read, remove, open].map((handler) => handler.mock.calls.length)).toEqual([1, 1, 0]);
  // Its control, or anywhere else on it (its padding, the space around its words), presses its control.
  fireEvent.click(control);
  fireEvent.click(box);
  fireEvent.click(actions);
  expect(open).toHaveBeenCalledTimes(3);
});

test("with actions, a link stays a link, and a disabled one presses nothing", () => {
  const { container, rerender } = render(
    <Button href="/en/privacy" actions={<Button square icon="trash" aria-label="Delete" />}>
      Privacy Policy
    </Button>,
  );
  const link = screen.getByRole("link", { name: "Privacy Policy" });
  expect(link.getAttribute("href")).toBe("/en/privacy");
  const clicked = vi.fn((event: Event) => event.preventDefault());
  link.addEventListener("click", clicked);
  fireEvent.click(container.firstElementChild!);
  expect(clicked).toHaveBeenCalledOnce();
  const open = vi.fn();
  rerender(
    <Button disabled onClick={open} actions={<Button square icon="trash" aria-label="Delete" />}>
      Privacy Policy
    </Button>,
  );
  const box = container.firstElementChild as HTMLElement;
  expect(box.getAttribute("data-state")).toBe("disabled");
  fireEvent.click(box);
  fireEvent.click(screen.getByRole("button", { name: "Privacy Policy" }));
  expect(open).not.toHaveBeenCalled();
  // A disabled link loses its address; a submit button stays one.
  rerender(
    <Button disabled href="/en/privacy" actions={<Button square icon="trash" aria-label="Delete" />}>
      Privacy Policy
    </Button>,
  );
  expect(screen.getByRole("link", { name: "Privacy Policy" }).hasAttribute("href")).toBe(false);
  rerender(
    <Button type="submit" actions={<Button square icon="trash" aria-label="Delete" />}>
      Send
    </Button>,
  );
  expect(screen.getByRole("button", { name: "Send" }).getAttribute("type")).toBe("submit");
});

test("with actions, its style: its control fills its content, plain, the box ringed while the control has the keyboard's focus", () => {
  const sheet = compiledStyle("button");
  expect(sheet).toMatch(/\.control \{[^}]*flex: 1 1 auto;[^}]*align-self: stretch;/);
  expect(sheet).toMatch(/\.control \{[^}]*background: none;[^}]*border: 0;[^}]*color: inherit;[^}]*font: inherit;/);
  // The content's padding is the control's (a button or a link alike), so its words sit where a button's do and a
  // press anywhere in the content reaches it.
  expect(sheet).toMatch(/\.actions > \[data-section=["']?content["']?\] \{[^}]*padding: 0;/);
  expect(sheet).toMatch(
    /\.control \{[^}]*padding-block: var\(--control-padding-block-start\) var\(--control-padding-block-end\);[^}]*padding-inline: var\(--control-padding-inline-start\) var\(--control-padding-inline-end\);[^}]*border-radius: var\(--control-radius\);/,
  );
  expect(sheet).toMatch(/\.control:focus-visible \{[^}]*outline: none;/);
  expect(sheet).toMatch(
    /\.actions:has\(> \[data-section=["']?content["']?\] > \.control:focus-visible\) \{[^}]*outline:/,
  );
});
