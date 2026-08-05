-- CareerPilot AI RLS Policies Migration
-- Activates Row Level Security (RLS) and defines select, insert, update, delete rules

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.interview_questions enable row level security;
alter table public.interview_answers enable row level security;
alter table public.study_plans enable row level security;
alter table public.progress enable row level security;

-- 1. Policies for profiles
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. Policies for interview_sessions
create policy "Users can manage own sessions"
  on public.interview_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Policies for interview_questions
create policy "Users can manage own questions"
  on public.interview_questions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Policies for interview_answers
create policy "Users can manage own answers"
  on public.interview_answers for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Policies for study_plans
create policy "Users can manage own study plans"
  on public.study_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Policies for progress
create policy "Users can manage own progress"
  on public.progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
