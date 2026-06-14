-- Step 1: Create the bucket in the Supabase Dashboard
--   Storage → New bucket → Name: face-uploads → Private (unchecked "Public bucket")
--
-- Step 2: Run the policies below in the SQL Editor

-- Upload: only into the caller's own folder
create policy "Users upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Read: only own files
create policy "Users read own photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Delete: only own files
create policy "Users delete own photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'face-uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
