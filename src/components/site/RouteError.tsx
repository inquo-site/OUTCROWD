import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

/** Shared error and not-found panel for routes with a loader. Without `error` it reads as not found. */
export function RouteError(props: Partial<ErrorComponentProps>) {
  const router = useRouter();
  const failed = props.error !== undefined;
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-medium">{failed ? "This page didn't load" : "We couldn't find that page"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {failed ? "Something went wrong while loading. Please try again." : "It may have been removed or the link is wrong."}
      </p>
      <div className="mt-6 flex justify-center gap-2">
        {failed ? (
          <Button
            onClick={() => {
              void router.invalidate();
              props.reset?.();
            }}
          >
            Try again
          </Button>
        ) : null}
        <Button asChild variant="secondary">
          <Link to="/opportunities">Browse opportunities</Link>
        </Button>
      </div>
    </div>
  );
}
