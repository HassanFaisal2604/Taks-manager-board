-- Per-browser board isolation (no auth — client id from localStorage)
alter table board_board add column if not exists client_id text;

create unique index if not exists board_board_client_id_unique
  on board_board (client_id)
  where client_id is not null;
