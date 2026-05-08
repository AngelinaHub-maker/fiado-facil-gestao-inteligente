
-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  store_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, store_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.raw_user_meta_data->>'store_name', 'Meu Comércio'));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- CUSTOMERS
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  avatar_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.customers(user_id);
alter table public.customers enable row level security;
create policy "customers all" on public.customers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  stock integer not null default 0,
  category text,
  emoji text,
  created_at timestamptz not null default now()
);
create index on public.products(user_id);
alter table public.products enable row level security;
create policy "products all" on public.products for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- SALES
create type public.payment_method as enum ('cash','card','pix','fiado');
create type public.sale_status as enum ('paid','pending','partial');

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  total numeric(10,2) not null default 0,
  payment_method payment_method not null default 'cash',
  status sale_status not null default 'paid',
  notes text,
  created_at timestamptz not null default now()
);
create index on public.sales(user_id);
create index on public.sales(customer_id);
alter table public.sales enable row level security;
create policy "sales all" on public.sales for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- SALE ITEMS
create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(10,2) not null default 0,
  subtotal numeric(10,2) not null default 0
);
create index on public.sale_items(sale_id);
alter table public.sale_items enable row level security;
create policy "sale_items all" on public.sale_items for all
  using (exists (select 1 from public.sales s where s.id = sale_id and s.user_id = auth.uid()))
  with check (exists (select 1 from public.sales s where s.id = sale_id and s.user_id = auth.uid()));

-- PAYMENTS
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  sale_id uuid references public.sales(id) on delete set null,
  amount numeric(10,2) not null,
  method payment_method not null default 'cash',
  notes text,
  created_at timestamptz not null default now()
);
create index on public.payments(user_id);
create index on public.payments(customer_id);
alter table public.payments enable row level security;
create policy "payments all" on public.payments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
