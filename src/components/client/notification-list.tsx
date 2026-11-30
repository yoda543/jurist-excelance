"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChevronRight } from "lucide-react";
import { markNotificationReadAction } from "@/actions/notifications";
import { cn, formatDateTime } from "@/lib/utils";
import type { Notification } from "@/types/database";

type Item = Pick<Notification, "id" | "title" | "body" | "link" | "read_at" | "created_at">;

export function NotificationList({ items }: { items: Item[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  return (
    <ul className="divide-y divide-navy/5">
      {items.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            onClick={() => start(async () => {
              if (!n.read_at) await markNotificationReadAction(n.id);
              if (n.link) router.push(n.link); else router.refresh();
            })}
            className={cn("flex w-full items-start gap-4 px-6 py-4 text-left transition-colors hover:bg-ivory", !n.read_at && "bg-gold-50/60")}
          >
            <span className={cn("mt-2 size-2 shrink-0 rounded-full", n.read_at ? "bg-transparent" : "bg-gold")} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className={cn("block text-sm text-navy", !n.read_at && "font-semibold")}>{n.title}</span>
              {n.body && <span className="mt-0.5 block text-sm text-muted">{n.body}</span>}
              <span className="mt-1 block text-xs text-muted">{formatDateTime(n.created_at)}{!n.read_at && " · non lue"}</span>
            </span>
            {n.link && <ChevronRight className="mt-1 size-4 shrink-0 text-muted" aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  );
}
