"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import type { TruncatedTextProperties } from "@sharadox/sharadox-design-web-library/truncated-text/type";
import styles from "./index.module.scss";

/**
 * Words on one line, shrinking with the row they are in and cut with an ellipsis when they don't fit; only while cut,
 * the whole words show in the browser's own tip (`title`) as the pointer rests on them, kept in step as their width
 * changes (a column dragged wider, the screen turned).
 *
 * @example
 * <Button href="/en/portfolio/luis-pires-decor"><TruncatedText>Luis Pires Decor Website and Rebranding</TruncatedText></Button>
 */
export function TruncatedText({ children, className }: TruncatedTextProperties) {
  const element = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    const text = element.current!;
    const measure = () => setCut(text.scrollWidth > text.clientWidth);
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(text);
    return () => resized.disconnect();
  }, [children]);
  return (
    <span ref={element} className={classNames(styles.text, className)} {...(cut && { title: children })}>
      {children}
    </span>
  );
}
