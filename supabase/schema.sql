-- Apply in Supabase SQL Editor. Enable auth and email sign-in in project settings.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '', age smallint, sex text check (sex in ('female','male','other')),
  height_cm numeric(5,1), weight_kg numeric(5,1), activity numeric(4,2) not null default 1.45,
  goal text not null default 'healthy', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), owner_id uuid references auth.users(id) on delete cascade,
  barcode text, name text not null, brand text, image_url text, ingredients text,
  kcal numeric not null default 0, protein numeric not null default 0, carbs numeric not null default 0, fat numeric not null default 0,
  source text not null default 'manual', created_at timestamptz not null default now()
);
create table if not exists public.custom_products (like public.products including all);
alter table public.custom_products add constraint custom_products_owner_required check(owner_id is not null);
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null, eaten_on date not null default current_date, meal_type text not null, photo_path text, created_at timestamptz not null default now()
);
create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(), meal_id uuid not null references public.meals(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, name text not null, amount_g numeric not null check(amount_g>0),
  kcal numeric not null default 0, protein numeric not null default 0, carbs numeric not null default 0, fat numeric not null default 0
);
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null, description text, servings numeric not null default 1, photo_path text, items jsonb not null default '[]',
  kcal numeric not null default 0, protein numeric not null default 0, carbs numeric not null default 0, fat numeric not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade, recipe_id uuid references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(), check(num_nonnulls(product_id,recipe_id)=1)
);
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  measured_on date not null default current_date, kind text not null, value numeric not null check(value>0), created_at timestamptz not null default now()
);
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  logged_on date not null default current_date, kcal numeric not null default 0, protein numeric not null default 0,
  carbs numeric not null default 0, fat numeric not null default 0, unique(owner_id,logged_on)
);
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  logged_at timestamptz not null default now(), amount_ml integer not null check(amount_ml>0)
);
create table if not exists public.food_history (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, barcode text, name text not null, used_at timestamptz not null default now()
);
-- OFF catalogue is publicly readable. Writes and all personal records are scoped to auth.uid().
alter table public.products enable row level security;
create policy "Public product catalog read" on public.products for select using(owner_id is null or owner_id=auth.uid());
create policy "Users manage own products" on public.products for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());
do $$ declare t text; begin foreach t in array array['profiles','custom_products','meals','recipes','favorites','measurements','daily_logs','water_logs','food_history'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy "Owner access" on public.%I for all using(owner_id=auth.uid()) with check(owner_id=auth.uid())',t);
 end loop; end $$;
alter table public.meal_items enable row level security;
create policy "Meal item owner access" on public.meal_items for all using(exists(select 1 from public.meals m where m.id=meal_id and m.owner_id=auth.uid())) with check(exists(select 1 from public.meals m where m.id=meal_id and m.owner_id=auth.uid()));
create or replace function public.create_profile_for_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id) values(new.id); return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.create_profile_for_new_user();
