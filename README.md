# Outcrowd

Build a production-ready global student career and opportunity discovery platform for undergraduate students, postgraduate students, fresh graduates, researchers, and early-career developers.



PRODUCT VISION:

Create one unified platform where students can discover internships, off-campus jobs, full-time jobs, hackathons, coding competitions, scholarships, fellowships, research opportunities, student programs, communities, peer groups, mentorship, and career resources.



CORE FEATURE: COMPANY-WISE OPPORTUNITY EXPLORER

Build a powerful company search system. Users can search any company such as Google, Microsoft, Amazon, Meta, NVIDIA, Adobe, OpenAI, Apple, and thousands of other companies.



Each company must have a dedicated profile page containing:

- Available internships

- Full-time and off-campus jobs

- Graduate programs

- Hackathons and coding competitions

- Student developer programs

- Research opportunities

- Events and fellowships

- Official career website links



Allow users to filter by education level, degree, graduation year, skills, location, country, remote/on-site, paid/unpaid, experience, and application deadline.



IMPORTANT DATA RULE:

Never fabricate opportunities, deadlines, eligibility, company partnerships, or application links. Integrate official company career pages, permitted APIs, RSS feeds, and verified public sources. Display source, last verified date, application status, and expired listing status. Handle duplicates and stale data.



MAIN MODULES:

1. Opportunity Hub: Internships, jobs, remote jobs, off-campus hiring, scholarships, fellowships, research programs.

2. Hackathon Hub: Online/offline hackathons, AI competitions, coding contests, innovation challenges and startup competitions.

3. Company Explorer: Company profiles and company-wise opportunities with advanced search.

4. Communities: Technology, AI/ML, web development, cybersecurity, competitive programming, startups and college communities.

5. Peer Groups: Find coding partners, hackathon teammates, study partners, project collaborators and accountability groups.

6. Student Network: Student profiles, alumni, mentors, founders, recruiters and developers.

7. AI Career Assistant: Resume builder, skill gap analysis, career roadmap, interview preparation and personalized opportunity recommendations.

8. Application Tracker: Save opportunities, track application stages, deadlines, interview status and reminders.

9. Student Portfolio: Education, skills, GitHub, LeetCode, Codeforces, projects, certificates and achievements.

10. Notifications: New opportunities, closing deadlines, company-specific alerts and personalized updates.



USER ROLES:

- Undergraduate student

- Postgraduate student

- Fresh graduate

- Research student

- Recruiter

- Mentor

- Community moderator

- Platform administrator



DESIGN:

www.outcrowd.io



Is website ke tarah design ui .



MAIN PAGES:

- Landing page

- Sign up / Login

- Student onboarding

- Personalized dashboard

- Explore opportunities

- Internship listings

- Job listings

- Hackathons

- Company directory

- Individual company pages

- Communities

- Peer groups

- Student profiles

- AI career assistant

- Application tracker

- Notifications

- Settings

- Admin dashboard



TECHNOLOGY STACK:

- React + Vite + TypeScript

- Tailwind CSS

- shadcn/ui

- Supabase Authentication

- PostgreSQL database

- Supabase Row Level Security

- Supabase Storage

- Python background workers for opportunity ingestion

- OpenAI API for AI-powered features

- Vercel deployment



DATABASE:

Design scalable relational tables for users, profiles, education, skills, companies, opportunities, opportunity sources, applications, hackathons, communities, memberships, peer groups, messages, notifications, saved items, mentors and reports.



FUNCTIONAL REQUIREMENTS:

- Real authentication and onboarding.

- Search, filtering and sorting must work.

- Every opportunity must have a detail page.

- Save/bookmark functionality.

- Application tracking.

- Profile editing.

- Real database persistence.

- Role-based access control.

- Admin moderation and listing management.

- Proper error, loading and empty states.

- Secure API keys and server-side integrations.

- No fake buttons, placeholder functionality or hardcoded sample statistics in production.



MVP DEVELOPMENT STRATEGY:



Build 

Authentication, student profiles, opportunity hub and database.

Company Explorer and company-wise opportunity search.,Hackathons and competitions.,communities and peer groups.,Application tracking and notifications. ,AI career assistant and recommendations.,Mentorship, networking and analytics.



FIRST TASK:

Start by creating the complete product architecture, database schema, application structure, design system and responsive landing page. Then implement the functional MVP module by module.



Do not just create a static UI prototype. Build a working application with real backend integration, secure data access and scalable architecture. Keep the code modular, clean, documented and maintainable.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://outcrowd.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4d862e2b-6285-4d0b-bf6c-03168c5b4a22).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
