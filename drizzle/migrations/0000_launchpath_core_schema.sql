create extension if not exists pg_trgm with schema extensions;

-- ---------- roles ----------
create type public.app_role as enum ('admin', 'moderator', 'recruiter', 'mentor');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles, admins read all" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  display_name text,
  avatar_url text,
  headline text,
  bio text,
  student_type text check (student_type in ('undergraduate','postgraduate','fresh_graduate','researcher','recruiter','mentor','other')),
  institution text,
  degree text,
  field_of_study text,
  graduation_year integer,
  country text,
  city text,
  interests text[] not null default '{}',
  github_url text,
  linkedin_url text,
  leetcode_url text,
  codeforces_url text,
  website_url text,
  is_public boolean not null default true,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own, public, or as admin" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or is_public or (select public.has_role((select auth.uid()), 'admin')));
create policy "Insert own profile" on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Update own profile" on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Delete own profile" on public.profiles for delete to authenticated
  using (user_id = (select auth.uid()));
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

create table public.education (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  institution text not null,
  degree text,
  field_of_study text,
  start_year integer,
  end_year integer,
  created_at timestamptz not null default now()
);
create index education_user_idx on public.education (user_id);
grant select, insert, update, delete on public.education to authenticated;
grant all on public.education to service_role;
alter table public.education enable row level security;
create policy "Read education of visible profiles" on public.education for select to authenticated
  using (user_id = (select auth.uid()) or user_id in (select p.user_id from public.profiles p where p.is_public));
create policy "Insert own education" on public.education for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Update own education" on public.education for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Delete own education" on public.education for delete to authenticated using (user_id = (select auth.uid()));

create table public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);
grant select, insert, update, delete on public.user_skills to authenticated;
grant all on public.user_skills to service_role;
alter table public.user_skills enable row level security;
create policy "Read skills of visible profiles" on public.user_skills for select to authenticated
  using (user_id = (select auth.uid()) or user_id in (select p.user_id from public.profiles p where p.is_public));
create policy "Insert own skills" on public.user_skills for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Delete own skills" on public.user_skills for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- companies & opportunities ----------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  website_url text,
  careers_url text,
  students_url text,
  description text,
  industry text,
  hq_country text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index companies_name_trgm on public.companies using gin (name extensions.gin_trgm_ops);
grant select on public.companies to anon;
grant select, insert, update, delete on public.companies to authenticated;
grant all on public.companies to service_role;
alter table public.companies enable row level security;
create policy "Anyone reads companies (anon)" on public.companies for select to anon using (true);
create policy "Members read companies" on public.companies for select to authenticated using (true);
create policy "Admins add companies" on public.companies for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit companies" on public.companies for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete companies" on public.companies for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger companies_updated before update on public.companies for each row execute function public.set_updated_at();

create table public.opportunity_sources (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  kind text not null check (kind in ('greenhouse','lever','ashby','manual')),
  identifier text,
  label text not null,
  url text,
  is_active boolean not null default true,
  last_synced_at timestamptz,
  last_status text,
  last_error text,
  last_count integer,
  created_at timestamptz not null default now(),
  unique (kind, identifier)
);
create index opportunity_sources_company_idx on public.opportunity_sources (company_id);
grant select on public.opportunity_sources to anon;
grant select, insert, update, delete on public.opportunity_sources to authenticated;
grant all on public.opportunity_sources to service_role;
alter table public.opportunity_sources enable row level security;
create policy "Anyone reads sources (anon)" on public.opportunity_sources for select to anon using (true);
create policy "Members read sources" on public.opportunity_sources for select to authenticated using (true);
create policy "Admins add sources" on public.opportunity_sources for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit sources" on public.opportunity_sources for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete sources" on public.opportunity_sources for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete cascade,
  source_id uuid references public.opportunity_sources(id) on delete set null,
  external_id text,
  type text not null check (type in ('internship','job','graduate_program','hackathon','competition','scholarship','fellowship','research','student_program','event')),
  title text not null,
  organizer text,
  description text,
  department text,
  apply_url text not null,
  source_url text,
  location text,
  country text,
  work_mode text not null default 'unspecified' check (work_mode in ('remote','hybrid','onsite','unspecified')),
  is_paid boolean,
  education_levels text[] not null default '{}',
  degrees text[] not null default '{}',
  skills text[] not null default '{}',
  graduation_years integer[] not null default '{}',
  experience_level text,
  prize text,
  starts_at timestamptz,
  ends_at timestamptz,
  deadline timestamptz,
  posted_at timestamptz,
  status text not null default 'open' check (status in ('open','closed','expired')),
  is_hidden boolean not null default false,
  first_seen_at timestamptz not null default now(),
  last_verified_at timestamptz not null default now(),
  expired_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_id, external_id)
);
create index opportunities_company_idx on public.opportunities (company_id, status);
create index opportunities_list_idx on public.opportunities (status, type, posted_at desc nulls last, id);
create index opportunities_deadline_idx on public.opportunities (deadline);
create index opportunities_country_idx on public.opportunities (country);
create index opportunities_title_trgm on public.opportunities using gin (title extensions.gin_trgm_ops);
create index opportunities_location_trgm on public.opportunities using gin (location extensions.gin_trgm_ops);
grant select on public.opportunities to anon;
grant select, insert, update, delete on public.opportunities to authenticated;
grant all on public.opportunities to service_role;
alter table public.opportunities enable row level security;
create policy "Anyone reads visible listings (anon)" on public.opportunities for select to anon using (not is_hidden);
create policy "Members read visible listings, staff read all" on public.opportunities for select to authenticated
  using (not is_hidden or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));
create policy "Admins add listings" on public.opportunities for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff edit listings" on public.opportunities for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')))
  with check ((select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));
create policy "Admins delete listings" on public.opportunities for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger opportunities_updated before update on public.opportunities for each row execute function public.set_updated_at();

-- ---------- personal: saved, applications, follows, notifications ----------
create table public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);
create index saved_items_opp_idx on public.saved_items (opportunity_id);
grant select, insert, delete on public.saved_items to authenticated;
grant all on public.saved_items to service_role;
alter table public.saved_items enable row level security;
create policy "Read own saved" on public.saved_items for select to authenticated using (user_id = (select auth.uid()));
create policy "Insert own saved" on public.saved_items for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Delete own saved" on public.saved_items for delete to authenticated using (user_id = (select auth.uid()));

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  stage text not null default 'planned' check (stage in ('planned','applied','assessment','interview','offer','rejected','withdrawn')),
  applied_at timestamptz,
  next_step_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);
create index applications_opp_idx on public.applications (opportunity_id);
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "Read own applications" on public.applications for select to authenticated using (user_id = (select auth.uid()));
create policy "Insert own applications" on public.applications for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Update own applications" on public.applications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Delete own applications" on public.applications for delete to authenticated using (user_id = (select auth.uid()));
create trigger applications_updated before update on public.applications for each row execute function public.set_updated_at();

create table public.company_follows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, company_id)
);
create index company_follows_company_idx on public.company_follows (company_id);
grant select, insert, delete on public.company_follows to authenticated;
grant all on public.company_follows to service_role;
alter table public.company_follows enable row level security;
create policy "Read own follows" on public.company_follows for select to authenticated using (user_id = (select auth.uid()));
create policy "Insert own follows" on public.company_follows for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Delete own follows" on public.company_follows for delete to authenticated using (user_id = (select auth.uid()));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
grant select, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "Update own notifications" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Delete own notifications" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- communities & peer groups ----------
create table public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  category text not null default 'technology',
  created_by uuid not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.communities to authenticated;
grant all on public.communities to service_role;
alter table public.communities enable row level security;
create policy "Members read communities" on public.communities for select to authenticated using (true);
create policy "Members create communities" on public.communities for insert to authenticated with check (created_by = (select auth.uid()));
create policy "Creator or staff edit communities" on public.communities for update to authenticated
  using (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')))
  with check (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));
create policy "Creator or staff delete communities" on public.communities for delete to authenticated
  using (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));

create table public.community_memberships (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, community_id)
);
create index community_memberships_community_idx on public.community_memberships (community_id);
grant select, insert, delete on public.community_memberships to authenticated;
grant all on public.community_memberships to service_role;
alter table public.community_memberships enable row level security;
create policy "Members read memberships" on public.community_memberships for select to authenticated using (true);
create policy "Join as self" on public.community_memberships for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Leave as self" on public.community_memberships for delete to authenticated using (user_id = (select auth.uid()));

create table public.peer_groups (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('coding_partner','hackathon_team','study_group','project','accountability')),
  description text,
  max_members integer not null default 5,
  community_id uuid references public.communities(id) on delete set null,
  created_by uuid not null,
  created_at timestamptz not null default now()
);
create index peer_groups_community_idx on public.peer_groups (community_id);
grant select, insert, update, delete on public.peer_groups to authenticated;
grant all on public.peer_groups to service_role;
alter table public.peer_groups enable row level security;
create policy "Members read peer groups" on public.peer_groups for select to authenticated using (true);
create policy "Members create peer groups" on public.peer_groups for insert to authenticated with check (created_by = (select auth.uid()));
create policy "Creator or staff edit peer groups" on public.peer_groups for update to authenticated
  using (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Creator or staff delete peer groups" on public.peer_groups for delete to authenticated
  using (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));

create table public.peer_group_members (
  id uuid primary key default gen_random_uuid(),
  peer_group_id uuid not null references public.peer_groups(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, peer_group_id)
);
create index peer_group_members_group_idx on public.peer_group_members (peer_group_id);
grant select, insert, delete on public.peer_group_members to authenticated;
grant all on public.peer_group_members to service_role;
alter table public.peer_group_members enable row level security;
create policy "Members read group members" on public.peer_group_members for select to authenticated using (true);
create policy "Join group as self" on public.peer_group_members for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Leave group as self" on public.peer_group_members for delete to authenticated using (user_id = (select auth.uid()));

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references public.communities(id) on delete cascade,
  peer_group_id uuid references public.peer_groups(id) on delete cascade,
  user_id uuid not null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  check ((community_id is not null) <> (peer_group_id is not null))
);
create index messages_community_idx on public.messages (community_id, created_at desc);
create index messages_group_idx on public.messages (peer_group_id, created_at desc);
grant select, insert, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "Members read messages of their groups" on public.messages for select to authenticated
  using (
    community_id in (select community_id from public.community_memberships where user_id = (select auth.uid()))
    or peer_group_id in (select peer_group_id from public.peer_group_members where user_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'moderator')) or (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Members post in their groups" on public.messages for insert to authenticated
  with check (
    user_id = (select auth.uid()) and (
      community_id in (select community_id from public.community_memberships where user_id = (select auth.uid()))
      or peer_group_id in (select peer_group_id from public.peer_group_members where user_id = (select auth.uid()))
    )
  );
create policy "Author or staff delete messages" on public.messages for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'moderator')) or (select public.has_role((select auth.uid()), 'admin')));

-- ---------- mentors & reports ----------
create table public.mentors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  expertise text[] not null default '{}',
  bio text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.mentors to authenticated;
grant all on public.mentors to service_role;
alter table public.mentors enable row level security;
create policy "Read approved, own, or as admin" on public.mentors for select to authenticated
  using (is_approved or user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Apply as mentor" on public.mentors for insert to authenticated with check (user_id = (select auth.uid()) and not is_approved);
create policy "Own or admin update mentor" on public.mentors for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Own or admin delete mentor" on public.mentors for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.protect_mentor_approval()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.is_approved is distinct from old.is_approved
     and coalesce(auth.role(), '') <> 'service_role'
     and not public.has_role(auth.uid(), 'admin') then
    raise exception 'Only an admin can change mentor approval';
  end if;
  return new;
end $$;
create trigger mentors_protect_approval before update on public.mentors for each row execute function public.protect_mentor_approval();

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null,
  target_type text not null check (target_type in ('opportunity','company','community','peer_group','message','profile')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 2000),
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  resolved_by uuid,
  created_at timestamptz not null default now()
);
create index reports_status_idx on public.reports (status, created_at desc);
create index reports_reporter_idx on public.reports (reporter_id);
grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "Reporter or staff read reports" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));
create policy "Members file reports" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()) and status = 'open');
create policy "Staff resolve reports" on public.reports for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')))
  with check ((select public.has_role((select auth.uid()), 'admin')) or (select public.has_role((select auth.uid()), 'moderator')));

-- ---------- seed: real companies and their official career sites ----------
insert into public.companies (slug, name, website_url, careers_url) values
  ('google','Google','https://www.google.com','https://www.google.com/about/careers/applications/'),
  ('microsoft','Microsoft','https://www.microsoft.com','https://careers.microsoft.com/'),
  ('amazon','Amazon','https://www.amazon.com','https://www.amazon.jobs/'),
  ('meta','Meta','https://www.meta.com','https://www.metacareers.com/'),
  ('nvidia','NVIDIA','https://www.nvidia.com','https://www.nvidia.com/en-us/about-nvidia/careers/'),
  ('adobe','Adobe','https://www.adobe.com','https://careers.adobe.com/'),
  ('apple','Apple','https://www.apple.com','https://www.apple.com/careers/'),
  ('openai','OpenAI','https://openai.com','https://openai.com/careers/'),
  ('stripe','Stripe','https://stripe.com','https://stripe.com/jobs'),
  ('airbnb','Airbnb','https://www.airbnb.com','https://careers.airbnb.com/'),
  ('databricks','Databricks','https://www.databricks.com','https://www.databricks.com/company/careers'),
  ('figma','Figma','https://www.figma.com','https://www.figma.com/careers/'),
  ('anthropic','Anthropic','https://www.anthropic.com','https://www.anthropic.com/careers'),
  ('cloudflare','Cloudflare','https://www.cloudflare.com','https://www.cloudflare.com/careers/'),
  ('discord','Discord','https://discord.com','https://discord.com/careers'),
  ('coinbase','Coinbase','https://www.coinbase.com','https://www.coinbase.com/careers'),
  ('duolingo','Duolingo','https://www.duolingo.com','https://careers.duolingo.com/'),
  ('pinterest','Pinterest','https://www.pinterest.com','https://www.pinterestcareers.com/'),
  ('dropbox','Dropbox','https://www.dropbox.com','https://jobs.dropbox.com/'),
  ('reddit','Reddit','https://www.reddit.com','https://www.redditinc.com/careers'),
  ('lyft','Lyft','https://www.lyft.com','https://www.lyft.com/careers'),
  ('twilio','Twilio','https://www.twilio.com','https://www.twilio.com/en-us/company/jobs'),
  ('mongodb','MongoDB','https://www.mongodb.com','https://www.mongodb.com/company/careers'),
  ('datadog','Datadog','https://www.datadoghq.com','https://careers.datadoghq.com/'),
  ('gitlab','GitLab','https://about.gitlab.com','https://about.gitlab.com/jobs/'),
  ('okta','Okta','https://www.okta.com','https://www.okta.com/company/careers/'),
  ('robinhood','Robinhood','https://robinhood.com','https://careers.robinhood.com/'),
  ('palantir','Palantir','https://www.palantir.com','https://www.palantir.com/careers/'),
  ('notion','Notion','https://www.notion.com','https://www.notion.com/careers'),
  ('ramp','Ramp','https://ramp.com','https://ramp.com/careers'),
  ('linear','Linear','https://linear.app','https://linear.app/careers');

insert into public.opportunity_sources (company_id, kind, identifier, label, url)
select c.id, v.kind, v.identifier, v.label, v.url
from (values
  ('stripe','greenhouse','stripe'),('airbnb','greenhouse','airbnb'),('databricks','greenhouse','databricks'),
  ('figma','greenhouse','figma'),('anthropic','greenhouse','anthropic'),('cloudflare','greenhouse','cloudflare'),
  ('discord','greenhouse','discord'),('coinbase','greenhouse','coinbase'),('duolingo','greenhouse','duolingo'),
  ('pinterest','greenhouse','pinterest'),('dropbox','greenhouse','dropbox'),('reddit','greenhouse','reddit'),
  ('lyft','greenhouse','lyft'),('twilio','greenhouse','twilio'),('mongodb','greenhouse','mongodb'),
  ('datadog','greenhouse','datadog'),('gitlab','greenhouse','gitlab'),('okta','greenhouse','okta'),
  ('robinhood','greenhouse','robinhood'),
  ('palantir','lever','palantir'),
  ('openai','ashby','openai'),('notion','ashby','notion'),('ramp','ashby','ramp'),('linear','ashby','linear')
) as s(slug, kind, identifier)
join public.companies c on c.slug = s.slug
cross join lateral (select s.kind, s.identifier,
  c.name || ' official job board (' || initcap(s.kind) || ')' as label,
  case s.kind
    when 'greenhouse' then 'https://boards.greenhouse.io/' || s.identifier
    when 'lever' then 'https://jobs.lever.co/' || s.identifier
    else 'https://jobs.ashbyhq.com/' || s.identifier end as url) v;