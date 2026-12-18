alter table public.hub_media_assets
  add column if not exists category text not null default 'General'
  check (category in ('General','Website logo','Homepage banner','Product thumbnail','Service illustration','Festival campaign','Social media'));
create index if not exists hub_media_assets_category_created_idx
  on public.hub_media_assets (category, created_at desc);