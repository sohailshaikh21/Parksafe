-- 1. Enums
create type user_role as enum ('visitor', 'driver', 'host', 'volunteer', 'admin');
create type vehicle_type as enum ('bike', 'small_car', 'suv');

-- 2. Profiles table
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role user_role not null default 'driver',
  created_at timestamptz not null default now()
);

-- 3. Vehicles table
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plate_number text not null,
  vehicle_type vehicle_type not null,
  created_at timestamptz not null default now()
);

-- 4. Signup trigger: naya user hamesha driver
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    'driver'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 5. Role change block trigger (koi khud role na badal sake, sirf service_role/admin DB se)
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role <> old.role and current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'You cannot change your own role';
  end if;
  return new;
end;
$$;

create trigger prevent_role_change_trigger
before update on public.profiles
for each row execute function public.prevent_role_change();

-- 6. RLS enable
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;

-- 7. Profiles policies
create policy "Users read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Admins read all profiles"
on public.profiles for select
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

create policy "Admins update all profiles"
on public.profiles for update
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

-- 8. Vehicles policies (user apni gaadiyan manage kare)
create policy "Users read own vehicles"
on public.vehicles for select
using (auth.uid() = user_id);

create policy "Users insert own vehicles"
on public.vehicles for insert
with check (auth.uid() = user_id);

create policy "Users update own vehicles"
on public.vehicles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users delete own vehicles"
on public.vehicles for delete
using (auth.uid() = user_id);