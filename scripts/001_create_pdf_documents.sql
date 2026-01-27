-- Create profiles table that references auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (
    new.id,
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Create pdf_documents table for tracking document history
create table if not exists public.pdf_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  original_size bigint,
  processed_size bigint,
  operation text not null,
  status text default 'completed',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.pdf_documents enable row level security;

create policy "pdf_documents_select_own" on public.pdf_documents for select using (auth.uid() = user_id);
create policy "pdf_documents_insert_own" on public.pdf_documents for insert with check (auth.uid() = user_id);
create policy "pdf_documents_update_own" on public.pdf_documents for update using (auth.uid() = user_id);
create policy "pdf_documents_delete_own" on public.pdf_documents for delete using (auth.uid() = user_id);

-- Create index for faster queries
create index if not exists pdf_documents_user_id_idx on public.pdf_documents(user_id);
create index if not exists pdf_documents_created_at_idx on public.pdf_documents(created_at desc);
