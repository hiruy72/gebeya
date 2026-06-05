-- Gebeya (ገበያ) — database schema
-- Run in Supabase SQL editor or via migrations.

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  bio text,
  business_category text check (
    business_category in ('restaurant','hotel','retail','service','other')
  ),
  phone text,
  whatsapp text,
  email text,
  location_data jsonb,
  avatar_url text,
  header_url text,
  is_seller boolean default false,
  is_admin boolean default false,
  verification_status text default 'unverified' check (
    verification_status in ('unverified','pending','verified','rejected')
  ),
  verification_submitted_at timestamptz,
  verification_reviewed_at timestamptz,
  verification_rejection_reason text,
  expo_push_token text,
  followers_count integer default 0,
  following_count integer default 0,
  posts_count integer default 0,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────
-- VERIFICATION REQUESTS
-- ─────────────────────────────────────────
create table if not exists public.verification_requests (
  id uuid default gen_random_uuid() primary key,
  seller_id uuid references public.profiles(id) on delete cascade not null,
  business_name text not null,
  business_category text not null,
  business_registration_number text,
  owner_full_name text not null,
  owner_id_type text check (owner_id_type in ('national_id','passport','driving_license')),
  owner_id_number text not null,
  business_license_url text,
  owner_id_front_url text,
  owner_id_back_url text,
  selfie_with_id_url text,
  address text not null,
  city text not null,
  status text default 'pending' check (
    status in ('pending','approved','rejected')
  ),
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  submitted_at timestamptz default now(),
  reviewed_at timestamptz
);

-- ─────────────────────────────────────────
-- POSTS
-- ─────────────────────────────────────────
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  seller_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  price numeric(10,2),
  currency text default 'ETB',
  description text,
  category text,
  tags text[],
  media jsonb not null default '[]'::jsonb,
  metadata jsonb default '{}'::jsonb,
  is_available boolean default true,
  view_count integer default 0,
  saves_count integer default 0,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────
-- FOLLOWS
-- ─────────────────────────────────────────
create table if not exists public.follows (
  id uuid default gen_random_uuid() primary key,
  follower_id uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(follower_id, following_id)
);

-- ─────────────────────────────────────────
-- SAVES
-- ─────────────────────────────────────────
create table if not exists public.saves (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, post_id)
);

-- ─────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────
create table if not exists public.notifications (
  id uuid default gen_random_uuid() primary key,
  recipient_id uuid references public.profiles(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete set null,
  type text check (
    type in (
      'new_follower',
      'post_saved',
      'verification_approved',
      'verification_rejected',
      'new_post_from_following'
    )
  ),
  post_id uuid references public.posts(id) on delete set null,
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────
-- TRIGGERS: counts
-- ─────────────────────────────────────────
create or replace function public.handle_follow_counts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    update public.profiles set followers_count = followers_count + 1
      where id = NEW.following_id;
    update public.profiles set following_count = following_count + 1
      where id = NEW.follower_id;
  elsif TG_OP = 'DELETE' then
    update public.profiles set followers_count = greatest(followers_count - 1, 0)
      where id = OLD.following_id;
    update public.profiles set following_count = greatest(following_count - 1, 0)
      where id = OLD.follower_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_follow_change on public.follows;
create trigger on_follow_change
  after insert or delete on public.follows
  for each row execute function public.handle_follow_counts();

create or replace function public.handle_post_counts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    update public.profiles set posts_count = posts_count + 1
      where id = NEW.seller_id;
  elsif TG_OP = 'DELETE' then
    update public.profiles set posts_count = greatest(posts_count - 1, 0)
      where id = OLD.seller_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_post_change on public.posts;
create trigger on_post_change
  after insert or delete on public.posts
  for each row execute function public.handle_post_counts();

create or replace function public.handle_saves_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set saves_count = saves_count + 1 where id = NEW.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set saves_count = greatest(saves_count - 1, 0) where id = OLD.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_save_change on public.saves;
create trigger on_save_change
  after insert or delete on public.saves
  for each row execute function public.handle_saves_count();

-- ─────────────────────────────────────────
-- NOTIFICATION TRIGGERS
-- ─────────────────────────────────────────
create or replace function public.handle_new_follower_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (recipient_id, sender_id, type, message)
  values (
    NEW.following_id,
    NEW.follower_id,
    'new_follower',
    'Someone started following you'
  );
  return NEW;
end;
$$;

drop trigger if exists on_new_follower on public.follows;
create trigger on_new_follower
  after insert on public.follows
  for each row execute function public.handle_new_follower_notification();

create or replace function public.handle_post_saved_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seller uuid;
  saver_name text;
begin
  select p.seller_id into seller from public.posts p where p.id = NEW.post_id;
  select pr.display_name into saver_name from public.profiles pr where pr.id = NEW.user_id;
  if seller is not null and seller <> NEW.user_id then
    insert into public.notifications (recipient_id, sender_id, type, post_id, message)
    values (
      seller,
      NEW.user_id,
      'post_saved',
      NEW.post_id,
      coalesce(saver_name, 'Someone') || ' saved your post'
    );
  end if;
  return NEW;
end;
$$;

drop trigger if exists on_post_saved on public.saves;
create trigger on_post_saved
  after insert on public.saves
  for each row execute function public.handle_post_saved_notification();

create or replace function public.handle_new_post_from_following_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seller_name text;
begin
  select display_name into seller_name from public.profiles where id = NEW.seller_id;
  insert into public.notifications (recipient_id, sender_id, type, post_id, message)
  select
    f.follower_id,
    NEW.seller_id,
    'new_post_from_following',
    NEW.id,
    coalesce(seller_name, 'A seller you follow') || ' posted something new'
  from public.follows f
  where f.following_id = NEW.seller_id
    and f.follower_id <> NEW.seller_id;
  return NEW;
end;
$$;

drop trigger if exists on_new_post_followers on public.posts;
create trigger on_new_post_followers
  after insert on public.posts
  for each row execute function public.handle_new_post_from_following_notification();

create or replace function public.handle_verification_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if NEW.status = 'approved' and OLD.status = 'pending' then
    update public.profiles set
      verification_status = 'verified',
      verification_reviewed_at = now(),
      verification_rejection_reason = null
    where id = NEW.seller_id;
    insert into public.notifications (recipient_id, type, message)
    values (
      NEW.seller_id,
      'verification_approved',
      'Congratulations! Your business has been verified on Gebeya.'
    );
  elsif NEW.status = 'rejected' and OLD.status = 'pending' then
    update public.profiles set
      verification_status = 'rejected',
      verification_reviewed_at = now(),
      verification_rejection_reason = NEW.admin_notes
    where id = NEW.seller_id;
    insert into public.notifications (recipient_id, type, message)
    values (
      NEW.seller_id,
      'verification_rejected',
      'Your verification request was not approved. Please check the reason and reapply.'
    );
  end if;
  return NEW;
end;
$$;

drop trigger if exists on_verification_reviewed on public.verification_requests;
create trigger on_verification_reviewed
  after update of status on public.verification_requests
  for each row
  when (OLD.status = 'pending' and NEW.status in ('approved','rejected'))
  execute function public.handle_verification_notification();

-- When seller submits first pending request, sync profile flags (optional safety)
create or replace function public.sync_profile_pending_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if NEW.status = 'pending' then
    update public.profiles
    set
      verification_status = 'pending',
      verification_submitted_at = coalesce(verification_submitted_at, now())
    where id = NEW.seller_id;
  end if;
  return NEW;
end;
$$;

drop trigger if exists on_verification_submit on public.verification_requests;
create trigger on_verification_submit
  after insert on public.verification_requests
  for each row execute function public.sync_profile_pending_verification();

-- ─────────────────────────────────────────
-- RLS
-- ─────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.saves enable row level security;
alter table public.notifications enable row level security;
alter table public.verification_requests enable row level security;

drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles for select using (true);

drop policy if exists "Own insert profile" on public.profiles;
create policy "Own insert profile" on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Own update profile" on public.profiles;
create policy "Own update profile" on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Public read posts" on public.posts;
create policy "Public read posts" on public.posts for select using (true);

drop policy if exists "Seller insert post" on public.posts;
create policy "Seller insert post" on public.posts for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Seller update post" on public.posts;
create policy "Seller update post" on public.posts for update
  using (auth.uid() = seller_id);

drop policy if exists "Seller delete post" on public.posts;
create policy "Seller delete post" on public.posts for delete
  using (auth.uid() = seller_id);

drop policy if exists "Public read follows" on public.follows;
create policy "Public read follows" on public.follows for select using (true);

drop policy if exists "Own follow" on public.follows;
create policy "Own follow" on public.follows for insert
  with check (auth.uid() = follower_id);

drop policy if exists "Own unfollow" on public.follows;
create policy "Own unfollow" on public.follows for delete
  using (auth.uid() = follower_id);

drop policy if exists "Own saves select" on public.saves;
create policy "Own saves select" on public.saves for select
  using (auth.uid() = user_id);

drop policy if exists "Own saves insert" on public.saves;
create policy "Own saves insert" on public.saves for insert
  with check (auth.uid() = user_id);

drop policy if exists "Own saves delete" on public.saves;
create policy "Own saves delete" on public.saves for delete
  using (auth.uid() = user_id);

drop policy if exists "Own notifications select" on public.notifications;
create policy "Own notifications select" on public.notifications for select
  using (auth.uid() = recipient_id);

drop policy if exists "Own notifications insert" on public.notifications;
create policy "Own notifications insert" on public.notifications for insert
  with check (auth.uid() = recipient_id);

drop policy if exists "Own notifications update" on public.notifications;
create policy "Own notifications update" on public.notifications for update
  using (auth.uid() = recipient_id);

drop policy if exists "Own notifications delete" on public.notifications;
create policy "Own notifications delete" on public.notifications for delete
  using (auth.uid() = recipient_id);

drop policy if exists "Own verification request" on public.verification_requests;
create policy "Own verification request" on public.verification_requests for select using (
  auth.uid() = seller_id
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
);

drop policy if exists "Submit verification" on public.verification_requests;
create policy "Submit verification" on public.verification_requests for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Admin update verification" on public.verification_requests;
create policy "Admin update verification" on public.verification_requests for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- Service role / triggers insert notifications — ensure inserts from triggers bypass RLS via security definer functions writing as definer owner (postgres) — OK.

-- Buckets (create in dashboard): avatars, headers, post-images (public), verification-docs (private)
