"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Bell } from "lucide-react";
import { markAllNotificationsReadAction } from "@/actions/notifications";
import { formatDateTime, cn } from "@/lib/utils";
import type { Notification } from "@/types/database";

export function NotificationBell({ items, viewAllHref }: { items: Pick<Notification, "id" | "title" | "body" | "link" | "read_at" | "created_at">[]; viewAllHref: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read_at).length;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={unread ? `${unread > 9 ? "9+" : unread} notification${unread > 1 ? "s" : ""} non lue${unread > 1 ? "s" : ""}` : "Notifications"}
        className="relative grid size-10 place-items-center rounded-md text-navy hover:bg-navy/5"
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span aria-hidden className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-xs font-bold leading-4 text-navy">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-navy/10 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-navy/10 px-4 py-3">
            <p className="text-sm font-semibold text-navy">Notifications</p>
            {unread > 0 && (
              <button type="button" disabled={pending} onClick={() => startTransition(() => markAllNotificationsReadAction())} className="text-xs font-medium text-gold-700 hover:underline disabled:opacity-50">
                Tout marquer comme lu
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">Aucune notification.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-navy/5 overflow-y-auto">
              {items.map((n) => {
                const body = (
                  <div className={cn("px-4 py-3", !n.read_at && "bg-gold-50/60")}>
                    <p className="text-sm font-medium text-navy">{n.title}</p>
                    {n.body && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>}
                    <p className="mt-1 text-xs text-muted">{formatDateTime(n.created_at)}</p>
                  </div>
                );
                return (
                  <li key={n.id}>
                    {n.link ? <Link href={n.link} onClick={() => setOpen(false)} className="block hover:bg-ivory">{body}</Link> : body}
                  </li>
                );
              })}
            </ul>
          )}
          <Link href={viewAllHref} onClick={() => setOpen(false)} className="block border-t border-navy/10 px-4 py-3 text-center text-sm font-medium text-navy hover:bg-ivory">Voir toutes les notifications</Link>
        </div>
      )}
    </div>
  );
}
