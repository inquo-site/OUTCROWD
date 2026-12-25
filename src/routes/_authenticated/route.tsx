import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// Gate for every signed-in page. It protects the screens only: data is protected by
// the database access rules and by the checks inside each server function.
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/login" });
    return { session: context.session };
  },
  component: () => <Outlet />,
});
