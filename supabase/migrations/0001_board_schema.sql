-- Run in Supabase Dashboard → SQL Editor

create table if not exists board_board (
  id serial primary key,
  title varchar(200) not null,
  created_at timestamptz not null default now(),
  client_id text unique
);

create table if not exists board_column (
  id serial primary key,
  title varchar(200) not null,
  position int not null default 0,
  color varchar(7) not null default '#5e6ad2',
  board_id int not null references board_board(id) on delete cascade
);

create table if not exists board_card (
  id serial primary key,
  title varchar(200) not null,
  description text not null default '',
  position int not null default 0,
  color varchar(7) not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  column_id int not null references board_column(id) on delete cascade
);

create table if not exists board_comment (
  id serial primary key,
  body text not null,
  created_at timestamptz not null default now(),
  card_id int not null references board_card(id) on delete cascade
);

create table if not exists board_issue (
  id serial primary key,
  title varchar(200) not null,
  description text not null default '',
  priority varchar(10) not null default 'medium',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  column_id int not null references board_column(id) on delete restrict,
  card_id int unique references board_card(id) on delete cascade
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists board_card_updated_at on board_card;
create trigger board_card_updated_at
  before update on board_card
  for each row execute function set_updated_at();

drop trigger if exists board_issue_updated_at on board_issue;
create trigger board_issue_updated_at
  before update on board_issue
  for each row execute function set_updated_at();

alter table board_board enable row level security;
alter table board_column enable row level security;
alter table board_card enable row level security;
alter table board_comment enable row level security;
alter table board_issue enable row level security;

create policy "board_board_anon" on board_board for all to anon using (true) with check (true);
create policy "board_column_anon" on board_column for all to anon using (true) with check (true);
create policy "board_card_anon" on board_card for all to anon using (true) with check (true);
create policy "board_comment_anon" on board_comment for all to anon using (true) with check (true);
create policy "board_issue_anon" on board_issue for all to anon using (true) with check (true);
