import { format, formatDistanceToNowStrict } from "date-fns";

export const TYPE_LABELS: Record<string, string> = {
  internship: "Internship",
  job: "Job",
  graduate_program: "Graduate program",
  hackathon: "Hackathon",
  competition: "Competition",
  scholarship: "Scholarship",
  fellowship: "Fellowship",
  research: "Research",
  student_program: "Student program",
  event: "Event",
};
export const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }));

export const MODE_LABELS: Record<string, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
  unspecified: "Not specified",
};

export const LEVEL_LABELS: Record<string, string> = {
  undergraduate: "Undergraduate",
  postgraduate: "Postgraduate",
  fresh_graduate: "Fresh graduate",
  researcher: "Research student",
};

export const STAGE_LABELS: Record<string, string> = {
  planned: "Planning to apply",
  applied: "Applied",
  assessment: "Assessment",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Not specified";
  return format(new Date(value), "d MMM yyyy");
}

export function timeAgo(value: string | null | undefined): string {
  if (!value) return "never";
  return `${formatDistanceToNowStrict(new Date(value))} ago`;
}

/** What a visitor should see as the listing's state right now. */
export function displayStatus(o: { status: string; deadline: string | null }): "open" | "closed" | "expired" {
  if (o.status === "expired") return "expired";
  if (o.status === "closed") return "closed";
  if (o.deadline && new Date(o.deadline).getTime() < Date.now()) return "closed";
  return "open";
}
