import { useRouterState } from "@tanstack/react-router";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { LEVEL_LABELS, MODE_LABELS, TYPE_LABELS } from "@/lib/format";
import { type ExploreSearch, type ListScope, type OpportunityListItem, isIndiaScope, isEarlyCareerScope, PAGE_SIZE } from "@/lib/opportunities";
import { OpportunityCard } from "./OpportunityCard";

type Patch = Partial<Record<keyof ExploreSearch, string | number | boolean | undefined>>;
const ANY = "any";

function FilterSelect(props: {
  id: string;
  label: string;
  value: string | undefined;
  options: Record<string, string>;
  anyLabel: string;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={props.id} className="text-xs text-muted-foreground">
        {props.label}
      </Label>
      <Select value={props.value ?? ANY} onValueChange={(v) => props.onChange(v === ANY ? undefined : v)}>
        <SelectTrigger id={props.id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{props.anyLabel}</SelectItem>
          {Object.entries(props.options).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Text filter that updates the URL shortly after typing stops. */
function DebouncedInput(props: { id: string; label: string; placeholder: string; value: string; onCommit: (v: string) => void }) {
  const [text, setText] = useState(props.value);
  useEffect(() => setText(props.value), [props.value]);
  const { onCommit, value } = props;
  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onCommit(text), 350);
    return () => clearTimeout(timer);
  }, [text, value, onCommit]);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={props.id} className="text-xs text-muted-foreground">
        {props.label}
      </Label>
      <Input id={props.id} value={text} placeholder={props.placeholder} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

export interface ExplorerData {
  items: OpportunityListItem[];
  total: number;
  page: number;
}

/** Filter panel and results grid. The route loads `data` for the filters in its URL. */
export function Explorer(props: { search: ExploreSearch; data: ExplorerData; scope?: ListScope; onChange: (patch: Patch) => void; onReset: () => void }) {
  const { search, data, scope = {}, onChange, onReset } = props;
  const [showFilters, setShowFilters] = useState(false);
  const isFetching = useRouterState({ select: (state) => state.isLoading });

  const typeOptions = scope.types
    ? Object.fromEntries(Object.entries(TYPE_LABELS).filter(([k]) => scope.types?.includes(k)))
    : TYPE_LABELS;
  const showType = Object.keys(typeOptions).length > 1;
  const { total, page } = data;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const indiaOnly = isIndiaScope(search);
  const earlyCareerOnly = isEarlyCareerScope(search);
  const hasFilters = Object.keys(search).some((key) => key !== "country" && key !== "career");
  const isFiltered = indiaOnly || earlyCareerOnly || hasFilters;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="min-w-0">
        <div className="mb-3 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="f-india">India only</Label>
            <Switch id="f-india" checked={indiaOnly} onCheckedChange={(checked) => onChange({ country: checked ? undefined : "all" })} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {indiaOnly ? "Showing locations stated in India. Turn off for worldwide results." : "Showing worldwide results, including unspecified locations."}
          </p>
        </div>
        <div className="mb-3 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="f-career">All career stages</Label>
            <Switch id="f-career" checked={!earlyCareerOnly} onCheckedChange={(checked) => onChange({ career: checked ? "all" : undefined })} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {earlyCareerOnly ? "Showing student and entry-level roles. Turn on for every stage, including unspecified." : "Showing all career stages, including experienced and unspecified."} Technical roles appear first.
          </p>
        </div>
        <Button variant="secondary" className="mb-3 w-full lg:hidden" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
          <SlidersHorizontal /> {showFilters ? "Hide filters" : "Show filters"}
        </Button>
        <form
          className={`${showFilters ? "grid" : "hidden"} gap-4 rounded-2xl border bg-card p-4 lg:sticky lg:top-24 lg:grid`}
          onSubmit={(e) => e.preventDefault()}
          aria-label="Filters"
        >
          <DebouncedInput id="f-q" label="Search" placeholder="Title, team or organizer" value={search.q ?? ""} onCommit={(q) => onChange({ q })} />
          <DebouncedInput id="f-where" label="Location or country" placeholder="e.g. India, London, Remote" value={search.where ?? ""} onCommit={(where) => onChange({ where })} />
          {showType ? (
            <FilterSelect id="f-type" label="Type" value={search.type} options={typeOptions} anyLabel="All types" onChange={(type) => onChange({ type })} />
          ) : null}
          <FilterSelect id="f-mode" label="Work mode" value={search.mode} options={{ remote: MODE_LABELS["remote"]!, hybrid: MODE_LABELS["hybrid"]!, onsite: MODE_LABELS["onsite"]! }} anyLabel="Any" onChange={(mode) => onChange({ mode })} />
          <FilterSelect id="f-level" label="Education level" value={search.level} options={LEVEL_LABELS} anyLabel="Any" onChange={(level) => onChange({ level })} />
          <FilterSelect id="f-paid" label="Pay" value={search.paid} options={{ yes: "Paid", no: "Unpaid" }} anyLabel="Any" onChange={(paid) => onChange({ paid })} />
          <FilterSelect id="f-due" label="Deadline" value={search.due} options={{ "7": "Closing within 7 days", "30": "Closing within 30 days", "90": "Closing within 90 days" }} anyLabel="Any time" onChange={(due) => onChange({ due })} />
          <FilterSelect id="f-sort" label="Sort by" value={search.sort} options={{ deadline: "Tech first, then deadline" }} anyLabel="Tech first, then newest" onChange={(sort) => onChange({ sort })} />
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="f-expired" className="text-sm">
              Include closed and expired
            </Label>
            <Switch id="f-expired" checked={search.expired ?? false} onCheckedChange={(expired) => onChange({ expired })} />
          </div>
          <p className="text-xs text-muted-foreground">
            Pay, education level and deadline only match listings whose source states them.
          </p>
          {hasFilters ? (
            <Button type="button" variant="ghost" onClick={onReset}>
              Clear filters
            </Button>
          ) : null}
        </form>
      </aside>

      <section className="min-w-0" aria-live="polite" aria-busy={isFetching}>
        {total === 0 ? (
          <div className="rounded-2xl border bg-card p-10 text-center">
            <SearchX className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-medium">{isFiltered ? "No listings match these filters" : "No verified listings here yet"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isFiltered
                ? "Try removing a filter, turning on All career stages, or turning off India only for worldwide results."
                : "Listings appear here once they are confirmed from an official source."}
            </p>
            {hasFilters ? (
              <Button className="mt-4" variant="secondary" onClick={onReset}>
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              {total.toLocaleString("en")} {total === 1 ? "listing" : "listings"}
            </p>
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
              {data.items.map((item) => (
                <OpportunityCard key={item.id} item={item} />
              ))}
            </div>
            {pages > 1 ? (
              <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Pages">
                <Button variant="secondary" disabled={page <= 1} onClick={() => onChange({ page: page - 1 })}>
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {pages}
                </span>
                <Button variant="secondary" disabled={page >= pages} onClick={() => onChange({ page: page + 1 })}>
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}

export function PageHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="container-page pb-8 pt-12 sm:pt-16">
      <p className="mb-3 inline-flex rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">{eyebrow}</p>
      <h1 className="max-w-3xl text-3xl font-medium sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">{intro}</p>
    </header>
  );
}
