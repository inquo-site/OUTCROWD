import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/use-account";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Set up your profile — Launchpath" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const { session } = Route.useRouteContext();
  const navigate = useNavigate();
  const profile = useProfile();
  return (
    <div className="container-page max-w-2xl py-12">
      <h1 className="text-3xl font-medium">Tell us where you are in your journey</h1>
      <p className="mt-2 text-sm text-muted-foreground">We use this to show the right opportunities on your dashboard. You can change it any time.</p>
      <div className="panel mt-8 p-6">
        {profile.isPending ? (
          <Skeleton className="h-96" />
        ) : profile.isError ? (
          <p role="alert" className="text-sm">Your profile could not be loaded: {profile.error.message}</p>
        ) : (
          <ProfileForm
            userId={session.user.id}
            profile={profile.data}
            fallbackName={session.user.name ?? ""}
            onboarding
            onSaved={() => void navigate({ to: "/dashboard" })}
          />
        )}
      </div>
    </div>
  );
}
