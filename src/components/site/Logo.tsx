import { Link } from "@tanstack/react-router";

/** Launchpath brand mark: an upward path with a launch point. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M14 50 L32 12 L50 50"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="45" r="5" fill="currentColor" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-foreground" aria-label="Launchpath home">
      <LogoMark />
      <span className="text-base font-medium tracking-tight">Launchpath</span>
    </Link>
  );
}
