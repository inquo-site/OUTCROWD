import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { SignIn, SignUp } from "@/components/site/AuthControls";
import { LogoMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ error: z.string().optional(), error_description: z.string().optional() }),
  beforeLoad: ({ context }) => {
    if (context.session) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Sign in — Launchpath" },
      { name: "description", content: "Sign in or create a free Launchpath account to save listings and track applications." },
      { property: "og:title", content: "Sign in — Launchpath" },
      { property: "og:description", content: "Save listings and track your applications on Launchpath." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { error, error_description: description } = Route.useSearch();
  return (
    <div className="relative">
      <div className="beam pointer-events-none absolute inset-x-0 top-0 h-80" aria-hidden="true" />
      <div className="container-page relative grid min-h-[70vh] place-items-center py-16">
        <div className="panel w-full max-w-md p-8 text-center">
          <LogoMark className="mx-auto size-10" />
          <h1 className="mt-5 text-2xl font-medium">Welcome to Launchpath</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to save listings, track applications and build your student profile.
          </p>
          {error ? (
            <p role="alert" className="mt-5 rounded-xl border border-destructive/40 p-3 text-sm">
              Sign-in did not complete.{" "}
              {error === "access_denied" && !description ? "Access to this account is limited." : (description ?? "Please try again.")}
            </p>
          ) : null}
          <div className="mt-6 grid gap-2">
            <SignIn>
              <Button size="lg">{error ? "Try signing in again" : "Sign in"}</Button>
            </SignIn>
            <SignUp>
              <Button size="lg" variant="secondary">
                Create account
              </Button>
            </SignUp>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Use an email code or your Google account on the next screen.</p>
        </div>
      </div>
    </div>
  );
}
