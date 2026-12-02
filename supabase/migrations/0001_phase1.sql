-- =====================================================================
-- 새누리 목장 앱 — 1단계 스키마
--   가정(households) / 멤버(profiles) / 기도제목 / 일정
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 실행하세요.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 목장 설정 (한 줄짜리 테이블): 목장 이름, 초대 코드
-- ---------------------------------------------------------------------
create table public.settings (
  id          int primary key default 1 check (id = 1),
  group_name  text not null default '새누리 목장',
  invite_code text not null default upper(substr(md5(gen_random_uuid()::text), 1, 6))
);
insert into public.settings default values;

-- ---------------------------------------------------------------------
-- 가정 / 멤버
-- ---------------------------------------------------------------------
create table public.households (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 20),
  household_id uuid references public.households (id) on delete set null,
  role         text not null default 'member' check (role in ('leader', 'member')),
  birthday     date,
  created_at   timestamptz not null default now()
);

-- RLS 안에서 쓰는 도우미 함수 (security definer → RLS 재귀 방지)
create function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

create function public.is_leader() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'leader');
$$;

create function public.my_household() returns uuid
language sql stable security definer set search_path = public as $$
  select household_id from profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- 기도제목
-- ---------------------------------------------------------------------
create table public.prayer_requests (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  author_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  content      text not null check (char_length(content) between 1 and 2000),
  visibility   text not null default 'all' check (visibility in ('all', 'leader')),
  answered     boolean not null default false,
  answer_note  text check (char_length(answer_note) <= 2000),
  answered_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index prayer_requests_created_idx on public.prayer_requests (created_at desc);
create index prayer_requests_household_idx on public.prayer_requests (household_id);

create table public.prayer_reactions (
  prayer_id  uuid not null references public.prayer_requests (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (prayer_id, user_id)
);

create table public.prayer_comments (
  id         uuid primary key default gen_random_uuid(),
  prayer_id  uuid not null references public.prayer_requests (id) on delete cascade,
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  content    text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index prayer_comments_prayer_idx on public.prayer_comments (prayer_id, created_at);

-- ---------------------------------------------------------------------
-- 일정
-- ---------------------------------------------------------------------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 60),
  category    text not null default 'meeting'
              check (category in ('meeting', 'church', 'birthday', 'etc')),
  starts_at   timestamptz not null,
  ends_at     timestamptz,
  all_day     boolean not null default false,
  location    text check (char_length(location) <= 100),
  duty        text check (char_length(duty) <= 300),         -- 담당 (식사·찬양 등)
  description text check (char_length(description) <= 2000),
  created_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);
create index events_starts_idx on public.events (starts_at);

create table public.event_attendance (
  event_id   uuid not null references public.events (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  status     text not null check (status in ('yes', 'no', 'maybe')),
  updated_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- 로그인 사용자에게 테이블 접근 권한 (실제 허용 범위는 아래 RLS 정책이 결정)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- =====================================================================
-- 행 단위 보안 (RLS): 목장 멤버만 데이터를 볼 수 있습니다.
-- =====================================================================
alter table public.settings         enable row level security;
alter table public.households       enable row level security;
alter table public.profiles         enable row level security;
alter table public.prayer_requests  enable row level security;
alter table public.prayer_reactions enable row level security;
alter table public.prayer_comments  enable row level security;
alter table public.events           enable row level security;
alter table public.event_attendance enable row level security;

-- 설정
create policy "멤버 조회" on public.settings for select using (is_member());
create policy "목자 수정" on public.settings for update using (is_leader()) with check (is_leader());

-- 가정
create policy "멤버 조회" on public.households for select using (is_member());
create policy "목자 추가" on public.households for insert with check (is_leader());
create policy "목자 수정" on public.households for update using (is_leader()) with check (is_leader());
create policy "목자 삭제" on public.households for delete using (is_leader());

-- 멤버: 본인 정보만 수정 (역할 변경은 아래 함수로만 가능)
create policy "멤버 조회" on public.profiles for select using (is_member());
create policy "본인 수정" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name, household_id, birthday) on public.profiles to authenticated;

-- 기도제목: '목자만 보기'는 작성 가정 + 목자만 조회 가능
create policy "공개 범위 조회" on public.prayer_requests for select using (
  is_member() and (
    visibility = 'all' or household_id = my_household() or author_id = auth.uid() or is_leader()
  )
);
create policy "우리 가정으로 작성" on public.prayer_requests for insert with check (
  is_member() and author_id = auth.uid() and household_id = my_household()
);
create policy "작성자·가족 수정" on public.prayer_requests for update
  using (author_id = auth.uid() or household_id = my_household())
  with check (author_id = auth.uid() or household_id = my_household());
create policy "작성자·목자 삭제" on public.prayer_requests for delete
  using (author_id = auth.uid() or is_leader());

-- 기도했어요 / 댓글: 볼 수 있는 기도제목에만
create policy "조회" on public.prayer_reactions for select using (
  exists (select 1 from public.prayer_requests p where p.id = prayer_id)
);
create policy "본인 추가" on public.prayer_reactions for insert with check (
  user_id = auth.uid() and exists (select 1 from public.prayer_requests p where p.id = prayer_id)
);
create policy "본인 취소" on public.prayer_reactions for delete using (user_id = auth.uid());

create policy "조회" on public.prayer_comments for select using (
  exists (select 1 from public.prayer_requests p where p.id = prayer_id)
);
create policy "본인 작성" on public.prayer_comments for insert with check (
  author_id = auth.uid() and exists (select 1 from public.prayer_requests p where p.id = prayer_id)
);
create policy "작성자·목자 삭제" on public.prayer_comments for delete
  using (author_id = auth.uid() or is_leader());

-- 일정: 멤버 조회, 목자 관리
create policy "멤버 조회" on public.events for select using (is_member());
create policy "목자 추가" on public.events for insert with check (is_leader());
create policy "목자 수정" on public.events for update using (is_leader()) with check (is_leader());
create policy "목자 삭제" on public.events for delete using (is_leader());

-- 참석 여부: 멤버 조회, 본인 것만 입력
create policy "멤버 조회" on public.event_attendance for select using (is_member());
create policy "본인 입력" on public.event_attendance for insert with check (user_id = auth.uid() and is_member());
create policy "본인 수정" on public.event_attendance for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "본인 삭제" on public.event_attendance for delete using (user_id = auth.uid());

-- =====================================================================
-- 함수 (RPC)
-- =====================================================================

-- 초대 코드 확인 후 가정 목록 보여주기 (가입 전이라 RLS 로는 못 봄)
create function public.households_for_code(p_code text)
returns table (id uuid, name text)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception '로그인이 필요합니다'; end if;
  if not exists (select 1 from settings where invite_code = upper(trim(p_code))) then
    raise exception '초대 코드가 올바르지 않습니다';
  end if;
  return query select h.id, h.name from households h order by h.name;
end $$;

-- 목장 가입: 첫 가입자는 자동으로 목자가 됩니다.
create function public.join_group(
  p_code text, p_name text, p_household_id uuid default null, p_new_household text default null
) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  v_household uuid := p_household_id;
  v_role text;
  v_profile profiles;
begin
  if auth.uid() is null then raise exception '로그인이 필요합니다'; end if;
  if exists (select 1 from profiles where id = auth.uid()) then
    raise exception '이미 가입되어 있습니다';
  end if;
  if not exists (select 1 from settings where invite_code = upper(trim(p_code))) then
    raise exception '초대 코드가 올바르지 않습니다';
  end if;
  if coalesce(trim(p_name), '') = '' then raise exception '이름을 입력해 주세요'; end if;

  if v_household is null then
    if coalesce(trim(p_new_household), '') = '' then
      raise exception '가정을 선택하거나 새 가정 이름을 입력해 주세요';
    end if;
    insert into households (name) values (trim(p_new_household)) returning id into v_household;
  elsif not exists (select 1 from households where id = v_household) then
    raise exception '선택한 가정을 찾을 수 없습니다';
  end if;

  v_role := case when exists (select 1 from profiles) then 'member' else 'leader' end;

  insert into profiles (id, name, household_id, role)
  values (auth.uid(), trim(p_name), v_household, v_role)
  returning * into v_profile;
  return v_profile;
end $$;

-- 초대 코드 새로 만들기 (목자)
create function public.regenerate_invite_code() returns text
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not is_leader() then raise exception '목자만 할 수 있습니다'; end if;
  v_code := upper(substr(md5(gen_random_uuid()::text), 1, 6));
  update settings set invite_code = v_code where id = 1;
  return v_code;
end $$;

-- 역할 변경 (목자) — 마지막 목자는 내려올 수 없음
create function public.set_member_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_leader() then raise exception '목자만 할 수 있습니다'; end if;
  if p_role not in ('leader', 'member') then raise exception '잘못된 역할입니다'; end if;
  if p_role = 'member'
     and (select count(*) from profiles where role = 'leader' and id <> p_user) = 0 then
    raise exception '목자가 최소 한 명은 있어야 합니다';
  end if;
  update profiles set role = p_role where id = p_user;
end $$;

-- 멤버의 가정 변경 (목자)
create function public.set_member_household(p_user uuid, p_household uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_leader() then raise exception '목자만 할 수 있습니다'; end if;
  update profiles set household_id = p_household where id = p_user;
end $$;

-- 멤버 내보내기 (목자) — 로그인 계정은 남고 목장 정보만 삭제
create function public.remove_member(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_leader() then raise exception '목자만 할 수 있습니다'; end if;
  if p_user = auth.uid() then raise exception '자기 자신은 내보낼 수 없습니다'; end if;
  delete from profiles where id = p_user;
end $$;

-- 함수 실행 권한: 로그인 사용자만
revoke execute on function
  public.households_for_code(text),
  public.join_group(text, text, uuid, text),
  public.regenerate_invite_code(),
  public.set_member_role(uuid, text),
  public.set_member_household(uuid, uuid),
  public.remove_member(uuid)
from public, anon;
grant execute on function
  public.households_for_code(text),
  public.join_group(text, text, uuid, text),
  public.regenerate_invite_code(),
  public.set_member_role(uuid, text),
  public.set_member_household(uuid, uuid),
  public.remove_member(uuid)
to authenticated;
