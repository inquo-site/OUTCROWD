import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OpportunityCard, StatusBadge } from "@/components/opps/OpportunityCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { displayStatus, formatDate, STAGE_LABELS } from "@/lib/format";
import { applicationsQuery, savedQuery } from "@/lib/tracker";

export const Route = createFileRoute("/_authenticated/tracker")({
  head: () => ({ meta: [{ title: "Application tracker — Launchpath" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

type Application = Awaited<ReturnType<NonNullable<ReturnType<typeof applicationsQuery>["queryFn"]>>>[number];

function ApplicationRow({ app, userId }: { app: Application; userId: string }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(app.notes ?? "");
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["applications", userId] }),
      queryClient.invalidateQueries({ queryKey: ["my-listing-state"] }),
    ]);
  const update = useMutation({
    mutationFn: async (patch: { stage?: string; notes?: string | null; next_step_at?: string | null; applied_at?: string | null }) => {
      const { error } = await supabase.from("applications").update(patch).eq("id", app.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Updated");
    },
    onError: (error) => toast.error(`Could not update: ${error.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("applications").delete().eq("id", app.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Removed from tracker");
    },
    onError: (error) => toast.error(error.message),
  });
  const item = app.opportunity;
  if (!item) return null;

  return (
    <li className="rounded-2xl border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <Link to="/opportunities/$id" params={{ id: item.id }} className="block truncate font-medium hover:underline">
            {item.title}
          </Link>
          <p className="truncate text-sm text-muted-foreground">
            {item.company?.name ?? item.organizer ?? "Organizer not specified"} · {item.deadline ? `Apply by ${formatDate(item.deadline)}` : "No deadline listed"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge status={displayStatus(item)} />
          <Button asChild variant="ghost" size="icon" aria-label="Open the official page">
            <a href={item.apply_url} target="_blank" rel="noopener noreferrer"><ArrowUpRight /></a>
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Remove ${item.title} from tracker`} disabled={remove.isPending} onClick={() => remove.mutate()}>
            <Trash2 />
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-[14rem_12rem_minmax(0,1fr)]">
        <div className="space-y-1.5">
          <Label htmlFor={`stage-${app.id}`} className="text-xs text-muted-foreground">Stage</Label>
          <Select
            value={app.stage}
            onValueChange={(stage) =>
              update.mutate({ stage, ...(stage === "applied" && !app.applied_at ? { applied_at: new Date().toISOString() } : {}) })
            }
          >
            <SelectTrigger id={`stage-${app.id}`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(STAGE_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
          {app.applied_at ? <p className="text-xs text-muted-foreground">Applied {formatDate(app.applied_at)}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`next-${app.id}`} className="text-xs text-muted-foreground">Next step or interview date</Label>
          <Input
            id={`next-${app.id}`}
            type="date"
            defaultValue={app.next_step_at ? app.next_step_at.slice(0, 10) : ""}
            onChange={(e) => update.mutate({ next_step_at: e.target.value ? new Date(`${e.target.value}T09:00:00`).toISOString() : null })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`notes-${app.id}`} className="text-xs text-muted-foreground">Notes</Label>
          <Textarea
            id={`notes-${app.id}`}
            rows={2}
            maxLength={2000}
            value={notes}
            placeholder="Referral, interview feedback, links…"
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              if (notes !== (app.notes ?? "")) update.mutate({ notes: notes.trim() || null });
            }}
          />
        </div>
      </div>
    </li>
  );
}

function Page() {
  const { session } = Route.useRouteContext();
  const userId = session.user.id;
  const applications = useQuery(applicationsQuery(userId));
  const saved = useQuery(savedQuery(userId));
  const [stage, setStage] = useState("all");
  const apps = (applications.data ?? []).filter((a) => stage === "all" || a.stage === stage);

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-medium sm:text-4xl">Application tracker</h1>
      <p className="mt-2 text-sm text-muted-foreground">Keep every application, stage, date and note in one place.</p>
      <Tabs defaultValue="applications" className="mt-8">
        <TabsList>
          <TabsTrigger value="applications">Applications{applications.data ? ` (${applications.data.length})` : ""}</TabsTrigger>
          <TabsTrigger value="saved">Saved{saved.data ? ` (${saved.data.length})` : ""}</TabsTrigger>
        </TabsList>
        <TabsContent value="applications" className="mt-5">
          {applications.isPending ? (
            <div className="grid gap-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
          ) : applications.isError ? (
            <p role="alert" className="rounded-xl border p-4 text-sm">Your applications could not be loaded: {applications.error.message}</p>
          ) : applications.data.length === 0 ? (
            <div className="rounded-2xl border bg-card p-10 text-center">
              <p className="font-medium">Nothing tracked yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Open a listing and choose “Track application” to follow it here.</p>
              <Button asChild className="mt-4"><Link to="/opportunities">Find opportunities</Link></Button>
            </div>
          ) : (
            <>
              <div className="mb-4 max-w-56 space-y-1.5">
                <Label htmlFor="stage-filter" className="text-xs text-muted-foreground">Show stage</Label>
                <Select value={stage} onValueChange={setStage}>
                  <SelectTrigger id="stage-filter" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All stages</SelectItem>
                    {Object.entries(STAGE_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {apps.length === 0 ? <p className="text-sm text-muted-foreground">No applications in this stage.</p> : null}
              <ul className="grid gap-3">{apps.map((app) => <ApplicationRow key={app.id} app={app} userId={userId} />)}</ul>
            </>
          )}
        </TabsContent>
        <TabsContent value="saved" className="mt-5">
          {saved.isPending ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : saved.isError ? (
            <p role="alert" className="rounded-xl border p-4 text-sm">Your saved listings could not be loaded: {saved.error.message}</p>
          ) : saved.data.length === 0 ? (
            <div className="rounded-2xl border bg-card p-10 text-center">
              <p className="font-medium">No saved listings</p>
              <p className="mt-1 text-sm text-muted-foreground">Use the bookmark on any listing to keep it here.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {saved.data.map((row) => (row.opportunity ? <OpportunityCard key={row.id} item={row.opportunity} /> : null))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
