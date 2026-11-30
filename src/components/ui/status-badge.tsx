import { Badge, type BadgeTone } from "./badge";

export function StatusBadge({ value, map }: { value: string; map: Record<string, { label: string; tone: BadgeTone }> }) {
  const entry = map[value];
  return <Badge tone={entry?.tone ?? "neutral"}>{entry?.label ?? value}</Badge>;
}
