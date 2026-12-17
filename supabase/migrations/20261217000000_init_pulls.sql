-- 뽑기 기록 테이블: 누구나 기록(insert)·집계 조회(select)만 가능
create table if not exists public.pulls (
  id bigint generated always as identity primary key,
  category text not null,
  dish text not null,
  rarity text not null check (rarity in ('N','R','SR','SSR')),
  created_at timestamptz not null default now()
);

alter table public.pulls enable row level security;

create policy "anyone can insert pulls" on public.pulls
  for insert to anon with check (char_length(dish) <= 30 and char_length(category) <= 30);

-- 원본 행은 공개하지 않고, 집계 뷰만 공개
create or replace view public.dish_counts as
  select category, dish, count(*)::int as cnt from public.pulls group by category, dish;

grant insert on public.pulls to anon;
grant select on public.dish_counts to anon;
