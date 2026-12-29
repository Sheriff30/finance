-- Finance, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists finance;
grant usage on schema finance to anon, authenticated, service_role;

create domain finance.theme as text check (
  value in ('green', 'yellow', 'cyan', 'navy', 'red', 'purple', 'turquoise', 'brown', 'magenta', 'blue', 'navy-grey', 'army', 'gold', 'orange')
);
create domain finance.category as text check (
  value in ('entertainment', 'bills', 'groceries', 'dining-out', 'transportation', 'personal-care', 'education', 'lifestyle', 'shopping', 'general')
);

create table finance.accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- What the person had before their first transaction here.
  opening numeric(14, 2) not null default 0
);
create table finance.transactions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  -- The name of a picture that ships with the site.
  avatar text check (avatar ~ '^[a-z-]{1,40}$'),
  category finance.category not null,
  day date not null,
  amount numeric(12, 2) not null check (amount <> 0 and abs(amount) <= 9999999.99),
  is_recurring boolean not null default false,
  position bigint generated always as identity
);
create table finance.budgets (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  category finance.category not null,
  maximum numeric(12, 2) not null check (maximum > 0 and maximum <= 9999999.99),
  theme finance.theme not null,
  position bigint generated always as identity,
  unique (user_id, category),
  unique (user_id, theme)
);
create table finance.pots (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  target numeric(12, 2) not null check (target > 0 and target <= 9999999.99),
  total numeric(12, 2) not null default 0 check (total >= 0),
  theme finance.theme not null,
  position bigint generated always as identity,
  unique (user_id, theme)
);
create index transactions_user_id_idx on finance.transactions (user_id, day desc, position desc);

alter table finance.accounts enable row level security;
alter table finance.transactions enable row level security;
alter table finance.budgets enable row level security;
alter table finance.pots enable row level security;

-- Read directly, written only through the functions below.
grant select on finance.accounts, finance.transactions, finance.budgets, finance.pots to authenticated;
create policy "People see their own account" on finance.accounts for select to authenticated using (user_id = (select auth.uid()));
create policy "People see their own transactions" on finance.transactions for select to authenticated using (user_id = (select auth.uid()));
create policy "People see their own budgets" on finance.budgets for select to authenticated using (user_id = (select auth.uid()));
create policy "People see their own pots" on finance.pots for select to authenticated using (user_id = (select auth.uid()));

-- Everything a person writes waits its turn, so money can't be spent twice and limits can't be raced past.
create function finance.take_turn() returns uuid
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unknown' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('finance' || auth.uid()::text, 0));
  return auth.uid();
end;
$$;

-- What there is to spend: money in a pot is set aside.
create function finance.balance(person uuid) returns numeric
language sql stable set search_path = '' as $$
  select coalesce((select a.opening from finance.accounts a where a.user_id = person), 0)
    + coalesce((select sum(t.amount) from finance.transactions t where t.user_id = person), 0)
    - coalesce((select sum(p.total) from finance.pots p where p.user_id = person), 0);
$$;

create function finance.save_transaction(
  transaction_id uuid, name text, avatar text, category text, day date, amount numeric, is_recurring boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if exists (select 1 from finance.transactions t where t.id = transaction_id and t.user_id <> me) then
    raise exception 'unknown' using errcode = '42501';
  end if;
  update finance.transactions t set
    name = save_transaction.name, avatar = save_transaction.avatar, category = save_transaction.category, day = save_transaction.day,
    amount = save_transaction.amount, is_recurring = save_transaction.is_recurring
  where t.id = transaction_id;
  if found then return; end if;
  if (select count(*) from finance.transactions t where t.user_id = me) >= 5000 then raise exception 'too_many' using errcode = 'P0001'; end if;
  insert into finance.transactions (id, user_id, name, avatar, category, day, amount, is_recurring)
  values (transaction_id, me, save_transaction.name, save_transaction.avatar, save_transaction.category, save_transaction.day,
    save_transaction.amount, save_transaction.is_recurring);
end;
$$;

create function finance.delete_transaction(transaction_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  delete from finance.transactions t where t.id = transaction_id and t.user_id = me;
end;
$$;

-- One budget to a category and one to a colour, so ten at most.
create function finance.save_budget(budget_id uuid, category text, maximum numeric, theme text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if exists (select 1 from finance.budgets b where b.id = budget_id and b.user_id <> me) then raise exception 'unknown' using errcode = '42501'; end if;
  insert into finance.budgets as b (id, user_id, category, maximum, theme)
  values (budget_id, me, save_budget.category, save_budget.maximum, save_budget.theme)
  on conflict (id) do update set category = excluded.category, maximum = excluded.maximum, theme = excluded.theme;
end;
$$;

create function finance.delete_budget(budget_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  delete from finance.budgets b where b.id = budget_id and b.user_id = me;
end;
$$;

-- A pot's money only moves through move_pot_money.
create function finance.save_pot(pot_id uuid, name text, target numeric, theme text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if exists (select 1 from finance.pots p where p.id = pot_id and p.user_id <> me) then raise exception 'unknown' using errcode = '42501'; end if;
  insert into finance.pots as p (id, user_id, name, target, theme)
  values (pot_id, me, save_pot.name, save_pot.target, save_pot.theme)
  on conflict (id) do update set name = excluded.name, target = excluded.target, theme = excluded.theme;
end;
$$;

-- Above zero into the pot, out of the balance; below zero back again. Neither can go under zero this way.
create function finance.move_pot_money(pot_id uuid, amount numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if move_pot_money.amount > 0 and move_pot_money.amount > finance.balance(me) then raise exception 'not_enough' using errcode = 'P0001'; end if;
  update finance.pots p set total = p.total + round(move_pot_money.amount, 2)
  where p.id = pot_id and p.user_id = me and p.total + move_pot_money.amount >= 0;
  if not found then raise exception 'not_enough' using errcode = 'P0001'; end if;
end;
$$;

-- What was in it is back in the balance, which leaves pots out.
create function finance.delete_pot(pot_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  delete from finance.pots p where p.id = pot_id and p.user_id = me;
end;
$$;

create function finance.set_balance(amount numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if set_balance.amount is null or abs(set_balance.amount) > 9999999.99 then raise exception 'invalid' using errcode = '22023'; end if;
  insert into finance.accounts as a (user_id, opening) values (me, set_balance.amount - finance.balance(me))
  on conflict (user_id) do update set opening = a.opening + excluded.opening;
end;
$$;

-- Fills an account that has nothing in it yet with the sample numbers.
create function finance.fill(opening numeric, transactions jsonb, budgets jsonb, pots jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := finance.take_turn();
begin
  if exists (select 1 from finance.transactions t where t.user_id = me) or exists (select 1 from finance.budgets b where b.user_id = me)
    or exists (select 1 from finance.pots p where p.user_id = me) then
    raise exception 'not_empty' using errcode = 'P0001';
  end if;
  if jsonb_array_length(fill.transactions) > 200 then raise exception 'invalid' using errcode = '22023'; end if;
  insert into finance.accounts as a (user_id, opening) values (me, fill.opening) on conflict (user_id) do update set opening = excluded.opening;
  -- They come newest first, and the newest gets the last position.
  insert into finance.transactions (id, user_id, name, avatar, category, day, amount, is_recurring)
  select (e ->> 'id')::uuid, me, e ->> 'name', e ->> 'avatar', e ->> 'category', (e ->> 'day')::date, (e ->> 'amount')::numeric, (e ->> 'isRecurring')::boolean
  from jsonb_array_elements(fill.transactions) with ordinality as l (e, place) order by place desc;
  insert into finance.budgets (id, user_id, category, maximum, theme)
  select (e ->> 'id')::uuid, me, e ->> 'category', (e ->> 'maximum')::numeric, e ->> 'theme'
  from jsonb_array_elements(fill.budgets) with ordinality as l (e, place) order by place;
  insert into finance.pots (id, user_id, name, target, total, theme)
  select (e ->> 'id')::uuid, me, e ->> 'name', (e ->> 'target')::numeric, (e ->> 'total')::numeric, e ->> 'theme'
  from jsonb_array_elements(fill.pots) with ordinality as l (e, place) order by place;
end;
$$;

revoke execute on all functions in schema finance from public;
grant execute on function finance.save_transaction, finance.delete_transaction, finance.save_budget, finance.delete_budget, finance.save_pot,
  finance.move_pot_money, finance.delete_pot, finance.set_balance, finance.fill to authenticated;
