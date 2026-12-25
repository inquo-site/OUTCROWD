import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "Use a full link starting with https://");

export const CURRENT_YEAR = new Date().getFullYear();

/** Validation for everything a member can edit on their own profile. */
export const profileSchema = z.object({
  display_name: z.string().trim().min(2, "Enter your name").max(80),
  student_type: z.enum(["undergraduate", "postgraduate", "fresh_graduate", "researcher", "recruiter", "mentor", "other"], {
    message: "Choose what describes you",
  }),
  institution: z.string().trim().max(120),
  degree: z.string().trim().max(80),
  field_of_study: z.string().trim().max(80),
  graduation_year: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1980 && Number(v) <= CURRENT_YEAR + 10), "Enter a valid year"),
  country: z.string().trim().max(60),
  city: z.string().trim().max(60),
  headline: z.string().trim().max(120),
  bio: z.string().trim().max(1000),
  github_url: optionalUrl,
  linkedin_url: optionalUrl,
  leetcode_url: optionalUrl,
  codeforces_url: optionalUrl,
  website_url: optionalUrl,
  interests: z.array(z.string()).max(10),
  is_public: z.boolean(),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const STUDENT_TYPES: Record<string, string> = {
  undergraduate: "Undergraduate student",
  postgraduate: "Postgraduate student",
  fresh_graduate: "Fresh graduate",
  researcher: "Research student",
  recruiter: "Recruiter",
  mentor: "Mentor",
  other: "Something else",
};

const empty = (v: string) => (v.trim() === "" ? null : v.trim());

/** Database row for a validated profile form. */
export function toProfileRow(userId: string, v: ProfileValues) {
  return {
    user_id: userId,
    display_name: v.display_name,
    student_type: v.student_type,
    institution: empty(v.institution),
    degree: empty(v.degree),
    field_of_study: empty(v.field_of_study),
    graduation_year: v.graduation_year === "" ? null : Number(v.graduation_year),
    country: empty(v.country),
    city: empty(v.city),
    headline: empty(v.headline),
    bio: empty(v.bio),
    github_url: empty(v.github_url),
    linkedin_url: empty(v.linkedin_url),
    leetcode_url: empty(v.leetcode_url),
    codeforces_url: empty(v.codeforces_url),
    website_url: empty(v.website_url),
    interests: v.interests,
    is_public: v.is_public,
  };
}
