DROP POLICY IF EXISTS "Authed can read published past-exams files" ON storage.objects;
CREATE POLICY "Authed can read published past-exams files" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'past-exams'
  AND (select auth.uid()) IS NOT NULL
  AND (
    public.has_role((select auth.uid()), 'admin'::public.app_role)
    OR owner_id = (select auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.past_exams pe WHERE pe.exam_path = storage.objects.name OR pe.solution_path = storage.objects.name)
  )
);
DROP POLICY IF EXISTS "Authed can read published resource files" ON storage.objects;
CREATE POLICY "Authed can read published resource files" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'resource-files'
  AND (select auth.uid()) IS NOT NULL
  AND (
    public.has_role((select auth.uid()), 'admin'::public.app_role)
    OR owner_id = (select auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.learning_resources lr WHERE lr.file_path = storage.objects.name)
  )
);