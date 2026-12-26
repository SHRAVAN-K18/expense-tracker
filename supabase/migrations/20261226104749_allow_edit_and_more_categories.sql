grant update (name, amount, category, date) on public.expenses to authenticated;

create policy "Users can edit own expenses" on public.expenses
    for update to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

alter table public.expenses
    drop constraint expenses_category_check,
    add constraint expenses_category_check check (category in
        ('Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'));
