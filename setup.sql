-- Execute in Supabase SQL Editor. Add ONLY the five actual Auth user UUIDs below after accounts are created.
create table if not exists public.trip_members (user_id uuid primary key references auth.users(id) on delete cascade, display_name text not null);
alter table public.trip_members enable row level security;
create policy "members can read membership" on public.trip_members for select to authenticated using (exists (select 1 from public.trip_members m where m.user_id = (select auth.uid())));
-- NOTE: The policy above is self-referential and can recurse; replace it with a security definer function.
drop policy "members can read membership" on public.trip_members;
create or replace function public.is_trip_member() returns boolean language sql stable security definer set search_path = '' as $$select exists(select 1 from public.trip_members where user_id = (select auth.uid()))$$;
revoke all on function public.is_trip_member() from public;
grant execute on function public.is_trip_member() to authenticated;
create policy "members can read membership" on public.trip_members for select to authenticated using (public.is_trip_member());
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('passports','passports',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']) on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
create policy "trip members list passports" on storage.objects for select to authenticated using (bucket_id='passports' and public.is_trip_member());
create policy "trip members upload passports" on storage.objects for insert to authenticated with check (bucket_id='passports' and public.is_trip_member());
create policy "trip members delete passports" on storage.objects for delete to authenticated using (bucket_id='passports' and public.is_trip_member());
-- AFTER each of the five users has been created under Authentication > Users:
-- insert into public.trip_members(user_id,display_name) values ('USER_UUID_HERE','Francesco D''Amico');
-- Repeat for Corrado Macor, Filippo Pescali, Carlo Locatelli, Alessandro Invernizzi.
-- Never add an anonymous insert policy to trip_members. Do not enable public access to the bucket.
