import { Link } from "@tanstack/react-router";
import { CalendarClock, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { displayStatus, formatDate, MODE_LABELS, timeAgo, TYPE_LABELS } from "@/lib/format";
import type { OpportunityListItem } from "@/lib/opportunities";
import { SaveButton } from "./SaveButton";

export function StatusBadge({ status }: { status: "open" | "closed" | "expired" }) {
  if (status === "open") return <Badge variant="outline" className="border-success/40 text-success">Open</Badge>;
  if (status === "closed") return <Badge variant="outline" className="border-warning/40 text-warning">Closed</Badge>;
  return <Badge variant="outline" className="text-muted-foreground">Expired</Badge>;
}

export function OpportunityCard({ item }: { item: OpportunityListItem }) {
  const status = displayStatus(item);
  const owner = item.company?.name ?? item.organizer;
  return (
    <article className="group relative flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/25">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{TYPE_LABELS[item.type] ?? item.type}</Badge>
            <StatusBadge status={status} />
            <Badge variant="outline">{({ student: "Student", entry: "Entry level", experienced: "Experienced", unknown: "Career stage not specified" } as Record<string, string>)[item.career_stage] ?? "Career stage not specified"}</Badge>
          </div>
          <h3 className="text-base font-medium leading-snug">
            <Link to="/opportunities/$id" params={{ id: item.id }} className="after:absolute after:inset-0 hover:underline">
              {item.title}
            </Link>
          </h3>
          {owner ? <p className="truncate text-sm text-muted-foreground">{owner}</p> : null}
        </div>
        <div className="relative z-10 shrink-0">
          <SaveButton opportunityId={item.id} />
        </div>
      </div>
      <dl className="mt-auto grid gap-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <dt className="sr-only">Location</dt>
          <dd className="truncate">
            {item.location ?? "Location not specified"}
            {item.work_mode !== "unspecified" ? ` · ${MODE_LABELS[item.work_mode]}` : ""}
          </dd>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarClock className="size-3.5 shrink-0" />
          <dt className="sr-only">Deadline</dt>
          <dd>{item.deadline ? `Apply by ${formatDate(item.deadline)}` : "No deadline listed by the source"}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 shrink-0" />
          <dt className="sr-only">Verification</dt>
          <dd>Verified {timeAgo(item.last_verified_at)}</dd>
        </div>
      </dl>
    </article>
  );
}
