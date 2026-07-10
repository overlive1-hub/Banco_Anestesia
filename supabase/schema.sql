-- Banco de preguntas - Anestesiología
-- Pega este archivo completo en Supabase -> SQL Editor -> Run

create extension if not exists "pgcrypto";

create table if not exists topics (
  id text primary key,          -- ej: 'Ventilación Mecánica' (el nombre del tema es el id)
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists questions (
  id text primary key,          -- ej: 'vm-01', viene del JSON original
  topic_id text not null references topics(id) on delete cascade,
  question text not null,
  options jsonb not null,       -- array de 4 strings (A-D)
  correct_index int not null check (correct_index between 0 and 3),
  hint text,
  explanation_correct text,
  explanation_wrong text,
  reference text,               -- referencia/paper, opcional (lo llena el admin)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists questions_topic_id_idx on questions(topic_id);

-- Row Level Security: nadie puede tocar la tabla salvo lo que permiten las políticas
alter table topics enable row level security;
alter table questions enable row level security;

-- Cualquier visitante puede LEER (la app de estudio no requiere login)
create policy "topics_select_public" on topics
  for select using (true);

create policy "questions_select_public" on questions
  for select using (true);

-- Solo un usuario autenticado (el admin, creado en Authentication -> Users)
-- puede crear, editar o borrar preguntas y temas.
create policy "topics_admin_write" on topics
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "questions_admin_write" on questions
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Mantiene updated_at al día en cada edición
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists questions_set_updated_at on questions;
create trigger questions_set_updated_at
  before update on questions
  for each row execute function set_updated_at();
