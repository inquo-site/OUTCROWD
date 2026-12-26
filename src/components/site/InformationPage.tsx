import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONTACT_EMAIL = "tier2x.india@gmail.com";

export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/suman-kumar-691a3b357" },
  { label: "Instagram", href: "https://www.instagram.com/suman_o.9" },
  { label: "GitHub", href: "https://github.com/inquo-site" },
] as const;

export const INFO_PAGES = {
  company: { title: "Company", category: "Launchpath", description: "A student-first platform built around opportunities you can verify.", sections: [
    { title: "Built for your next step", text: "Launchpath brings company-wise opportunity discovery, saved listings, application tracking and student profiles into one place. Explore the story, the mission and the people behind it below." },
    { title: "Trust starts with the source", text: "Listings come from official company job boards or organizer pages. Missing details remain unspecified. A company appearing on Launchpath does not imply a partnership or endorsement." },
  ] },
  about: { title: "About Us", category: "Company", description: "For students finding their way. Built on facts, not false promises.", sections: [
    { title: "One search. More clarity.", text: "Finding an internship or your first job should not mean chasing reposts and broken links. Launchpath helps students and early-career developers explore opportunities by company, check the source and keep track of applications." },
    { title: "What makes Launchpath different", text: "We show where a listing comes from and when it was last verified. We do not invent pay, deadlines, eligibility or partnerships. When a company has no permitted feed, we link to its official careers site instead of guessing." },
  ] },
  mission: { title: "Our Mission", category: "Company", description: "Make the next career step easier to find, understand and act on.", sections: [
    { title: "Clarity for every student", text: "Our mission is to help undergraduates, postgraduates, fresh graduates, researchers and early-career developers discover opportunities without needing insider knowledge." },
    { title: "Verification over volume", text: "A useful opportunity is one you can check. We prioritize official sources, honest gaps and clear links over inflated numbers or unverified promises." },
    { title: "Progress, not pressure", text: "Save roles worth considering, track your applications and build a profile that reflects your education and skills. Your path does not need to look like anyone else's." },
  ] },
  contact: { title: "Contact Us", category: "Company", description: "Questions, feedback or an idea for Launchpath? Connect with Suman.", sections: [
    { title: "Reach out directly", text: "Email tier2x.india@gmail.com using the link below to get in touch. You can also contact Suman Kumar on LinkedIn or Instagram; these are personal profiles supplied by the owner, not separate company accounts." },
    { title: "Make your message useful", text: "Tell us what you need help with and include the relevant page link. Never send passwords, sign-in codes, financial information or private application documents through social messages." },
  ] },
  careers: { title: "Careers", category: "Company", description: "Interested in the people building Launchpath, or searching for your next role?", sections: [
    { title: "Working with Launchpath", text: "No Launchpath team vacancies are announced on this page. If you would like to discuss contributing, contact Suman using the links below. A conversation is not a job offer." },
    { title: "Looking for company opportunities?", text: "The opportunity hub is the place to browse roles from official company sources. Check each listing's requirements and apply on the company's own website." },
  ] },
  advertise: { title: "Advertise With Us", category: "Company", description: "Start a conversation about reaching students, transparently.", sections: [
    { title: "Advertising enquiries", text: "Email tier2x.india@gmail.com with your organization, website, intended audience and campaign idea. Advertising packages, prices, placements and audience metrics are not published here; availability must be agreed directly." },
    { title: "Trust is not for sale", text: "Any proposed promotion should be clearly identified as advertising. Paying for promotion must not turn an unverified listing into a verified opportunity or imply a company partnership." },
  ] },
  resources: { title: "Resources", category: "Learn & grow", description: "Practical guidance for a more focused student career search.", sections: [
    { title: "Start where you are", text: "Use the career resources for application preparation, the Help Center for Launchpath features and FAQs for quick answers. Community guidelines explain the standards we want to uphold." },
  ] },
  "career-resources": { title: "Career Resources", category: "Resources", description: "Small, practical steps that make your next application stronger.", sections: [
    { title: "01 / Build a focused resume", text: "Lead with education, relevant skills and projects. For each project, describe the problem, your contribution and the result. Use numbers only when you can support them. Tailor your resume to the role's actual requirements." },
    { title: "02 / Check before you apply", text: "Open the official application link, read eligibility and confirm the location and work mode. If Launchpath says a deadline or pay is not specified, check the source rather than making assumptions." },
    { title: "03 / Make your projects easy to review", text: "Give each project a clear README, setup instructions and a concise explanation of your decisions. Check that your GitHub and portfolio links work and remove secrets from public repositories." },
    { title: "04 / Prepare for interviews", text: "Review the fundamentals relevant to the role. Practice explaining your projects, choices and trade-offs aloud. Use examples from your own work for behavioral questions and prepare questions about the team." },
    { title: "05 / Keep a simple application routine", text: "Save relevant roles, record applications in the tracker and update their stages as you hear back. Set your own calendar reminders for dates that matter; do not assume automated alerts are available." },
  ] },
  "help-center": { title: "Help Center", category: "Resources", description: "Get more from discovery, your profile and the application tracker.", sections: [
    { title: "Find opportunities", text: "Open Explore and search by role or keyword. Use location, type, work mode and deadline filters to narrow results. Clear filters if the results are too narrow. Company pages organize available listings by type." },
    { title: "Save and track", text: "Sign in to save listings. Your dashboard shows saved opportunities. Use the application tracker to keep application stages, dates and notes together. Changes are associated with your signed-in account." },
    { title: "Update your student profile", text: "Open Profile from the account menu to edit your name, student type, institution, degree, skills and portfolio links. Use the profile visibility option to choose whether your profile may be shown to other members." },
    { title: "A listing looks wrong", text: "Check its official source first. For an incorrect or broken Launchpath page, use Report an Issue and include the page URL, what happened and what you expected." },
  ] },
  faqs: { title: "FAQs", category: "Resources", description: "Straight answers about sources, applications and your account.", sections: [
    { title: "Where do listings come from?", text: "From official company job-board feeds or organizer pages. Each listing links to its source and shows when it was last verified." },
    { title: "Why is a company's page empty?", text: "We may not have a permitted listing feed for that company. Its official careers link is shown instead. An empty page does not mean the company has no vacancies." },
    { title: "Does Launchpath guarantee a job or internship?", text: "No. Launchpath helps you discover and organize opportunities. Employers and organizers control eligibility, selection and application outcomes." },
    { title: "Why are pay and deadlines sometimes not specified?", text: "The source may not provide them. We leave those fields unspecified rather than inventing details. Check the official page for updates." },
    { title: "Do I apply through Launchpath?", text: "Use the official application link on the listing. Saving a role or adding it to your tracker does not submit an application." },
    { title: "Can I browse without an account?", text: "Yes. Public opportunity and company pages are available without signing in. Saving listings, tracking applications and editing your profile require an account." },
    { title: "How do I report a problem?", text: "Open Report an Issue for instructions and contact options. Include the page link and the steps needed to reproduce the problem, without passwords or private documents." },
  ] },
  "community-guidelines": { title: "Community Guidelines", category: "Resources", description: "A respectful, honest space for students and early-career professionals.", sections: [
    { title: "Respect people", text: "Do not harass, threaten or discriminate against others. Discuss ideas constructively and respect differences in education, background and experience." },
    { title: "Be honest", text: "Do not impersonate recruiters, employers or other students. Do not post fabricated opportunities, misleading guarantees, scams, spam or requests for payment to secure a job." },
    { title: "Protect privacy", text: "Share only information you have permission to share. Never publish passwords, contact details or private conversations belonging to someone else." },
    { title: "Report concerns responsibly", text: "Send the relevant page link and a factual explanation through the Report an Issue contact options. These guidelines describe the expected standards; they do not imply that community discussion features are currently available." },
  ] },
  "report-issue": { title: "Report an Issue", category: "Resources", description: "Help us spot broken links, incorrect information and problems using Launchpath.", sections: [
    { title: "What to include", text: "Send the Launchpath page URL, the issue you noticed, what you expected and the steps to reproduce it. For an opportunity, include the official source URL and explain which detail differs." },
    { title: "How to send your report", text: "Email tier2x.india@gmail.com using the link below. You can also contact Suman on LinkedIn or Instagram. The email link opens your email app; you must send the message yourself. No response time is promised." },
    { title: "Keep sensitive information out", text: "Do not include passwords, sign-in codes, identity documents or private application material. Describe security concerns privately rather than posting them publicly." },
  ] },
  terms: { title: "Terms & Conditions", category: "Legal", description: "Draft terms for using Launchpath responsibly.", sections: [
    { title: "Service and source information", text: "Launchpath is an opportunity discovery and application organization service. Employers and organizers control their listings, requirements and decisions. Verify details on the official source before acting." },
    { title: "Your responsibilities", text: "Use accurate information, protect your account and respect others' rights. Do not misuse the service, impersonate others or distribute misleading opportunity claims. Saving a listing does not apply for it." },
    { title: "External websites", text: "Official application links and social profiles take you to other websites. Review those websites' own terms before using them." },
    { title: "Operator and contact", text: "Launchpath is operated by Suman Kumar. For questions about these terms, email tier2x.india@gmail.com." },
    { title: "Details awaiting approval", text: "The contact address, eligibility requirements, governing law, account termination process and limitation-of-liability terms must be approved before these terms are finalized." },
  ] },
  privacy: { title: "Privacy Policy", category: "Legal", description: "A draft overview of the information used by Launchpath.", sections: [
    { title: "Information used by the app", text: "Account information supports sign-in. Profile information you enter may include your name, education, skills and portfolio links. Saved opportunities, application stages, dates and notes support your dashboard and tracker." },
    { title: "Profile visibility", text: "The profile editor includes a visibility choice for showing your profile to other members. Avoid putting sensitive personal information in public profile fields." },
    { title: "Service providers and external links", text: "Launchpath uses Lovable Auth for accounts and Lovable Cloud for stored app data. Linked application pages and personal social profiles are outside Launchpath. Provider-specific handling, retention periods and international transfers have not been reviewed for this draft." },
    { title: "Operator and privacy contact", text: "Launchpath is operated by Suman Kumar. For privacy questions, email tier2x.india@gmail.com. A complete process for access, correction and deletion requests is awaiting approval." },
    { title: "Details awaiting approval", text: "The complete data inventory, retention and deletion schedule for account and profile data, user-rights process and applicable privacy requirements must be confirmed before this policy is finalized. No compliance certification is claimed." },
  ] },
  cookies: { title: "Cookie Policy", category: "Legal", description: "Draft information about sign-in cookies and browser storage.", sections: [
    { title: "Sign-in and session storage", text: "Launchpath's sign-in integration uses cookies and browser storage to support account sessions. Blocking or clearing them may sign you out or prevent account features from working." },
    { title: "Your browser choices", text: "You can review, block or clear cookies and site storage through your browser settings. This page does not change cookie preferences and is not a consent manager." },
    { title: "Inventory awaiting review", text: "The full inventory of account cookies and browser storage, including their lifetimes, must be reviewed before this policy is finalized. This draft does not claim that all cookies or tracking are absent, essential or exempt from consent." },
  ] },
  disclaimer: { title: "Disclaimer", category: "Legal", description: "Draft information about the limits of opportunity discovery and career guidance.", sections: [
    { title: "Check the official source", text: "Listings may change after they are checked. Always confirm current requirements, dates, pay and application status on the official source. Unspecified fields are not promises." },
    { title: "No outcome guarantees", text: "Launchpath does not guarantee selection, employment, scholarships or any other outcome. Career resources provide general guidance, not individualized legal, financial or professional advice." },
    { title: "No implied affiliation", text: "Displaying a company name, opportunity or official link does not imply a partnership, sponsorship or endorsement. Company names and brands belong to their respective owners." },
  ] },
  refunds: { title: "Refund Policy", category: "Legal", description: "Draft payment and refund information awaiting the owner's approval.", sections: [
    { title: "No published paid offering", text: "This app currently presents free account creation and does not provide a checkout flow. No paid subscription, advertising purchase or refund entitlement is defined on this page." },
    { title: "Before paid services are offered", text: "The owner must publish the price, service scope, cancellation terms, refund eligibility, request method and processing time before accepting payment. No blanket non-refundable policy is assumed." },
    { title: "Payment questions", text: "For questions about any separately agreed arrangement, contact Suman using the public contact options. Do not share payment credentials or full card details." },
  ] },
} as const;

export type InfoPageKey = keyof typeof INFO_PAGES;
export const COMPANY_PAGES = [
  { to: "/about", label: "About Us" }, { to: "/mission", label: "Our Mission" },
  { to: "/contact", label: "Contact Us" }, { to: "/careers", label: "Careers" },
  { to: "/advertise", label: "Advertise With Us" },
] as const;
export const RESOURCE_PAGES = [
  { to: "/career-resources", label: "Career Resources" }, { to: "/help-center", label: "Help Center" },
  { to: "/faqs", label: "FAQs" }, { to: "/community-guidelines", label: "Community Guidelines" },
  { to: "/report-issue", label: "Report an Issue" },
] as const;
export const LEGAL_PAGES = [
  { to: "/terms", label: "Terms & Conditions" }, { to: "/privacy", label: "Privacy Policy" },
  { to: "/cookies", label: "Cookie Policy" }, { to: "/disclaimer", label: "Disclaimer" },
  { to: "/refunds", label: "Refund Policy" },
] as const;

export function informationHead(key: InfoPageKey) {
  const page = INFO_PAGES[key];
  return { meta: [
    { title: `${page.title} — Launchpath` }, { name: "description", content: page.description },
    { property: "og:title", content: `${page.title} — Launchpath` },
    { property: "og:description", content: page.description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ...(page.category === "Legal" ? [{ name: "robots", content: "noindex" }] : []),
  ] };
}

function ContactOptions() {
  return <div className="mt-6 flex flex-wrap gap-3">
    <Button asChild>
      <a href={`mailto:${CONTACT_EMAIL}`}>Email {CONTACT_EMAIL} <ArrowUpRight className="size-4 shrink-0" /></a>
    </Button>
    {SOCIAL_LINKS.filter((link) => link.label !== "GitHub").map((link) => <Button asChild variant="secondary" key={link.label}>
      <a href={link.href} target="_blank" rel="noopener noreferrer">Contact Suman on {link.label} <ArrowUpRight className="size-4" /></a>
    </Button>)}
  </div>;
}

export function InformationPage({ pageKey }: { pageKey: InfoPageKey }) {
  const page = INFO_PAGES[pageKey];
  const legal = page.category === "Legal";
  const contact = ["contact", "careers", "advertise", "report-issue", "refunds"].includes(pageKey);
  const group = legal ? LEGAL_PAGES : page.category === "Resources" || pageKey === "resources" ? RESOURCE_PAGES : COMPANY_PAGES;
  return <div className="container-page pt-12 sm:pt-20">
    <header className="relative max-w-4xl pb-10 sm:pb-14">
      <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" />{page.category}</p>
      <h1 className="text-4xl font-medium leading-tight sm:text-6xl">{page.title}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{page.description}</p>
    </header>
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
      <article className="min-w-0">
        {legal && <div className="mb-6 rounded-2xl border border-warning/30 bg-warning/5 p-5">
          <p className="font-medium text-warning">Draft — not yet finalized</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Launchpath is operated by Suman Kumar. Contact: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>. This wording is a starting point for owner and legal review, not an approved legal policy. Remaining terms and applicable requirements still need approval.</p>
        </div>}
        <div className="grid gap-4">
          {page.sections.map((section) => pageKey === "faqs" ? <details key={section.title} className="group rounded-2xl border bg-card p-5 sm:p-6">
            <summary className="cursor-pointer text-base font-medium marker:text-primary">{section.title}</summary>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{section.text}</p>
          </details> : <section key={section.title} className="rounded-2xl border bg-card p-6 sm:p-8">
            <h2 className="text-xl font-medium">{section.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.text}</p>
          </section>)}
        </div>
        {legal && <section className="mt-6 rounded-2xl border bg-card p-6 sm:p-8" aria-label="Hosting and visitor analytics">
          <h2 className="text-xl font-medium">Hosting and visitor analytics</h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">
            <p>Lovable's visitor analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="underline">Lovable's privacy policy</a> explains how it handles it.</p>
            <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.</p>
            <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
            <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
            <p>Lovable Auth supports account sign-in and session storage, and Lovable Cloud stores the profile, saved opportunity and application information you submit. The site loads fonts from Google Fonts, which sends font requests to Google. External application and social links open other websites with their own privacy practices.</p>
          </div>
        </section>}
        {pageKey === "about" && <section className="mt-6 rounded-2xl border bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-xl font-medium text-primary">SK</span><div><p className="text-xs text-muted-foreground">Behind Launchpath</p><h2 className="mt-1 text-2xl font-medium">Suman Kumar</h2></div></div>
          <p className="mt-5 flex items-center gap-2 text-sm"><GraduationCap className="size-5 shrink-0 text-primary" />Undergraduate student · BTech CSE</p>
          <p className="mt-2 text-sm text-muted-foreground">Vidya Vihar Institute of Technology</p>
          <div className="mt-5 flex flex-wrap gap-4">{SOCIAL_LINKS.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm hover:text-primary">{link.label}<ArrowUpRight className="size-3.5" /></a>)}<a href="https://tier2x.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm hover:text-primary">tier2x.in <ArrowUpRight className="size-3.5" /></a></div>
        </section>}
        {(pageKey === "company" || pageKey === "resources") && <div className="mt-6 grid gap-3 sm:grid-cols-2">{group.map((link) => <Link key={link.to} to={link.to} className="flex items-center justify-between gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-accent">{link.label}<ArrowRight className="size-4 shrink-0 text-primary" /></Link>)}</div>}
        {contact && <ContactOptions />}
        {pageKey === "careers" && <Button asChild className="mt-5"><Link to="/opportunities">Explore company opportunities <ArrowRight /></Link></Button>}
      </article>
      <aside className="rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
        <h2 className="mb-3 text-sm font-medium">{legal ? "Legal pages" : page.category === "Resources" || pageKey === "resources" ? "Explore resources" : "More about Launchpath"}</h2>
        <nav aria-label="Related pages" className="grid gap-1">{group.map((link) => <Link key={link.to} to={link.to} className="rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-foreground">{link.label}</Link>)}</nav>
        <div className="mt-5 border-t pt-5"><ShieldCheck className="mb-2 size-5 text-brand-green" /><p className="text-xs leading-6 text-muted-foreground">Official sources. Clear details. No invented opportunities.</p><Link to="/opportunities" className="mt-3 inline-flex items-center gap-1 text-sm text-primary">Start exploring <ArrowRight className="size-3.5" /></Link></div>
      </aside>
    </div>
  </div>;
}
