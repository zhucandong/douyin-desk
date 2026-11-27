create table if not exists accounts (
  id text primary key,
  nickname text not null,
  douyin_id text not null unique,
  avatar_color text not null default '#0f766e',
  bio text not null default '',
  notes text not null default '',
  group_name text not null default '未分组',
  status text not null default 'active' check (status in ('active', 'watch', 'disabled')),
  followers integer not null default 0,
  bound_at timestamptz not null default now(),
  data_source text not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists daily_metrics (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  metric_date date not null,
  plays integer not null default 0,
  impressions integer not null default 0,
  intent_leads integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  shares integer not null default 0,
  followers integer not null default 0,
  unique (account_id, metric_date)
);

create index if not exists daily_metrics_date_idx on daily_metrics (metric_date);
create index if not exists daily_metrics_account_idx on daily_metrics (account_id);

create table if not exists lead_sources (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  metric_date date not null,
  source_type text not null check (source_type in ('group', 'video', 'account', 'other')),
  source_label text not null default '',
  lead_count integer not null default 0
);

create index if not exists lead_sources_date_idx on lead_sources (metric_date);

create table if not exists contents (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  title text not null,
  published_at date not null,
  plays integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  shares integer not null default 0,
  intent_leads integer not null default 0
);

create index if not exists contents_account_idx on contents (account_id);
create index if not exists contents_published_idx on contents (published_at);

create table if not exists import_jobs (
  id text primary key,
  filename text not null,
  status text not null default 'success' check (status in ('success', 'partial', 'failed')),
  row_count integer not null default 0,
  mapped_fields text not null default '{}',
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists app_meta (
  key text primary key,
  value text not null
);
