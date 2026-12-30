create table public.users (
    id uuid primary key references auth.users (id) on delete cascade,
    email text unique,
    display_name text,
    avatar_url text,
    created_at timestamptz not null default now()
);

alter table public.users enable row level security;

create policy "Users can read their own profile"
    on public.users for select
    to authenticated
    using ((select auth.uid()) = id);

create policy "Users can update their own profile"
    on public.users for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);

grant select on public.users to authenticated;
grant update (display_name, avatar_url) on public.users to authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.users (id, email)
    values (new.id, new.email)
    on conflict (id) do update set email = excluded.email;
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert or update of email on auth.users
    for each row execute function public.handle_new_user();

insert into public.users (id, email)
select id, email
from auth.users
on conflict (id) do update set email = excluded.email;

create table public.weddings (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references public.users (id) on delete cascade,
    name text not null check (length(trim(name)) > 0),
    wedding_date date,
    location text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index weddings_owner_id_idx on public.weddings (owner_id);
alter table public.weddings enable row level security;

create policy "Wedding owners can read their weddings"
    on public.weddings for select
    to authenticated
    using ((select auth.uid()) = owner_id);

create policy "Users can create weddings they own"
    on public.weddings for insert
    to authenticated
    with check ((select auth.uid()) = owner_id);

create policy "Wedding owners can update their weddings"
    on public.weddings for update
    to authenticated
    using ((select auth.uid()) = owner_id)
    with check ((select auth.uid()) = owner_id);

create policy "Wedding owners can delete their weddings"
    on public.weddings for delete
    to authenticated
    using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.weddings to authenticated;

create table public.categories (
    id uuid primary key default gen_random_uuid(),
    wedding_id uuid not null references public.weddings (id) on delete cascade,
    name text not null check (length(trim(name)) > 0),
    created_at timestamptz not null default now(),
    constraint categories_wedding_name_key unique (wedding_id, name),
    constraint categories_id_wedding_key unique (id, wedding_id)
);

create index categories_wedding_id_idx on public.categories (wedding_id);
alter table public.categories enable row level security;

create policy "Wedding owners can read categories"
    on public.categories for select
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = categories.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can create categories"
    on public.categories for insert
    to authenticated
    with check (
        exists (
            select 1
            from public.weddings
            where weddings.id = categories.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can update categories"
    on public.categories for update
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = categories.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1
            from public.weddings
            where weddings.id = categories.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can delete categories"
    on public.categories for delete
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = categories.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

grant select, insert, update, delete on public.categories to authenticated;

create table public.purchases (
    id uuid primary key default gen_random_uuid(),
    wedding_id uuid not null references public.weddings (id) on delete cascade,
    category_id uuid not null,
    created_by uuid not null default auth.uid()
        references public.users (id) on delete restrict,
    name text not null check (length(trim(name)) > 0),
    amount numeric(12, 2) not null check (amount >= 0),
    currency text not null default 'USD'
        check (currency ~ '^[A-Z]{3}$'),
    purchased_on date not null default current_date,
    notes text,
    created_at timestamptz not null default now(),
    constraint purchases_category_wedding_fkey
        foreign key (category_id, wedding_id)
        references public.categories (id, wedding_id)
        on delete restrict
);

create index purchases_wedding_id_idx on public.purchases (wedding_id);
create index purchases_created_by_idx on public.purchases (created_by);
alter table public.purchases enable row level security;

create policy "Wedding owners can read purchases"
    on public.purchases for select
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = purchases.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can create purchases"
    on public.purchases for insert
    to authenticated
    with check (
        created_by = (select auth.uid())
        and exists (
            select 1
            from public.weddings
            where weddings.id = purchases.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can update purchases"
    on public.purchases for update
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = purchases.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1
            from public.weddings
            where weddings.id = purchases.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

create policy "Wedding owners can delete purchases"
    on public.purchases for delete
    to authenticated
    using (
        exists (
            select 1
            from public.weddings
            where weddings.id = purchases.wedding_id
              and weddings.owner_id = (select auth.uid())
        )
    );

grant select, insert, update, delete on public.purchases to authenticated;
