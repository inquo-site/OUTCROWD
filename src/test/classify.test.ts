import { describe, expect, it } from "vitest";
import { classifyTitle, duplicateKey, htmlToText, isStale, normalizeWorkMode } from "@/lib/classify";

describe("listing ingestion rules", () => {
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
