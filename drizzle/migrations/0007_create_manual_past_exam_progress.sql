CREATE TABLE public.past_exam_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  year integer NOT NULL CHECK (year BETWEEN 2008 AND 2100),
  branch text NOT NULL CHECK (char_length(btrim(branch)) > 0),
  subject text NOT NULL CHECK (char_length(btrim(subject)) > 0),
  points integer NOT NULL DEFAULT 50 CHECK (points >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, year, branch, subject)
);

GRANT SELECT, INSERT, DELETE ON public.past_exam_progress TO authenticated;
GRANT ALL ON public.past_exam_progress TO service_role;

ALTER TABLE public.past_exam_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own past exam progress"
ON public.past_exam_progress FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users insert own past exam progress"
ON public.past_exam_progress FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users delete own past exam progress"
ON public.past_exam_progress FOR DELETE TO authenticated
USING ((select auth.uid()) = user_id);

INSERT INTO public.past_exam_progress (user_id, year, branch, subject, points, created_at)
SELECT a.user_id, e.year, e.branch, e.subject, e.points, a.created_at
FROM public.past_exam_attempts a
JOIN public.past_exams e ON e.id = a.exam_id
WHERE a.correct = true
ON CONFLICT (user_id, year, branch, subject) DO NOTHING;

COMMENT ON TABLE public.past_exams IS 'DEPRECATED: uploaded exam library replaced by manual student progress tracking.';
COMMENT ON TABLE public.past_exam_attempts IS 'DEPRECATED: replaced by public.past_exam_progress; retained only for migration history.';