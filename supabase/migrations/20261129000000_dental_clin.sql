-- =====================================================================
--  Dental Clin – Clínica Odontológica · Banco de dados (Supabase)
--
--  Como usar:
--    • Supabase → SQL Editor → cole este arquivo inteiro → Run
--      (ou, com a Supabase CLI: `supabase link` e `supabase db push`).
--    • Depois crie o primeiro administrador (instruções no final do arquivo).
--
--  Conteúdo:
--    1. Papéis (admin) + funções has_role / is_admin
--    2. Procedimentos
--    3. Agendamentos (com validação do agendamento público)
--    4. Bloqueios de horário
--    5. Comandas (total calculado no banco)
--    6. Funções públicas de disponibilidade (sem dados pessoais)
--    7. RLS (Row Level Security) e permissões
--    8. Realtime (agenda do painel atualiza sozinha)
--    9. Dados iniciais (procedimentos)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Papéis
-- ---------------------------------------------------------------------
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

-- SECURITY DEFINER: consulta user_roles sem esbarrar na RLS (evita recursão nas policies)
create or replace function public.has_role(_uid uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _uid and role = _role)
$$;

-- Atalho usado nas policies e pelo painel: o usuário logado é admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'admin')
$$;

-- ---------------------------------------------------------------------
-- 2. Procedimentos
-- ---------------------------------------------------------------------
create table public.procedures (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  price numeric(10, 2) not null default 0 check (price >= 0),
  duration_min int not null default 60 check (duration_min between 5 and 600),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Agendamentos
-- ---------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  phone text not null,
  procedure_id uuid references public.procedures on delete set null,
  procedure_name text not null,
  date date not null,
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  notes text,
  status text not null default 'pendente'
    check (status in ('pendente', 'confirmado', 'concluido', 'cancelado')),
  created_at timestamptz not null default now()
);

-- Um horário só pode ter UM agendamento ativo. Agendamentos cancelados liberam
-- o horário (por isso é um índice único parcial, e não um unique(date, time) simples).
create unique index appointments_slot_unique
  on public.appointments (date, time)
  where status <> 'cancelado';

create index appointments_date_idx on public.appointments (date, time);
create index appointments_phone_idx on public.appointments (phone);

-- ---------------------------------------------------------------------
-- 4. Bloqueios de horário (time nulo = dia inteiro bloqueado)
-- ---------------------------------------------------------------------
create table public.blocked_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time text check (time is null or time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  reason text,
  created_at timestamptz not null default now(),
  unique nulls not distinct (date, time)
);

create index blocked_slots_date_idx on public.blocked_slots (date);

-- ---------------------------------------------------------------------
-- 5. Comandas
-- ---------------------------------------------------------------------
create table public.comandas (
  id uuid primary key default gen_random_uuid(),
  number serial unique,
  appointment_id uuid references public.appointments on delete set null,
  patient_name text not null check (char_length(btrim(patient_name)) between 2 and 120),
  phone text,
  cpf text,
  -- [{ "procedure_id": uuid|null, "name": text, "qty": number, "unit_price": number }]
  items jsonb not null default '[]' check (jsonb_typeof(items) = 'array'),
  discount numeric(10, 2) not null default 0 check (discount >= 0),
  payment_method text not null default 'Pix',
  installments int not null default 1 check (installments between 1 and 24),
  notes text,
  total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index comandas_created_at_idx on public.comandas (created_at desc);

-- Valida os itens e calcula o total no próprio banco (o valor nunca diverge dos itens)
create or replace function public.comandas_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  _subtotal numeric(12, 2);
begin
  if exists (
    select 1
    from jsonb_array_elements(new.items) as item
    where jsonb_typeof(item) <> 'object'
       or coalesce(btrim(item ->> 'name'), '') = ''
       or coalesce(item ->> 'qty', '') !~ '^[0-9]+(\.[0-9]+)?$'
       or coalesce(item ->> 'unit_price', '') !~ '^[0-9]+(\.[0-9]+)?$'
       or (item ->> 'qty')::numeric <= 0
  ) then
    raise exception 'Itens da comanda inválidos: informe nome, quantidade e valor de cada item.'
      using errcode = 'P0001';
  end if;

  select coalesce(sum(round((item ->> 'qty')::numeric * (item ->> 'unit_price')::numeric, 2)), 0)
    into _subtotal
    from jsonb_array_elements(new.items) as item;

  new.discount := least(coalesce(new.discount, 0), _subtotal);
  new.total := greatest(_subtotal - new.discount, 0);
  new.updated_at := now();
  if new.payment_method <> 'Cartão de crédito' then
    new.installments := 1;
  end if;
  return new;
end;
$$;

create trigger comandas_before_write
  before insert or update on public.comandas
  for each row execute function public.comandas_before_write();

-- ---------------------------------------------------------------------
-- 6. Regras de agenda e disponibilidade
-- ---------------------------------------------------------------------

-- Horários de atendimento (espelha src/lib/schedule.ts):
--   seg–sex 08h às 18h sem 12h (último horário 17h) · sábado até 11h · domingo fechado
create or replace function public.clinic_slots(_date date)
returns text[]
language sql
immutable
set search_path = public
as $$
  select case extract(isodow from _date)::int
    when 7 then '{}'::text[]
    when 6 then array['08:00', '09:00', '10:00', '11:00']
    else array['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']
  end
$$;

-- Horários ocupados/bloqueados de um dia. Retorna SOMENTE os horários —
-- nenhum dado pessoal dos pacientes é exposto.
create or replace function public.get_busy_slots(_date date)
returns text[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(s.slot order by s.slot), '{}'::text[])
  from unnest(public.clinic_slots(_date)) as s(slot)
  where exists (
          select 1 from public.blocked_slots b
          where b.date = _date and (b.time is null or b.time = s.slot)
        )
     or exists (
          select 1 from public.appointments a
          where a.date = _date and a.time = s.slot and a.status <> 'cancelado'
        )
$$;

-- Dias sem nenhum horário livre (lotados ou bloqueados) num intervalo (máx. 120 dias).
create or replace function public.get_unavailable_days(_from date, _to date)
returns date[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(g.d::date order by g.d), '{}'::date[])
  from generate_series(_from, least(_to, _from + 120), interval '1 day') as g(d)
  where cardinality(public.clinic_slots(g.d::date)) > 0
    and cardinality(public.get_busy_slots(g.d::date)) >= cardinality(public.clinic_slots(g.d::date))
$$;

-- Validação de todo agendamento feito pelo site (público).
-- Administradores podem lançar encaixes/horários manuais livremente.
create or replace function public.appointments_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _now timestamp := now() at time zone 'America/Fortaleza';
  _today date := _now::date;
  _now_time text := to_char(_now, 'HH24:MI');
  _procedure_name text;
begin
  -- Normalização (vale para todos)
  new.patient_name := btrim(regexp_replace(coalesce(new.patient_name, ''), '\s+', ' ', 'g'));
  new.phone := regexp_replace(coalesce(new.phone, ''), '\D', '', 'g');
  new.notes := nullif(btrim(coalesce(new.notes, '')), '');

  if public.is_admin() then
    if new.procedure_id is not null and coalesce(btrim(new.procedure_name), '') = '' then
      select name into new.procedure_name from public.procedures where id = new.procedure_id;
    end if;
    return new;
  end if;

  -- A partir daqui: agendamento público pelo site
  new.status := 'pendente';
  new.created_at := now();

  if char_length(new.patient_name) < 3 or char_length(new.patient_name) > 120 then
    raise exception 'Informe seu nome completo.' using errcode = 'P0001';
  end if;

  if char_length(new.phone) not between 10 and 13 then
    raise exception 'Informe um telefone válido com DDD.' using errcode = 'P0001';
  end if;

  if new.notes is not null and char_length(new.notes) > 500 then
    raise exception 'A observação deve ter no máximo 500 caracteres.' using errcode = 'P0001';
  end if;

  if new.procedure_id is null then
    raise exception 'Selecione um tratamento.' using errcode = 'P0001';
  end if;

  select p.name into _procedure_name
  from public.procedures p
  where p.id = new.procedure_id and p.active;

  if _procedure_name is null then
    raise exception 'Este tratamento não está disponível para agendamento online.' using errcode = 'P0001';
  end if;
  new.procedure_name := _procedure_name;

  if new.date < _today or new.date > _today + 90 then
    raise exception 'Escolha uma data entre hoje e os próximos 90 dias.' using errcode = 'P0001';
  end if;

  if not (new.time = any (public.clinic_slots(new.date))) then
    raise exception 'Horário fora do expediente da clínica.' using errcode = 'P0001';
  end if;

  if new.date = _today and new.time <= _now_time then
    raise exception 'Este horário já passou. Escolha outro horário.' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.blocked_slots b
    where b.date = new.date and (b.time is null or b.time = new.time)
  ) then
    raise exception 'Horário indisponível. Escolha outro horário.' using errcode = 'P0001';
  end if;

  -- Proteção contra abuso: no máximo 3 agendamentos pendentes futuros por telefone
  if (
    select count(*) from public.appointments a
    where a.phone = new.phone and a.status = 'pendente' and a.date >= _today
  ) >= 3 then
    raise exception 'Você já possui agendamentos pendentes. Fale com a clínica pelo WhatsApp.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger appointments_before_insert
  before insert on public.appointments
  for each row execute function public.appointments_before_insert();

-- ---------------------------------------------------------------------
-- 7. RLS e permissões
-- ---------------------------------------------------------------------
alter table public.user_roles enable row level security;
alter table public.procedures enable row level security;
alter table public.appointments enable row level security;
alter table public.blocked_slots enable row level security;
alter table public.comandas enable row level security;

-- user_roles: cada usuário lê apenas os próprios papéis. Conceder/remover papéis
-- somente pelo SQL Editor (ninguém consegue se promover a admin pela API).
create policy "user_roles: ler os próprios papéis"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

-- procedures: leitura pública apenas dos ativos; escrita somente admin
create policy "procedures: leitura pública dos ativos"
  on public.procedures for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "procedures: admin cria"
  on public.procedures for insert to authenticated
  with check ((select public.is_admin()));
create policy "procedures: admin edita"
  on public.procedures for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "procedures: admin exclui"
  on public.procedures for delete to authenticated
  using ((select public.is_admin()));

-- appointments: público só pode INSERIR (validado pelo trigger); ler/editar/excluir só admin
create policy "appointments: público agenda"
  on public.appointments for insert to anon, authenticated
  with check (status = 'pendente' or (select public.is_admin()));
create policy "appointments: admin lê"
  on public.appointments for select to authenticated
  using ((select public.is_admin()));
create policy "appointments: admin edita"
  on public.appointments for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "appointments: admin exclui"
  on public.appointments for delete to authenticated
  using ((select public.is_admin()));

-- blocked_slots e comandas: somente admin
create policy "blocked_slots: somente admin"
  on public.blocked_slots for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "comandas: somente admin"
  on public.comandas for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Privilégios mínimos (a RLS continua valendo por cima disso)
revoke all on public.user_roles, public.procedures, public.appointments, public.blocked_slots, public.comandas
  from anon, authenticated;
grant select on public.procedures to anon, authenticated;
grant insert on public.appointments to anon, authenticated;
grant select on public.user_roles to authenticated;
grant insert, update, delete on public.procedures to authenticated;
grant select, update, delete on public.appointments to authenticated;
grant select, insert, update, delete on public.blocked_slots, public.comandas to authenticated;
grant usage, select on sequence public.comandas_number_seq to authenticated;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
revoke execute on function public.appointments_before_insert() from public, anon, authenticated;
revoke execute on function public.comandas_before_write() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.clinic_slots(date) to anon, authenticated;
grant execute on function public.get_busy_slots(date) to anon, authenticated;
grant execute on function public.get_unavailable_days(date, date) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. Realtime: o painel recebe novos agendamentos ao vivo (respeita a RLS)
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.appointments;
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Dados iniciais
-- ---------------------------------------------------------------------
insert into public.procedures (name, price, duration_min)
select v.name, v.price, v.duration_min
from (
  values
    ('Avaliação', 100.00, 60),
    ('Lentes de contato (elemento)', 1200.00, 120),
    ('Faceta em resina', 450.00, 90),
    ('Restauração indireta', 800.00, 90),
    ('Clareamento', 900.00, 60),
    ('Limpeza', 180.00, 60),
    ('Manutenção ortodôntica', 150.00, 30),
    ('Implante', 3500.00, 120)
) as v(name, price, duration_min)
where not exists (select 1 from public.procedures);

-- =====================================================================
--  PRIMEIRO ADMINISTRADOR
--  1) Supabase → Authentication → Users → "Add user" → informe e-mail e senha
--     (marque "Auto Confirm User").
--  2) Rode no SQL Editor, trocando o e-mail:
--
--     insert into public.user_roles (user_id, role)
--     select id, 'admin' from auth.users where email = 'seu-email@exemplo.com';
--
--  3) Em Authentication → Sign In / Providers, desative "Allow new users to sign up"
--     para que ninguém crie contas pelo site.
-- =====================================================================
