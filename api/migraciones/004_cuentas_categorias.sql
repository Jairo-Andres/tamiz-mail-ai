-- Categorías propias de cada cuenta y cuentas conectadas desde el panel.
create table account_categories (
  account varchar(60) primary key,
  version varchar(64) not null,
  data json not null,
  updated_at timestamptz not null default now()
);

-- No guarda la clave: se calcula con SESSION_SECRET, el nombre y este valor.
create table accounts (
  name varchar(60) primary key,
  salt varchar(64) not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table account_categories enable row level security;
alter table accounts enable row level security;
