create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null, country text not null, school_name text,
 level text not null check(level in ('Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Form 1','Form 2','Form 3','Form 4')),
 examination_year int not null, examination_date date, subjects text[] not null default '{}',
 study_hours_per_day numeric not null default 2, preferred_study_times text default 'After school',
 role text not null default 'student' check(role in ('student','parent','teacher')), created_at timestamptz default now()
);
create table if not exists public.syllabi (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 file_name text not null, subject text not null, extracted_text text, analysis jsonb, created_at timestamptz default now()
);
create table if not exists public.topics (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 syllabus_id uuid references public.syllabi(id) on delete cascade, subject text not null, title text not null,
 subtopics text[] not null default '{}', objectives text[] not null default '{}', estimated_minutes int not null default 45,
 difficulty text not null default 'medium', source_excerpt text, sort_order int default 0, created_at timestamptz default now()
);
create table if not exists public.study_sessions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 date date not null, start_time time not null, duration_minutes int not null, subject text not null, topic text not null,
 activity text not null, session_type text not null, status text not null default 'planned' check(status in ('planned','completed','missed')),
 created_at timestamptz default now()
);
create table if not exists public.tests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, score numeric not null, max_score numeric not null, report text not null,
 questions jsonb, answers jsonb, created_at timestamptz default now()
);
alter table public.profiles enable row level security;
alter table public.syllabi enable row level security;
alter table public.topics enable row level security;
alter table public.study_sessions enable row level security;
alter table public.tests enable row level security;
create policy "profile owner read" on public.profiles for select using(auth.uid()=id);
create policy "profile owner insert" on public.profiles for insert with check(auth.uid()=id);
create policy "profile owner update" on public.profiles for update using(auth.uid()=id);
create policy "syllabi owner all" on public.syllabi for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "topics owner all" on public.topics for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "sessions owner all" on public.study_sessions for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "tests owner all" on public.tests for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
