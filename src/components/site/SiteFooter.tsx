import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="container-page flex flex-col gap-8 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Every listing links to its official source and shows when it was last verified. Nothing is invented.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
          <Link to="/opportunities" className="hover:text-foreground">Explore</Link>
          <Link to="/companies" className="hover:text-foreground">Companies</Link>
          <Link to="/internships" className="hover:text-foreground">Internships</Link>
          <Link to="/hackathons" className="hover:text-foreground">Hackathons</Link>
          <Link to="/jobs" className="hover:text-foreground">Jobs</Link>
          <Link to="/login" className="hover:text-foreground">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
