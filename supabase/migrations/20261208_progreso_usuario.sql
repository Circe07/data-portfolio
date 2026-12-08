-- Progreso de la ruta por usuario (aplicada en el proyecto Supabase «ruta-analista»).
create table public.progreso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  datos jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now()
);
comment on table public.progreso is 'Progreso de la ruta de analista (un registro por usuario)';
alter table public.progreso enable row level security;
create policy "leer mi progreso" on public.progreso for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mi progreso" on public.progreso for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mi progreso" on public.progreso for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar mi progreso" on public.progreso for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.progreso to authenticated;
revoke all on public.progreso from anon;
