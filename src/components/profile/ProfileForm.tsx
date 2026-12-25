import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { TYPE_OPTIONS } from "@/lib/format";
import { profileSchema, type ProfileValues, STUDENT_TYPES, toProfileRow } from "@/lib/profile";

type TextKey = Exclude<keyof ProfileValues, "interests" | "is_public" | "student_type">;

function initialValues(profile: Tables<"profiles"> | null | undefined, fallbackName: string): ProfileValues {
  return {
    display_name: profile?.display_name ?? fallbackName,
    student_type: (profile?.student_type ?? "") as ProfileValues["student_type"],
    institution: profile?.institution ?? "",
    degree: profile?.degree ?? "",
    field_of_study: profile?.field_of_study ?? "",
    graduation_year: profile?.graduation_year ? String(profile.graduation_year) : "",
    country: profile?.country ?? "",
    city: profile?.city ?? "",
    headline: profile?.headline ?? "",
    bio: profile?.bio ?? "",
    github_url: profile?.github_url ?? "",
    linkedin_url: profile?.linkedin_url ?? "",
    leetcode_url: profile?.leetcode_url ?? "",
    codeforces_url: profile?.codeforces_url ?? "",
    website_url: profile?.website_url ?? "",
    interests: profile?.interests ?? [],
    is_public: profile?.is_public ?? true,
  };
}

/**
 * Profile editor. `onboarding` shows only what is needed to personalise the dashboard
 * and marks the profile as onboarded when saved.
 */
export function ProfileForm(props: {
  userId: string;
  profile: Tables<"profiles"> | null | undefined;
  fallbackName: string;
  onboarding?: boolean;
  onSaved?: () => void;
}) {
  const { userId, onboarding = false } = props;
  const queryClient = useQueryClient();
  const [values, setValues] = useState(() => initialValues(props.profile, props.fallbackName));
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileValues, string>>>({});

  const save = useMutation({
    mutationFn: async (v: ProfileValues) => {
      const row = { ...toProfileRow(userId, v), ...(onboarding || !props.profile?.onboarded_at ? { onboarded_at: new Date().toISOString() } : {}) };
      const { error } = await supabase.from("profiles").upsert(row, { onConflict: "user_id" });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile saved");
      props.onSaved?.();
    },
    onError: (error) => toast.error(`Could not save your profile: ${error.message}`),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<keyof ProfileValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ProfileValues | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast.error("Please check the highlighted fields");
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  };

  const text = (key: TextKey, label: string, placeholder = "", type = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={`p-${key}`}>{label}</Label>
      <Input
        id={`p-${key}`}
        type={type}
        value={values[key]}
        placeholder={placeholder}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `p-${key}-error` : undefined}
        onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
      />
      {errors[key] ? (
        <p id={`p-${key}-error`} className="text-xs text-destructive">
          {errors[key]}
        </p>
      ) : null}
    </div>
  );

  const toggleInterest = (value: string) =>
    setValues((v) => ({
      ...v,
      interests: v.interests.includes(value) ? v.interests.filter((i) => i !== value) : [...v.interests, value],
    }));

  return (
    <form onSubmit={submit} className="grid gap-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {text("display_name", "Full name")}
        <div className="space-y-1.5">
          <Label htmlFor="p-student_type">I am a</Label>
          <Select value={values.student_type} onValueChange={(v) => setValues((prev) => ({ ...prev, student_type: v as ProfileValues["student_type"] }))}>
            <SelectTrigger id="p-student_type" className="w-full" aria-invalid={errors.student_type ? true : undefined}>
              <SelectValue placeholder="Choose one" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STUDENT_TYPES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.student_type ? <p className="text-xs text-destructive">{errors.student_type}</p> : null}
        </div>
        {text("institution", "College or university")}
        {text("degree", "Degree", "e.g. B.Tech, MSc, PhD")}
        {text("field_of_study", "Field of study", "e.g. Computer Science")}
        {text("graduation_year", "Graduation year", "e.g. 2027")}
        {text("country", "Country")}
        {text("city", "City")}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">What are you looking for?</legend>
        <div className="flex flex-wrap gap-2">
          {TYPE_OPTIONS.map((option) => {
            const active = values.interests.includes(option.value);
            return (
              <Button key={option.value} type="button" size="sm" variant={active ? "default" : "secondary"} className="rounded-full" aria-pressed={active} onClick={() => toggleInterest(option.value)}>
                {option.label}
              </Button>
            );
          })}
        </div>
      </fieldset>

      {onboarding ? null : (
        <>
          <div className="grid gap-4">
            {text("headline", "Headline", "e.g. Final-year CS student interested in ML")}
            <div className="space-y-1.5">
              <Label htmlFor="p-bio">About</Label>
              <Textarea id="p-bio" rows={4} value={values.bio} onChange={(e) => setValues((v) => ({ ...v, bio: e.target.value }))} />
              {errors.bio ? <p className="text-xs text-destructive">{errors.bio}</p> : null}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("github_url", "GitHub", "https://github.com/you", "url")}
            {text("linkedin_url", "LinkedIn", "https://www.linkedin.com/in/you", "url")}
            {text("leetcode_url", "LeetCode", "https://leetcode.com/u/you", "url")}
            {text("codeforces_url", "Codeforces", "https://codeforces.com/profile/you", "url")}
            {text("website_url", "Portfolio site", "https://", "url")}
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
            <div>
              <Label htmlFor="p-public">Show my profile to other members</Label>
              <p className="text-xs text-muted-foreground">Turn off to keep your profile visible only to you.</p>
            </div>
            <Switch id="p-public" checked={values.is_public} onCheckedChange={(is_public) => setValues((v) => ({ ...v, is_public }))} />
          </div>
        </>
      )}

      <div>
        <Button type="submit" size="lg" disabled={save.isPending}>
          {save.isPending ? "Saving…" : onboarding ? "Finish setup" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
