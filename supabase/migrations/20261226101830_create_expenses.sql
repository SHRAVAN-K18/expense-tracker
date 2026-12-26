create table public.expenses (
    id         bigint generated always as identity primary key,
    user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
    name       text not null check (char_length(name) between 1 and 200),
    amount     numeric(12, 2) not null check (amount > 0),
    category   text not null check (category in ('Food', 'Transport', 'Entertainment', 'Other')),
    date       date not null,
    created_at timestamptz not null default now()
);

create index expenses_user_id_date_idx on public.expenses (user_id, date desc);

-- Row Level Security replaces the "WHERE user_id = ..." checks from the PHP code.
alter table public.expenses enable row level security;

revoke all on public.expenses from anon, authenticated;
grant select, insert, delete on public.expenses to authenticated;

create policy "Users can view own expenses" on public.expenses
    for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users can add own expenses" on public.expenses
    for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users can delete own expenses" on public.expenses
    for delete to authenticated using ((select auth.uid()) = user_id);
