import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { COMPANY_PAGES, LEGAL_PAGES, RESOURCE_PAGES, SOCIAL_LINKS } from "./InformationPage";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-surface/40">
      <div className="container-page py-12 sm:py-16">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b pb-10 sm:flex-row sm:items-end">
          <div className="max-w-md space-y-4">
            <Logo />
            <p className="text-sm leading-6 text-muted-foreground">Your next step starts with a source you can trust. Discover opportunities, save what matters and keep moving forward.</p>
          </div>
          <Link to="/opportunities" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">Explore opportunities <ArrowUpRight className="size-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          <nav aria-label="Company" className="min-w-0">
            <h2 className="mb-4 text-sm font-medium"><Link to="/company" className="hover:text-primary">Company</Link></h2>
            <ul className="grid gap-3">{COMPANY_PAGES.map((item) => <li key={item.to}><Link to={item.to} className="text-sm text-muted-foreground hover:text-foreground">{item.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Resources" className="min-w-0">
            <h2 className="mb-4 text-sm font-medium"><Link to="/resources" className="hover:text-primary">Resources</Link></h2>
            <ul className="grid gap-3">{RESOURCE_PAGES.map((item) => <li key={item.to}><Link to={item.to} className="text-sm text-muted-foreground hover:text-foreground">{item.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Legal" className="min-w-0">
            <h2 className="mb-4 text-sm font-medium">Legal</h2>
            <ul className="grid gap-3">{LEGAL_PAGES.map((item) => <li key={item.to}><Link to={item.to} className="text-sm text-muted-foreground hover:text-foreground">{item.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Connect With Us" className="min-w-0">
            <h2 className="mb-4 text-sm font-medium">Connect With Us</h2>
            <ul className="grid gap-3">{SOCIAL_LINKS.map((item) => <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{item.label}<ArrowUpRight className="size-3" /></a></li>)}
              <li><span className="text-sm text-muted-foreground">X (Twitter)</span><span className="mt-1 block text-xs text-muted-foreground">Link not provided yet</span></li>
              <li><a href="https://tier2x.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">tier2x.in <ArrowUpRight className="size-3" /></a></li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">Connect through Suman Kumar's personal profiles.</p>
          </nav>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">© {new Date().getUTCFullYear()} Launchpath. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">Official sources. No invented opportunities.</p>
        </div>
      </div>
    </footer>
  );
}
