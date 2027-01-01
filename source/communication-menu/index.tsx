"use client";
import { useState } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Button } from "@sharadox/sharadox-design-web-library/button";
import { Dialog } from "@sharadox/sharadox-design-web-library/dialog";
import { Menu } from "@sharadox/sharadox-design-web-library/menu";
import { relativeTime } from "@sharadox/sharadox-design-web-library/relative-time";
import { Popover } from "@sharadox/sharadox-design-web-library/popover";
import type {
  Communication,
  CommunicationMenuProperties,
} from "@sharadox/sharadox-design-web-library/communication-menu/type";
import styles from "./index.module.scss";

/**
 * The header's Communications: an outlined 32 square bell button with the unread count in an indicator at its bottom
 * end (hidden at 0, 99+ past 99; its name says the count, so it is never heard twice), opening a panel (`Popover`)
 * (every dropdown's box) that lists them, newest first, each a full-width transparent button (a link where it refers
 * to something, closing the panel) that marks it read, with how long ago it came, the unread ones marked; in its suffix
 * its own icon buttons (`Button`'s actions, never pressing it): Mark as Read (an open envelope) or Mark as Unread (a
 * closed one), and Delete.
 * Its More button (three dots) opens Mark All as Read, Mark All as Unread and Delete All (which asks first in a dialog)
 * in the same dropdown as every other: below it, centered on it (kept 16 from the screen's edges), its pointer on it.
 * Data only: where they come from and what each action does is the site's (`useBrowserCommunications` keeps them in
 * the browser for a visitor signed out).
 *
 * @example
 * const kept = useBrowserCommunications("communication", SYSTEM_COMMUNICATIONS);
 * <CommunicationMenu communications={kept.communications} words={words} onReadChange={kept.setRead} … />
 */
export function CommunicationMenu({
  communications,
  words,
  locale = "en",
  onReadChange,
  onDelete,
  onReadAll,
  onUnreadAll,
  onDeleteAll,
  className,
}: CommunicationMenuProperties) {
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(0);
  const count = communications.filter((each) => !each.read).length;
  const name = count > 0 ? `${words.label}, ${words.unread.replace("{count}", String(count))}` : words.label;
  const body = (communication: Communication) => (
    <span className={styles.body}>
      <span className={styles.title}>{communication.title}</span>
      {communication.text && <span className={styles.text}>{communication.text}</span>}
      {communication.time !== undefined && (
        <time className={styles.time} dateTime={new Date(communication.time).toISOString()}>
          {relativeTime(communication.time, now, locale)}
        </time>
      )}
    </span>
  );
  return (
    <span className={classNames(styles.menu, className)}>
      <Popover
        aria-label={words.label}
        className={styles.panel}
        onOpenChange={(open) => open && setNow(Date.now())}
        trigger={(attributes) => (
          <Button
            square
            variant="outlined"
            size={32}
            icon="bell"
            indicator={{ count }}
            {...attributes}
            aria-label={name}
          />
        )}
      >
        {({ close }) => (
          <>
            <div className={styles.header}>
              <p className={styles.heading}>{words.label}</p>
              {communications.length > 0 && (
                <Menu
                  square
                  variant="transparent"
                  size={32}
                  icon="more-horizontal"
                  aria-label={words.more}
                  items={[
                    { label: words.markAllRead, icon: "email-open", onSelect: onReadAll },
                    { label: words.markAllUnread, icon: "email", onSelect: onUnreadAll },
                    { label: words.deleteAll, icon: "trash", destructive: true, onSelect: () => setConfirming(true) },
                  ]}
                />
              )}
            </div>
            {communications.length === 0 ? (
              <p className={styles.empty}>{words.empty}</p>
            ) : (
              <ul className={styles.list}>
                {communications.map((communication) => (
                  <li
                    key={communication.id}
                    className={styles.item}
                    {...(!communication.read && { "data-unread": "" })}
                  >
                    <Button
                      variant="transparent"
                      size={32}
                      justify="start"
                      textAlign="start"
                      href={communication.href}
                      className={styles.communication}
                      onClick={() => {
                        if (!communication.read) onReadChange(communication.id, true);
                        if (communication.href) close();
                      }}
                      actions={
                        <>
                          <Button
                            square
                            variant="transparent"
                            size={32}
                            icon={communication.read ? "email" : "email-open"}
                            aria-label={communication.read ? words.markUnread : words.markRead}
                            onClick={() => onReadChange(communication.id, !communication.read)}
                          />
                          <Button
                            square
                            variant="transparent"
                            size={32}
                            icon="trash"
                            aria-label={words.delete}
                            onClick={() => onDelete(communication.id)}
                          />
                        </>
                      }
                    >
                      {body(communication)}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Popover>
      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={words.confirmTitle}
        closeLabel={words.cancel}
      >
        <p className={styles.question}>{words.confirmText}</p>
        <div className={styles.answers}>
          <Button variant="outlined" onClick={() => setConfirming(false)}>
            {words.cancel}
          </Button>
          <Button
            variant="filled"
            color="error"
            onClick={() => {
              setConfirming(false);
              onDeleteAll();
            }}
          >
            {words.confirm}
          </Button>
        </div>
      </Dialog>
    </span>
  );
}
