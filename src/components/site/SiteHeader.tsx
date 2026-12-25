import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useRoles } from "@/hooks/use-account";
import { lovable } from "@/integrations/lovable-client";
import { ManageAccount, SignIn, SignOut, SignUp } from "./AuthControls";
import { Logo } from "./Logo";

const NAV = [
  { to: "/opportunities", label: "Explore" },
  { to: "/internships", label: "Internships" },
  { to: "/jobs", label: "Jobs" },
  { to: "/hackathons", label: "Hackathons" },
  { to: "/companies", label: "Companies" },
] as const;

const linkClass =
  "rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground";

export function SiteHeader() {
  const { data: session } = lovable.auth.useSession();
  const { data: roles } = useRoles();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const isStaff = roles?.includes("admin") ?? false;
  const label = user?.name ?? user?.email ?? "Account";

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 rounded-2xl border bg-card/85 pl-4 pr-2 backdrop-blur-md">
        <Logo />
        <nav className="hidden items-center lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu">
                    <Avatar className="size-8">
                      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                      <AvatarFallback>{label.slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="truncate">{label}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/tracker">Application tracker</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile">Profile</Link>
                  </DropdownMenuItem>
                  {isStaff ? (
                    <DropdownMenuItem asChild>
                      <Link to="/admin">Admin</Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <ManageAccount>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Manage account</DropdownMenuItem>
                  </ManageAccount>
                  <SignOut>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Sign out</DropdownMenuItem>
                  </SignOut>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <SignIn>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                  Sign in
                </Button>
              </SignIn>
              <SignUp>
                <Button size="sm" className="rounded-lg">
                  Join free
                </Button>
              </SignUp>
            </>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="px-4 pt-4">Menu</SheetTitle>
              <nav className="flex flex-col gap-1 p-4" aria-label="Mobile">
                {NAV.map((item) => (
                  <Link key={item.to} to={item.to} className={linkClass} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                ))}
                {user ? (
                  <>
                    <Link to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>
                      Dashboard
                    </Link>
                    <Link to="/tracker" className={linkClass} onClick={() => setOpen(false)}>
                      Application tracker
                    </Link>
                  </>
                ) : (
                  <SignIn>
                    <Button variant="secondary" className="mt-3">
                      Sign in
                    </Button>
                  </SignIn>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
