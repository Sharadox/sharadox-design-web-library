import { expect, test } from "vitest";
import { relativeTime } from "@sharadox/sharadox-design-web-library/relative-time";
import { relativeTime as bellRelativeTime } from "@sharadox/sharadox-design-web-library/notification-bell";

const NOW = Date.UTC(2027, 0, 1, 12);

test("relativeTime: the time since, in the locale's words, in the largest unit that fits", () => {
  expect(relativeTime(NOW - 10_000, NOW, "en")).toBe("10 seconds ago");
  expect(relativeTime(NOW - 5 * 60_000, NOW, "en")).toBe("5 minutes ago");
  expect(relativeTime(NOW - 2 * 3_600_000, NOW, "en")).toBe("2 hours ago");
  expect(relativeTime(NOW - 86_400_000, NOW, "en")).toBe("yesterday");
  expect(relativeTime(NOW - 14 * 86_400_000, NOW, "en")).toBe("2 weeks ago");
  expect(relativeTime(NOW - 60 * 86_400_000, NOW, "en")).toBe("2 months ago");
  expect(relativeTime(new Date(NOW - 800 * 86_400_000), NOW, "en")).toBe("2 years ago");
  expect(relativeTime(NOW, NOW, "pt")).toBe("agora");
});

test("one way: the bell's is this one, not a copy", () => {
  expect(bellRelativeTime).toBe(relativeTime);
});
