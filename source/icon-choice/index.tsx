"use client";
import { classNames } from "@sharadox/web-library/class-name";
import { Choice } from "@sharadox/sharadox-design-web-library/choice";
import type { IconChoiceProperties } from "@sharadox/sharadox-design-web-library/icon-choice/type";
import styles from "./index.module.scss";

/**
 * A choice among a few options drawn as icons (a color style: the system, black, white), framed like a switch's track:
 * a 32 outlined frame, a gap of one line inside it, and a transparent square icon button per option, the chosen one
 * active. Each option is named by its words, which show in the browser's own tip. A radio group (`Choice`): one stop
 * in the tab order, the arrow keys move and choose.
 *
 * @example
 * <IconChoice label="Color" value={color} onChange={setColor} options={[{ value: "inherit", label: "System", icon: "monitor" }, { value: "black", label: "Black", icon: "moon" }, { value: "white", label: "White", icon: "sun" }]} />
 */
export function IconChoice({ label, options, value, onChange, className }: IconChoiceProperties) {
  return (
    <Choice
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      iconOnly
      variant="outlined"
      size={32}
      wrap="nowrap"
      className={classNames(styles.frame, className)}
      option={{ className: styles.option }}
    />
  );
}
