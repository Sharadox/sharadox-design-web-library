"use client";
import Link from "next/link";
import { useContext, type MouseEvent, type ReactNode } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Box, defined } from "@sharadox/sharadox-design-web-library/box";
import { ButtonDefault } from "@sharadox/sharadox-design-web-library/button-default";
import { FormContext } from "@sharadox/sharadox-design-web-library/form-context";
import type { BoxState } from "@sharadox/sharadox-design-web-library/box/type";
import type { ButtonProperties } from "@sharadox/sharadox-design-web-library/button/type";
import styles from "./index.module.scss";

/**
 * The button: a `<button>`, or with `href` a link (next/link's `Link`, or the site's own `link`) that looks the same,
 * so the two can never drift apart. It builds on Box: every base property works (any variant, color, color style,
 * corner, line and size, each per breakpoint too, a prefix and a suffix section, one square icon, glass, glow,
 * layout) and wins over its defaults (outlined, index; a submit button filled, brand; or a `ButtonDefault` around it). Its tag stays its own, for the keyboard. While `loading` it
 * shows the spinner, is marked busy and ignores clicks, so an action never runs twice; a set `active` state (the
 * current page, say) ignores them too, while a `chosen` one (a tab, an option, a day) shows the same active look and
 * still takes clicks and focus; disabled, a link loses its address. An icon alone (`square`, named by `aria-label`) shows its name in the
 * browser's own tip (`title`), unless given one of its own. It is a client component (it handles
 * clicks), so a server page can use it with serializable properties. In a `Form` that is sending, a submit button is
 * busy and any other disabled.
 *
 * With `actions` (buttons of its own: mark as read, delete), it is one box holding its control (the button or the link,
 * filling its content) and them in a suffix after it, never a button inside a button: each action presses only
 * itself, and a press anywhere else on the box (its padding, around its words) presses its control; the box wears the
 * look, follows the pointer, and is ringed while its control has the keyboard's focus.
 *
 * @example
 * <Button type="submit" loading={saving}>Save</Button>
 * <Button href="/en/contact" variant="outlined">Contact</Button>
 * <Button square icon="close" variant="transparent" aria-label="Close" />
 * <Button variant="transparent" href="/en/sign-in" actions={<Button square icon="trash" aria-label="Delete" onClick={remove} />}>New Sign-In</Button>
 */
export function Button(properties: ButtonProperties) {
  const {
    state,
    loading: ownLoading = false,
    disabled: ownDisabled = false,
    chosen = false,
    onClick,
    link: Anchor = Link,
    href,
    type,
    actions,
    ...base
  } = properties;
  // In a sending form, a submit button is busy and any other disabled (a link goes on as it is).
  const sending = (useContext(FormContext)?.pending ?? false) && href === undefined;
  const loading = ownLoading || (sending && type === "submit");
  const disabled = ownDisabled || (sending && type !== "submit");
  // The defaults of the piece it sits in (the bar's actions), over its own.
  const inherited = useContext(ButtonDefault);
  // Its tag is its own: a real button for the keyboard, or the link component.
  delete (base as { as?: unknown }).as;
  // Chosen (a tab, an option, a day): active whatever state is set, unless disabled or busy; it still takes clicks.
  const shownChosen = chosen && !disabled && !loading;
  const currentState: BoxState = shownChosen
    ? "active"
    : (state ?? (disabled ? "disabled" : loading ? "loading" : "index"));
  // Pressed for good (a set active state), busy or disabled: a click does nothing.
  const ignored =
    !shownChosen && (currentState === "active" || currentState === "loading" || currentState === "disabled");
  const click = (event: MouseEvent<HTMLElement>) => {
    if (ignored) event.preventDefault();
    else (onClick as ((event: MouseEvent<HTMLElement>) => void) | undefined)?.(event);
  };
  // A form's submit button is its main action: filled in brand, unless the piece around it or the caller says otherwise.
  const submit = type === "submit";
  // An icon alone (square, named) shows its name in the browser's own tip, unless it has a tip of its own.
  const named = base.square && typeof base["aria-label"] === "string" && base.title === undefined;
  const box = {
    variant: submit ? ("filled" as const) : ("outlined" as const),
    color: submit ? "brand" : "index",
    ...defined(inherited),
    ...defined(base),
    ...(named && { title: base["aria-label"] }),
    interactive: true,
    state: currentState,
    onClick: click,
  };
  if (actions !== undefined) return withActions(box, { href, type, disabled, link: Anchor }, actions);
  if (href === undefined) return <Box {...box} as="button" type={type ?? "button"} disabled={disabled} />;
  // A disabled link goes nowhere: no address, still announced as a link that is disabled.
  if (currentState === "disabled") return <Box {...box} as="a" role="link" />;
  return <Box {...box} as={Anchor} href={href} />;
}

/**
 * A button with actions: a box (a `div`) in the button's look holding its control (the button or the link, plain,
 * filling its content) and the actions in its suffix; a press on the box outside both presses the control.
 */
function withActions(
  box: Record<string, unknown> & { children?: ReactNode; onClick: (event: MouseEvent<HTMLElement>) => void },
  control: Pick<ButtonProperties, "href" | "type" | "disabled" | "link">,
  actions: ReactNode,
) {
  const { children, onClick, className, ...look } = box;
  const Anchor = control.link!;
  const own = {
    className: styles.control,
    onClick,
    "data-button-control": "",
  };
  const inside =
    control.href === undefined ? (
      <button {...own} type={control.type ?? "button"} disabled={control.disabled}>
        {children}
      </button>
    ) : look.state === "disabled" ? (
      <a {...own} role="link" aria-disabled="true">
        {children}
      </a>
    ) : (
      <Anchor {...own} href={control.href}>
        {children}
      </Anchor>
    );
  return (
    <Box
      {...look}
      as="div"
      className={classNames(styles.actions, className as string | undefined)}
      suffix={actions}
      onClick={(event: MouseEvent<HTMLElement>) => {
        const target = event.target as Element;
        const pressed = event.currentTarget.querySelector<HTMLElement>("[data-button-control]")!;
        // Its control, or one of its actions (or anything in them), presses itself.
        if (pressed.contains(target) || target.closest("[data-section='suffix'] :is(button, a[href])")) return;
        pressed.click();
      }}
    >
      {inside}
    </Box>
  );
}
