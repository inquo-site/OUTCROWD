import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/use-account";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Your profile — Launchpath" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Skills({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const skills = useQuery({
    queryKey: ["skills", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_skills").select("id, name").eq("user_id", userId).order("name");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["skills", userId] });
  const add = useMutation({
    mutationFn: async (skill: string) => {
      const { error } = await supabase.from("user_skills").upsert({ user_id: userId, name: skill }, { onConflict: "user_id,name", ignoreDuplicates: true });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      setName("");
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_skills").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });

  return (
    <section className="panel p-6">
      <h2 className="text-lg font-medium">Skills</h2>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const skill = name.trim().slice(0, 40);
          if (skill.length >= 1) add.mutate(skill);
        }}
      >
        <Label htmlFor="skill-name" className="sr-only">Add a skill</Label>
        <Input id="skill-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Python, React, SQL" maxLength={40} />
        <Button type="submit" variant="secondary" disabled={add.isPending || name.trim() === ""}>Add</Button>
      </form>
      {skills.isError ? <p role="alert" className="mt-3 text-sm">Skills could not be loaded.</p> : null}
      {skills.data && skills.data.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No skills added yet.</p> : null}
      <ul className="mt-4 flex flex-wrap gap-2">
        {skills.data?.map((skill) => (
          <li key={skill.id}>
            <Badge variant="secondary" className="gap-1 py-1 pl-3 pr-1 text-sm font-normal">
              {skill.name}
              <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remove ${skill.name}`} onClick={() => remove.mutate(skill.id)}>
                <X />
              </Button>
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Education({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const blank = { institution: "", degree: "", field_of_study: "", start_year: "", end_year: "" };
  const [form, setForm] = useState(blank);
  const rows = useQuery({
    queryKey: ["education", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("education").select("*").eq("user_id", userId).order("end_year", { ascending: false, nullsFirst: true });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["education", userId] });
  const year = (v: string) => (/^\d{4}$/.test(v.trim()) ? Number(v) : null);
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("education").insert({
        user_id: userId,
        institution: form.institution.trim().slice(0, 120),
        degree: form.degree.trim().slice(0, 80) || null,
        field_of_study: form.field_of_study.trim().slice(0, 80) || null,
        start_year: year(form.start_year),
        end_year: year(form.end_year),
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      setForm(blank);
      await refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("education").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
    onError: (error) => toast.error(error.message),
  });
  const field = (key: keyof typeof blank, label: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={`edu-${key}`}>{label}</Label>
      <Input id={`edu-${key}`} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </div>
  );

  return (
    <section className="panel p-6">
      <h2 className="text-lg font-medium">Education history</h2>
      {rows.isError ? <p role="alert" className="mt-3 text-sm">Education could not be loaded.</p> : null}
      {rows.data && rows.data.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing added yet.</p> : null}
      <ul className="mt-4 grid gap-2">
        {rows.data?.map((row) => (
          <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{row.institution}</p>
              <p className="truncate text-xs text-muted-foreground">
                {[row.degree, row.field_of_study, [row.start_year, row.end_year].filter(Boolean).join(" – ")].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Button variant="ghost" size="icon" aria-label={`Remove ${row.institution}`} onClick={() => remove.mutate(row.id)}>
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="mt-5 grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.institution.trim().length >= 2) add.mutate();
          else toast.error("Enter the institution name");
        }}
      >
        {field("institution", "Institution")}
        {field("degree", "Degree")}
        {field("field_of_study", "Field of study")}
        <div className="grid grid-cols-2 gap-3">
          {field("start_year", "Start year")}
          {field("end_year", "End year")}
        </div>
        <div>
          <Button type="submit" variant="secondary" disabled={add.isPending}>Add education</Button>
        </div>
      </form>
    </section>
  );
}

function Page() {
  const { session } = Route.useRouteContext();
  const profile = useProfile();
  const userId = session.user.id;
  return (
    <div className="container-page max-w-3xl space-y-6 py-12">
      <div>
        <h1 className="text-3xl font-medium">Your profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your education, skills and coding profiles in one place.</p>
      </div>
      <section className="panel p-6">
        {profile.isPending ? (
          <Skeleton className="h-96" />
        ) : profile.isError ? (
          <p role="alert" className="text-sm">Your profile could not be loaded: {profile.error.message}</p>
        ) : (
          <ProfileForm userId={userId} profile={profile.data} fallbackName={session.user.name ?? ""} />
        )}
      </section>
      <Skills userId={userId} />
      <Education userId={userId} />
    </div>
  );
}
