-- ============================================================================
-- Hamyar Sakhteman — Supabase Postgres migration (production schema)
-- Run this in the Supabase SQL editor (or supabase db push) BEFORE seed.sql.
-- Includes: tables, indexes, triggers, RLS policies.
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- ---------------------------------------------------------------- tables
create table if not exists cities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  province text not null default 'آذربایجان غربی',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Categories: 5-level unified taxonomy
-- level 1 = sector (بخش) | 2 = branch (شاخه) | 3 = category (دسته)
-- level 4 = service/product group (گروه خدمت) | 5 = specialty (تخصص)
-- commission_rate is explicit on level-2 branches; deeper nodes inherit from ancestors.
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  type text not null check (type in ('service','material')),
  parent_id uuid references categories(id) on delete set null,
  level integer not null default 1 check (level between 1 and 5),
  sort_order integer not null default 0,
  icon text,
  description text,
  commission_rate integer not null default 0, -- Toman per lead; 0 = inherit from ancestor
  is_active boolean not null default true
);
create index if not exists idx_categories_parent on categories (parent_id);
create index if not exists idx_categories_level_type on categories (level, type);

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','pro','admin')),
  full_name text,
  phone text,
  avatar_url text,
  city_id uuid references cities(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists pros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references profiles(id) on delete cascade,
  type text not null check (type in ('service','material')),
  category_id uuid not null references categories(id),
  title text not null,
  slug text unique not null,
  bio text,
  city_id uuid not null references cities(id),
  address text,
  phone text,
  whatsapp text,
  verified boolean not null default false,
  verification_notes text,
  rating_avg numeric(3,1) not null default 0,
  rating_count integer not null default 0,
  view_count integer not null default 0,
  plan text not null default 'free' check (plan in ('free','pro')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_pros_search on pros (city_id, category_id, verified, is_active);
create index if not exists idx_pros_fts on pros using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(bio,'')));

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  tracking_code text unique not null,
  user_id uuid references profiles(id) on delete set null,
  pro_id uuid not null references pros(id) on delete cascade,
  category_id uuid not null references categories(id),
  city_id uuid not null references cities(id),
  name text not null,
  phone text not null,
  description text not null,
  budget_range text,
  status text not null default 'new' check (status in ('new','contacted','won','lost')),
  commission_amount integer not null,
  commission_paid boolean not null default false,
  pro_response_note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_leads_status on leads (status, created_at);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid not null references pros(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  lead_id uuid references leads(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_pro on reviews (pro_id, is_approved);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid not null references pros(id) on delete cascade,
  title text not null,
  description text not null,
  category_id uuid not null references categories(id),
  city_id uuid not null references cities(id),
  before_image text,
  after_image text,
  gallery text[] not null default '{}',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null,
  content_mdx text not null,
  cover_image text,
  category text not null default 'راهنما',
  keywords text[] not null default '{}',
  seo_title text,
  seo_description text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_posts_pub on posts (published, published_at);
create index if not exists idx_posts_fts on posts using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(excerpt,'') || ' ' || coalesce(content_mdx,'')));

-- unique intro + FAQ per category × city landing page (SEO)
create table if not exists city_category_content (
  id uuid primary key default gen_random_uuid(),
  category_slug text not null,
  city_slug text not null,
  intro text not null,
  faq jsonb not null default '[]',
  unique (category_slug, city_slug)
);

create table if not exists settings (
  key text primary key,
  value jsonb not null
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references profiles(id),
  action text not null,
  entity text not null,
  entity_id text,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_created on audit_logs (created_at);

-- storage buckets for verification docs + portfolio images
insert into storage.buckets (id, name, public)
values ('verification-docs', 'verification-docs', false)
on conflict (id) do nothing;
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------- trigger: recompute pro rating after review moderation
create or replace function recalc_pro_rating() returns trigger as $$
declare v_pro uuid;
begin
  if (tg_op = 'DELETE') then v_pro := old.pro_id; else v_pro := new.pro_id; end if;
  update pros p set
    rating_avg = coalesce((select round(avg(rating)::numeric, 1) from reviews where pro_id = v_pro and is_approved), 0),
    rating_count = (select count(*) from reviews where pro_id = v_pro and is_approved)
  where p.id = v_pro;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_reviews_rating on reviews;
create trigger trg_reviews_rating
  after insert or update or delete on reviews
  for each row execute function recalc_pro_rating();

-- ---------------------------------------------------------------- helper: current role
create or replace function current_role_of() returns text as $$
  select coalesce((select role from profiles where id = auth.uid()), 'guest');
$$ language sql stable security definer;

-- ---------------------------------------------------------------- RLS
alter table cities                enable row level security;
alter table categories            enable row level security;
alter table profiles              enable row level security;
alter table pros                  enable row level security;
alter table leads                 enable row level security;
alter table reviews               enable row level security;
alter table projects              enable row level security;
alter table posts                 enable row level security;
alter table city_category_content enable row level security;
alter table settings              enable row level security;
alter table audit_logs            enable row level security;

-- cities / categories / settings: public read where active
create policy "cities_public_read"  on cities     for select using (is_active or current_role_of() = 'admin');
create policy "cats_public_read"    on categories for select using (is_active or current_role_of() = 'admin');
create policy "settings_public_read" on settings  for select using (true);
create policy "settings_admin_write" on settings  for all using (current_role_of() = 'admin');

-- profiles: own row, admin all
create policy "profiles_select" on profiles for select using (id = auth.uid() or current_role_of() = 'admin');
create policy "profiles_update" on profiles for update using (id = auth.uid() or current_role_of() = 'admin');

-- pros: public sees active+verified; owner full CRUD; admin all
create policy "pros_public_select" on pros for select
  using ((is_active and verified) or user_id = auth.uid() or current_role_of() = 'admin');
create policy "pros_owner_all" on pros for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pros_admin_all" on pros for all
  using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

-- ---------------------------------------------------------------- phone privacy
-- Anonymous clients must NEVER be able to read raw phone numbers.
-- 1) Close direct table access for the anon role entirely; authenticated
--    owners/admins keep row-level access through the policies above
--    (RLS still filters which rows they see).
revoke select on table pros from anon;

-- 2) Public directory reads go through a security_invoker view that exposes
--    no `phone` / `verification_notes` columns at all. With security_invoker
--    (PG15+, Supabase default), the RLS policies of `pros` still decide row
--    visibility, so anon sees only verified+active rows and never a raw number.
--    `phone_masked` is provided pre-masked in Persian digits: ۰۹۱۴***۳۲۱۴
create or replace view public_pros
with (security_invoker = true) as
select
  id, user_id, type, category_id, title, slug, bio, city_id, address,
  case
    when phone is null then null
    else translate(left(phone, 4) || '***' || right(phone, 4), '0123456789', '۰۱۲۳۴۵۶۷۸۹')
  end as phone_masked,
  whatsapp, verified, rating_avg, rating_count, view_count, plan, is_active, created_at
from pros;
grant select on public_pros to anon, authenticated;

-- 3) Only admins may set `verified` / `plan`. Without this guard the owner
--    policy above would let a pro self-approve with a simple UPDATE.
--    Enforcement is skipped when there is no JWT session (SQL editor /
--    service-role seeding) or when the caller is an admin.
create or replace function guard_pro_admin_fields() returns trigger as $$
begin
  if auth.uid() is not null and current_role_of() <> 'admin' then
    new.verified := coalesce((select verified from pros where id = new.id), false);
    new.plan     := coalesce((select plan     from pros where id = new.id), 'free');
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_pro_admin_fields on pros;
create trigger trg_pro_admin_fields
  before insert or update on pros
  for each row execute function guard_pro_admin_fields();

-- leads: pro sees own, user sees own, admin all; insert allowed for authenticated + anonymous (guest lead)
create policy "leads_select" on leads for select
  using (current_role_of() = 'admin'
    or user_id = auth.uid()
    or pro_id in (select id from pros where user_id = auth.uid()));
create policy "leads_insert_auth" on leads for insert
  to authenticated with check (true);
create policy "leads_insert_anon" on leads for insert
  to anon with check (user_id is null);
create policy "leads_pro_update" on leads for update
  using (pro_id in (select id from pros where user_id = auth.uid()));
create policy "leads_admin_update" on leads for update
  using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

-- reviews: public select approved; owner insert; admin moderate
create policy "reviews_public_select" on reviews for select
  using (is_approved or user_id = auth.uid() or current_role_of() = 'admin');
create policy "reviews_insert" on reviews for insert to authenticated with check (user_id = auth.uid());
create policy "reviews_admin_all" on reviews for all
  using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

-- projects / posts: public read published; owner/admin write
create policy "projects_public_select" on projects for select
  using ((is_published and exists (select 1 from pros p where p.id = pro_id and p.is_active and p.verified))
    or current_role_of() = 'admin'
    or pro_id in (select id from pros where user_id = auth.uid()));
create policy "projects_owner_all" on projects for all
  using (pro_id in (select id from pros where user_id = auth.uid())) with check (pro_id in (select id from pros where user_id = auth.uid()));
create policy "projects_admin_all" on projects for all
  using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

create policy "posts_public_select" on posts for select using (published or current_role_of() = 'admin');
create policy "posts_admin_all" on posts for all using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

create policy "ccc_public_select" on city_category_content for select using (true);
create policy "ccc_admin_all" on city_category_content for all using (current_role_of() = 'admin') with check (current_role_of() = 'admin');

create policy "audit_admin_select" on audit_logs for select using (current_role_of() = 'admin');

-- storage policies: pros upload own verification docs; portfolio is public-read, owner-write
create policy "verif_upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'verification-docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "verif_read_admin" on storage.objects for select to authenticated
  using (bucket_id = 'verification-docs' and current_role_of() = 'admin');
create policy "portfolio_read" on storage.objects for select using (bucket_id = 'portfolio');
create policy "portfolio_write" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio');
