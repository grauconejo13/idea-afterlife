begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('idea-images','idea-images',false,5242880,array['image/jpeg','image/png','image/webp']);
-- Path: owner UUID / idea UUID / generated file name. Owner-only access in alpha.
create policy idea_image_select on storage.objects for select to authenticated
using (bucket_id='idea-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy idea_image_insert on storage.objects for insert to authenticated
with check (bucket_id='idea-images' and array_length(storage.foldername(name),1)=2
and (storage.foldername(name))[1]=(select auth.uid())::text
and exists(select 1 from public.ideas i where i.id::text=(storage.foldername(name))[2] and i.owner_id=(select auth.uid()) and i.visibility='draft'));
create policy idea_image_delete on storage.objects for delete to authenticated
using (bucket_id='idea-images' and (storage.foldername(name))[1]=(select auth.uid())::text
and exists(select 1 from public.ideas i where i.id::text=(storage.foldername(name))[2] and i.owner_id=(select auth.uid()) and i.visibility='draft'));
commit;
