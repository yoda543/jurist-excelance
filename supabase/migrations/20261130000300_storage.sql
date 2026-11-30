-- =============================================================================
-- Migration 003 : Supabase Storage
--   - "documents"     : privé, pièces des dossiers clients
--                       convention de chemin : {client_id}/{uuid}-{nom_fichier}
--   - "public-assets" : public, logos partenaires et visuels d'actualités
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('documents', 'documents', false, 26214400, array[
    'application/pdf',
    'image/jpeg', 'image/png', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ]),
  ('public-assets', 'public-assets', true, 5242880, array[
    'image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'
  ])
on conflict (id) do nothing;

-- Documents privés ----------------------------------------------------------
create policy "documents: lecture équipe ou client propriétaire"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'documents'
    and (
      public.is_staff()
      or exists (
        select 1 from public.documents d
         where d.storage_path = storage.objects.name
           and d.visible_to_client
           and d.client_id = public.current_client_id()
      )
    )
  );

create policy "documents: dépôt équipe ou client dans son dossier"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'documents'
    and (
      public.is_staff()
      or (storage.foldername(name))[1] = public.current_client_id()::text
    )
  );

create policy "documents: suppression par l'équipe"
  on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and public.is_staff());

-- Ressources publiques ------------------------------------------------------
create policy "public-assets: écriture équipe"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'public-assets' and public.is_staff());

create policy "public-assets: modification équipe"
  on storage.objects for update to authenticated
  using (bucket_id = 'public-assets' and public.is_staff())
  with check (bucket_id = 'public-assets' and public.is_staff());

create policy "public-assets: suppression équipe"
  on storage.objects for delete to authenticated
  using (bucket_id = 'public-assets' and public.is_staff());
