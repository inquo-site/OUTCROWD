import { describe, expect, it } from "vitest";
import { classifyTitle, deriveCareerStage, isTechRole, deriveCountry, duplicateKey, htmlToText, isStale, normalizeWorkMode } from "@/lib/classify";

describe("listing ingestion rules", () => {
  it("derives India from Indian city names and their aliases", () => {
    for (const city of ["Bengaluru", "Bangalore", "Gurugram", "Gurgaon", "Mumbai", "Pune", "Chennai", "Kolkata", "Hyderabad", "Noida", "New Delhi", "Kochi"]) {
      expect(deriveCountry(city)).toBe("India");
    }
  });

  it("recognizes Remote - India without assuming all remote roles are Indian", () => {
    expect(deriveCountry("Remote - India")).toBe("India");
    expect(deriveCountry("Remote - US")).toBe("United States");
    expect(deriveCountry("Remote")).toBeNull();
  });

  it("keeps all stated countries in multi-location strings without duplicates", () => {
    expect(deriveCountry("Bengaluru; Gurugram")).toBe("India");
    expect(deriveCountry("London, United Kingdom; Bengaluru, India; Mumbai, India")).toBe("India | United Kingdom");
    expect(deriveCountry("Remote, Canada | Remote, United States")).toBe("Canada | United States");
    expect(deriveCountry("Belfast, Northern Ireland")).toBe("United Kingdom");
    expect(deriveCountry("Pune / Singapore")).toBe("India | Singapore");
  });

  it("leaves unknown locations empty and avoids partial-word and conflicting-city matches", () => {
    for (const value of [null, undefined, "", "Worldwide", "APAC", "EMEA", "Indianapolis", "Indiana", "San Francisco, CA"]) expect(deriveCountry(value)).toBeNull();
    expect(deriveCountry("Hyderabad, Pakistan")).toBe("Pakistan");
    expect(deriveCountry("Delhi, United States")).toBe("United States");
  });

  it("classifies titles by what the official title says", () => {
    expect(classifyTitle("Software Engineer Intern (Summer 2027)")).toBe("internship");
    expect(classifyTitle("Research Intern, Machine Learning")).toBe("internship");
    expect(classifyTitle("Software Engineer, New Grad")).toBe("graduate_program");
    expect(classifyTitle("AI Safety Fellowship")).toBe("fellowship");
    expect(classifyTitle("Research Engineer")).toBe("research");
    expect(classifyTitle("Account Executive, Internal Tools")).toBe("job");
  });

  it("never invents a work mode the source did not state", () => {
    expect(normalizeWorkMode("Hybrid")).toBe("hybrid");
    expect(normalizeWorkMode("on-site")).toBe("onsite");
    expect(normalizeWorkMode(null, "Remote - US")).toBe("remote");
    expect(normalizeWorkMode(null, "San Francisco, CA")).toBe("unspecified");
  });

  it("treats listings missing from the latest feed as stale", () => {
    expect(isStale("2026-12-24T00:00:00Z", "2026-12-25T00:00:00Z")).toBe(true);
    expect(isStale("2026-12-25T00:00:01Z", "2026-12-25T00:00:00Z")).toBe(false);
  });

  it("spots duplicate postings of the same role and place", () => {
    expect(duplicateKey("  Data  Analyst ", "London")).toBe(duplicateKey("data analyst", "london "));
    expect(duplicateKey("Data Analyst", "London")).not.toBe(duplicateKey("Data Analyst", "Paris"));
  });

  it("strips markup from source descriptions", () => {
    expect(htmlToText("&lt;p&gt;Hello &amp;amp; welcome&lt;/p&gt;&lt;ul&gt;&lt;li&gt;One&lt;/li&gt;&lt;/ul&gt;")).toBe(
      "Hello & welcome\n\n• One",
    );
    expect(htmlToText("<script>alert(1)</script><p>Safe</p>")).toBe("Safe");
  });
});


describe("career-stage evidence", () => {
  it.each(["Senior", "Staff", "Lead", "Principal", "Manager", "Director"])("classifies %s titles as experienced", (level) => {
    expect(deriveCareerStage(`${level} Software Engineer`, "Currently enrolled student")).toBe("experienced");
  });
  it("classifies stated student and entry titles without assuming generic roles", () => {
    expect(deriveCareerStage("Software Engineer Intern")).toBe("student");
    expect(deriveCareerStage("Software Engineer", "Must be enrolled in university")).toBe("student");
    for (const title of ["Junior Developer", "Software Engineer, New Grad", "Graduate Trainee", "Entry-level Analyst"]) expect(deriveCareerStage(title)).toBe("entry");
    expect(deriveCareerStage("Software Engineer", "Bachelor's degree required")).toBe("unknown");
    expect(deriveCareerStage("Internal Tools Engineer")).toBe("unknown");
  });
  it("uses stated minimum years rather than the upper end of a range", () => {
    expect(deriveCareerStage("Developer", "2–4 years of professional experience")).toBe("entry");
    expect(deriveCareerStage("Developer", "3+ years of software engineering experience")).toBe("experienced");
    expect(deriveCareerStage("Developer", "No prior experience required")).toBe("entry");
    expect(deriveCareerStage("Developer", null)).toBe("unknown");
  });
  it("prioritizes technical titles, not sales or company industry", () => {
    for (const title of ["Software Engineer", "Data Scientist", "Junior Developer", "Machine Learning Intern"]) expect(isTechRole(title)).toBe(true);
    for (const title of ["Software Sales Manager", "Technical Recruiter", "Marketing Analyst", "Account Executive"]) expect(isTechRole(title)).toBe(false);
  });
});
