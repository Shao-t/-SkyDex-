-- SkyDex：flight_logs / achievement_states 的 RLS 與資料限制
-- 用法：整份貼到 Supabase SQL Editor 執行。可重複執行。
-- 整份包在一個交易裡：任何一步失敗就全部不生效。

-- ═══ 0. 執行前檢查（請先單獨執行，結果要留底） ═══
-- select relname, relrowsecurity from pg_class
--  where oid in ('public.flight_logs'::regclass, 'public.achievement_states'::regclass);
-- select tablename, policyname, cmd, roles, qual, with_check from pg_policies
--  where schemaname = 'public' and tablename in ('flight_logs','achievement_states');
-- -- 下面兩個查詢若有結果，代表舊資料不符合限制，需先修正資料，否則第 2 段會失敗：
-- select id, dep_iata, arr_iata, length(flight_no) as flight_no_len, length(note) as note_len, flight_date
--   from public.flight_logs
--  where dep_iata !~ '^[A-Z]{3}$' or arr_iata !~ '^[A-Z]{3}$'
--     or length(flight_no) > 20 or length(note) > 500
--     or flight_date::text !~ '^\d{4}-\d{2}-\d{2}$';
-- select user_id, count(*) from public.achievement_states group by user_id having count(*) > 1;

begin;

-- ═══ 1. RLS ═══
alter table public.flight_logs enable row level security;
alter table public.achievement_states enable row level security;

-- 先移除這兩張表上「所有」既有 policy：多條 permissive policy 是 OR 關係，
-- 只要留著一條寬鬆的舊 policy，下面的限制就形同虛設。
do $$
declare p record;
begin
  for p in select tablename, policyname from pg_policies
            where schemaname = 'public' and tablename in ('flight_logs','achievement_states')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy flight_logs_select_own on public.flight_logs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy flight_logs_insert_own on public.flight_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy flight_logs_update_own on public.flight_logs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy flight_logs_delete_own on public.flight_logs
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy achievement_states_select_own on public.achievement_states
  for select to authenticated using ((select auth.uid()) = user_id);
create policy achievement_states_insert_own on public.achievement_states
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy achievement_states_update_own on public.achievement_states
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy achievement_states_delete_own on public.achievement_states
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 效能：RLS 與前端都以 user_id 篩選，補上索引
create index if not exists flight_logs_user_id_idx on public.flight_logs (user_id);

-- 縱深防禦：未登入（anon）不需要任何表權限（本站只用 Google 登入後才存取）
revoke all on public.flight_logs, public.achievement_states from anon;

-- upsert 需要 user_id 唯一（若已是 primary key / unique 就略過）
do $$
begin
  if not exists (
    select 1 from pg_index i
      join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
     where i.indrelid = 'public.achievement_states'::regclass
       and i.indisunique and i.indnkeyatts = 1 and i.indpred is null and a.attname = 'user_id'
  ) then
    alter table public.achievement_states
      add constraint achievement_states_user_id_key unique (user_id);
  end if;
end $$;

-- ═══ 2. CHECK 限制 ═══
-- flight_date：若欄位型別是 date，資料庫本身就保證是合法日期；
-- 這裡另外限制年份範圍。若是 text，則同時檢查格式與是否為真實日期。
alter table public.flight_logs drop constraint if exists flight_logs_dep_iata_chk;
alter table public.flight_logs add constraint flight_logs_dep_iata_chk check (dep_iata ~ '^[A-Z]{3}$');
alter table public.flight_logs drop constraint if exists flight_logs_arr_iata_chk;
alter table public.flight_logs add constraint flight_logs_arr_iata_chk check (arr_iata ~ '^[A-Z]{3}$');
alter table public.flight_logs drop constraint if exists flight_logs_flight_no_chk;
alter table public.flight_logs add constraint flight_logs_flight_no_chk check (length(flight_no) <= 20);
alter table public.flight_logs drop constraint if exists flight_logs_note_chk;
alter table public.flight_logs add constraint flight_logs_note_chk check (length(note) <= 500);

alter table public.flight_logs drop constraint if exists flight_logs_flight_date_chk;
do $$
declare col_type text;
begin
  select data_type into col_type from information_schema.columns
   where table_schema = 'public' and table_name = 'flight_logs' and column_name = 'flight_date';
  if col_type = 'date' then
    alter table public.flight_logs add constraint flight_logs_flight_date_chk
      check (flight_date between date '1900-01-01' and date '2100-12-31');
  else
    -- to_date 遇到 2026-02-30 這類不存在的日期會報錯或進位，兩者都會擋下
    alter table public.flight_logs add constraint flight_logs_flight_date_chk
      check (flight_date ~ '^\d{4}-\d{2}-\d{2}$'
             and to_char(to_date(flight_date, 'YYYY-MM-DD'), 'YYYY-MM-DD') = flight_date);
  end if;
end $$;

commit;

-- ═══ 3. 執行後驗證 ═══
-- (a) 兩張表 relrowsecurity 都要是 true，且各有 4 條 policy
select relname, relrowsecurity,
       (select count(*) from pg_policies p where p.schemaname='public' and p.tablename = c.relname) as policies
  from pg_class c
 where oid in ('public.flight_logs'::regclass, 'public.achievement_states'::regclass);

-- (b) 模擬另一個帳號：應該看不到任何別人的紀錄。
--     整段一起執行；<帳號B的 user id> 換成 Authentication > Users 裡的另一個 UUID。
-- begin;
--   set local role authenticated;
--   select set_config('request.jwt.claims', '{"sub":"<帳號B的 user id>","role":"authenticated"}', true);
--   select count(*) as others_visible from public.flight_logs
--    where user_id <> '<帳號B的 user id>';          -- 預期 0
--   update public.flight_logs set note = note
--    where user_id <> '<帳號B的 user id>' returning id;   -- 預期 0 列
-- rollback;

-- (c) 未登入（anon）應被拒絕（permission denied）
-- begin; set local role anon; select count(*) from public.flight_logs; rollback;
