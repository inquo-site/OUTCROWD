import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRoles } from "@/hooks/use-account";
import { supabase } from "@/integrations/supabase/client";
import { LEVEL_LABELS, timeAgo, TYPE_LABELS } from "@/lib/format";
import { syncSourceNow } from "@/lib/ingest.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Launchpath" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

const httpsUrl = z.string().trim().url().startsWith("https://", "Links must start with https://");
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function useCompanies() {
  return useQuery({
    queryKey: ["admin-companies"],
    queryFn: async () => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name").limit(1000);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
}

function Sources() {
  const queryClient = useQueryClient();
  const sync = useServerFn(syncSourceNow);
  const [running, setRunning] = useState<string | null>(null);
  const sources = useQuery({
    queryKey: ["admin-sources"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunity_sources")
        .select("id, label, kind, last_synced_at, last_status, last_error, last_count")
        .neq("kind", "manual")
        .order("label");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const run = useMutation({
    mutationFn: async (ids: string[]) => {
      let failed = 0;
      for (const id of ids) {
        setRunning(id);
        try {
          const result = await sync({ data: { sourceId: id } });
          if (!result.ok) failed += 1;
        } catch {
          failed += 1;
        }
        await queryClient.invalidateQueries({ queryKey: ["admin-sources"] });
      }
      return { total: ids.length, failed };
    },
    onSuccess: async ({ total, failed }) => {
      await queryClient.invalidateQueries();
      if (failed > 0) toast.error(`${failed} of ${total} sources could not be refreshed`);
      else toast.success(total === 1 ? "Source refreshed" : `${total} sources refreshed`);
    },
    onSettled: () => setRunning(null),
  });

  if (sources.isPending) return <Skeleton className="h-64 rounded-2xl" />;
  if (sources.isError) return <p role="alert" className="text-sm">Sources could not be loaded: {sources.error.message}</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Each source is a company's own public job board. Refreshing re-reads it, adds new listings and marks removed ones as expired.
        </p>
        <Button disabled={run.isPending} onClick={() => run.mutate(sources.data.map((s) => s.id))}>
          <RefreshCw className={run.isPending ? "animate-spin" : ""} /> Refresh all
        </Button>
      </div>
      <ul className="grid gap-2">
        {sources.data.map((source) => (
          <li key={source.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{source.label}</p>
              <p className="truncate text-xs text-muted-foreground">
                {source.last_synced_at ? `Checked ${timeAgo(source.last_synced_at)}` : "Never checked"}
                {source.last_count !== null ? ` · ${source.last_count} listings` : ""}
                {source.last_status === "error" ? ` · ${source.last_error ?? "failed"}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {source.last_status === "error" ? <Badge variant="destructive">Error</Badge> : null}
              <Button variant="secondary" size="sm" disabled={run.isPending} onClick={() => run.mutate([source.id])}>
                {running === source.id ? "Refreshing…" : "Refresh"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddCompany() {
  const queryClient = useQueryClient();
  const blank = { name: "", website_url: "", careers_url: "", students_url: "", description: "" };
  const [form, setForm] = useState(blank);
  const add = useMutation({
    mutationFn: async () => {
      const parsed = z
        .object({
          name: z.string().trim().min(2, "Enter the company name").max(80),
          website_url: httpsUrl,
          careers_url: httpsUrl,
          students_url: httpsUrl.or(z.literal("")),
          description: z.string().trim().max(600),
        })
        .safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the form");
      const v = parsed.data;
      const { error } = await supabase.from("companies").insert({
        name: v.name,
        slug: slugify(v.name),
        website_url: v.website_url,
        careers_url: v.careers_url,
        students_url: v.students_url || null,
        description: v.description || null,
      });
      if (error) throw new Error(error.code === "23505" ? "This company is already listed" : error.message);
    },
    onSuccess: async () => {
      setForm(blank);
      await queryClient.invalidateQueries();
      toast.success("Company added");
    },
    onError: (error) => toast.error(error.message),
  });
  const field = (key: keyof typeof blank, label: string, placeholder = "") => (
    <div className="space-y-1.5">
      <Label htmlFor={`c-${key}`}>{label}</Label>
      <Input id={`c-${key}`} value={form[key]} placeholder={placeholder} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </div>
  );
  return (
    <form className="grid max-w-2xl gap-4" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
      <p className="text-sm text-muted-foreground">Only add links you have opened and confirmed on the company's own site.</p>
      {field("name", "Company name")}
      {field("website_url", "Website", "https://")}
      {field("careers_url", "Official careers page", "https://")}
      {field("students_url", "Student programs page (optional)", "https://")}
      <div className="space-y-1.5">
        <Label htmlFor="c-description">Short description (optional)</Label>
        <Textarea id="c-description" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div><Button type="submit" disabled={add.isPending}>{add.isPending ? "Adding…" : "Add company"}</Button></div>
    </form>
  );
}

function AddListing({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const companies = useCompanies();
  const blank = { type: "hackathon", title: "", company_id: "none", organizer: "", apply_url: "", location: "", country: "", work_mode: "unspecified", is_paid: "unknown", level: "any", deadline: "", prize: "", description: "" };
  const [form, setForm] = useState(blank);
  const add = useMutation({
    mutationFn: async () => {
      const parsed = z
        .object({
          title: z.string().trim().min(4, "Enter the title").max(160),
          apply_url: httpsUrl,
          organizer: z.string().trim().max(120),
          description: z.string().trim().max(8000),
        })
        .safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the form");
      if (form.company_id === "none" && parsed.data.organizer === "") throw new Error("Choose a company or enter the organizer");
      const { error } = await supabase.from("opportunities").insert({
        type: form.type,
        title: parsed.data.title,
        company_id: form.company_id === "none" ? null : form.company_id,
        organizer: parsed.data.organizer || null,
        apply_url: parsed.data.apply_url,
        source_url: parsed.data.apply_url,
        location: form.location.trim() || null,
        country: form.country.trim() || null,
        work_mode: form.work_mode,
        is_paid: form.is_paid === "unknown" ? null : form.is_paid === "yes",
        education_levels: form.level === "any" ? [] : [form.level],
        deadline: form.deadline ? new Date(`${form.deadline}T23:59:59`).toISOString() : null,
        prize: form.prize.trim() || null,
        description: parsed.data.description || null,
        created_by: userId,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      setForm(blank);
      await queryClient.invalidateQueries();
      toast.success("Listing published");
    },
    onError: (error) => toast.error(error.message),
  });
  const set = (key: keyof typeof blank) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const field = (key: keyof typeof blank, label: string, placeholder = "", type = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={`l-${key}`}>{label}</Label>
      <Input id={`l-${key}`} type={type} value={form[key]} placeholder={placeholder} onChange={(e) => set(key)(e.target.value)} />
    </div>
  );
  const select = (key: keyof typeof blank, label: string, options: Record<string, string>) => (
    <div className="space-y-1.5">
      <Label htmlFor={`l-${key}`}>{label}</Label>
      <Select value={form[key]} onValueChange={set(key)}>
        <SelectTrigger id={`l-${key}`} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
  return (
    <form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
      <p className="text-sm text-muted-foreground sm:col-span-2">
        For hackathons, scholarships and programs that have no feed. Copy details only from the organizer's official page and leave unknown fields empty.
      </p>
      {select("type", "Type", TYPE_LABELS)}
      {field("title", "Title")}
      {select("company_id", "Company", { none: "No company (use organizer)", ...Object.fromEntries((companies.data ?? []).map((c) => [c.id, c.name])) })}
      {field("organizer", "Organizer (if not a listed company)")}
      <div className="sm:col-span-2">{field("apply_url", "Official page link", "https://")}</div>
      {field("location", "Location")}
      {field("country", "Country")}
      {select("work_mode", "Mode", { unspecified: "Not specified", remote: "Remote / online", hybrid: "Hybrid", onsite: "On-site / in person" })}
      {select("is_paid", "Pay", { unknown: "Not specified", yes: "Paid", no: "Unpaid" })}
      {select("level", "Education level", { any: "Not specified", ...LEVEL_LABELS })}
      {field("deadline", "Application deadline", "", "date")}
      <div className="sm:col-span-2">{field("prize", "Prize (optional)")}</div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="l-description">Description</Label>
        <Textarea id="l-description" rows={5} value={form.description} onChange={(e) => set("description")(e.target.value)} />
      </div>
      <div><Button type="submit" disabled={add.isPending}>{add.isPending ? "Publishing…" : "Publish listing"}</Button></div>
    </form>
  );
}

function Moderate() {
  const queryClient = useQueryClient();
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const results = useQuery({
    queryKey: ["admin-listings", query],
    enabled: query.length >= 2,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("id, title, status, is_hidden, company:companies(name)")
        .ilike("title", `%${query.replace(/[%,()*\\]/g, " ")}%`)
        .order("posted_at", { ascending: false, nullsFirst: false })
        .limit(30);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const update = useMutation({
    mutationFn: async (input: { id: string; patch: { is_hidden?: boolean; status?: string } }) => {
      const { error } = await supabase.from("opportunities").update(input.patch).eq("id", input.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Listing updated");
    },
    onError: (error) => toast.error(error.message),
  });
  return (
    <div className="space-y-4">
      <form className="flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); setQuery(term.trim()); }}>
        <Label htmlFor="mod-search" className="sr-only">Find a listing by title</Label>
        <Input id="mod-search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Find a listing by title" />
        <Button type="submit" variant="secondary">Search</Button>
      </form>
      {query.length < 2 ? <p className="text-sm text-muted-foreground">Search for a listing to hide it or mark it closed.</p> : null}
      {results.isFetching ? <Skeleton className="h-24 rounded-2xl" /> : null}
      {results.isError ? <p role="alert" className="text-sm">Search failed: {results.error.message}</p> : null}
      {results.data && results.data.length === 0 ? <p className="text-sm text-muted-foreground">No listing matches “{query}”.</p> : null}
      <ul className="grid gap-2">
        {results.data?.map((row) => (
          <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4">
            <div className="min-w-0">
              <Link to="/opportunities/$id" params={{ id: row.id }} className="block truncate text-sm font-medium hover:underline">{row.title}</Link>
              <p className="truncate text-xs text-muted-foreground">{row.company?.name ?? "No company"} · {row.status}{row.is_hidden ? " · hidden" : ""}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {row.status === "open" ? (
                <Button size="sm" variant="secondary" disabled={update.isPending} onClick={() => update.mutate({ id: row.id, patch: { status: "closed" } })}>Mark closed</Button>
              ) : null}
              <Button size="sm" variant={row.is_hidden ? "default" : "secondary"} disabled={update.isPending} onClick={() => update.mutate({ id: row.id, patch: { is_hidden: !row.is_hidden } })}>
                {row.is_hidden ? "Unhide" : "Hide"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Page() {
  const { session } = Route.useRouteContext();
  const roles = useRoles();
  if (roles.isPending) return <div className="container-page py-12"><Skeleton className="h-64 rounded-2xl" /></div>;
  if (roles.isError || !roles.data.includes("admin")) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-medium">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your account does not have access to this page.</p>
        <Button asChild className="mt-6" variant="secondary"><Link to="/dashboard">Back to dashboard</Link></Button>
      </div>
    );
  }
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-medium sm:text-4xl">Admin</h1>
      <p className="mt-2 text-sm text-muted-foreground">Manage sources, companies and listings.</p>
      <Tabs defaultValue="sources" className="mt-8">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="sources">Sources</TabsTrigger>
          <TabsTrigger value="listing">Add listing</TabsTrigger>
          <TabsTrigger value="company">Add company</TabsTrigger>
          <TabsTrigger value="moderate">Moderate</TabsTrigger>
        </TabsList>
        <TabsContent value="sources" className="mt-5"><Sources /></TabsContent>
        <TabsContent value="listing" className="mt-5"><AddListing userId={session.user.id} /></TabsContent>
        <TabsContent value="company" className="mt-5"><AddCompany /></TabsContent>
        <TabsContent value="moderate" className="mt-5"><Moderate /></TabsContent>
      </Tabs>
    </div>
  );
}
