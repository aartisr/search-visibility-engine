create table if not exists public.engine_records (
  id uuid primary key,
  project_key text not null,
  project_name text not null,
  primary_domain text not null,
  stage text not null,
  artifact_type text not null,
  source_mode text not null,
  proof jsonb not null default '{}'::jsonb,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists engine_records_project_key_idx
  on public.engine_records (project_key, created_at desc);

create index if not exists engine_records_stage_idx
  on public.engine_records (stage, created_at desc);
