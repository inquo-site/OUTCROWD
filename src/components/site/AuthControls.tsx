import { ManageAccountButton, SignInButton, SignOutButton, SignUpButton } from "@lovable.dev/lovable-auth-js";
import { useRouter } from "@tanstack/react-router";
import type { AuthButtonChild } from "@lovable.dev/lovable-auth-js";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable-client";

const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");

/** Wraps the app's own button so a click opens the hosted sign-in page. */
export function SignIn({ children, to = "/dashboard" }: { children: AuthButtonChild; to?: string }) {
  const router = useRouter();
  return (
    <SignInButton
      client={lovable.auth}
      callbackURL={to}
      errorCallbackURL="/login"
      locale="en"
      onSignedIn={() => {
        void router.invalidate();
      }}
      onError={(error: unknown) => toast.error(message(error))}
    >
      {children}
    </SignInButton>
  );
}

export function SignUp({ children }: { children: AuthButtonChild }) {
  const router = useRouter();
  return (
    <SignUpButton
      client={lovable.auth}
      callbackURL="/dashboard"
      errorCallbackURL="/login"
      locale="en"
      onSignedIn={() => {
        void router.invalidate();
      }}
      onError={(error: unknown) => toast.error(message(error))}
    >
      {children}
    </SignUpButton>
  );
}

export function SignOut({ children }: { children: AuthButtonChild }) {
  const router = useRouter();
  return (
    <SignOutButton
      client={lovable.auth}
      callbackURL="/"
      onSignedOut={() => {
        void router.invalidate();
      }}
      onError={(error: unknown) => toast.error(message(error))}
    >
      {children}
    </SignOutButton>
  );
}

export function ManageAccount({ children }: { children: AuthButtonChild }) {
  return (
    <ManageAccountButton client={lovable.auth} locale="en" onError={(error: unknown) => toast.error(message(error))}>
      {children}
    </ManageAccountButton>
  );
}
