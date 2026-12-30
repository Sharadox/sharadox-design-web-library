import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** One option: its value, its words (its name and tip) and its icon. */
export interface IconChoiceOption {
  value: string;
  label: string;
  icon: IconName;
}

export interface IconChoiceProperties {
  /** The group's name for screen readers ("Color", "Corners"). */
  label: string;
  options: readonly IconChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}
