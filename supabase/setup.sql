-- BƯỚC 0: DỌN BẢN V3.8 (chính sách using(true) và kho ảnh công khai)
drop policy if exists "Cho phep doc ghi theo owner_code" on public.ho_so_nhan_tuong;
drop policy if exists "Cho phep tai anh ho so" on storage.objects;
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='ho_so_nhan_tuong' and column_name='owner_code') then
    alter table public.ho_so_nhan_tuong rename to ho_so_nhan_tuong_v38_backup;
    alter table public.ho_so_nhan_tuong_v38_backup enable row level security;
    revoke all on table public.ho_so_nhan_tuong_v38_backup from anon, authenticated;
  end if;
end $$;

-- BƯỚC 1: BẢNG HỒ SƠ, MỖI DÒNG THUỘC 1 TÀI KHOẢN
create table if not exists public.ho_so_nhan_tuong (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ho_ten text, gioi_tinh text, ngay_sinh text, am_lich text,
  tuoi_mu int, nam_xem int, luu_nien text, dang_mat text,
  tong_diem int, phan_hang text, ghi_chu text,
  anh_path text, du_lieu_do jsonb, bai_luan text
);
create index if not exists ho_so_owner_created_idx on public.ho_so_nhan_tuong (owner_id, created_at desc);

alter table public.ho_so_nhan_tuong enable row level security;
revoke all on table public.ho_so_nhan_tuong from anon;
grant select, insert, update, delete on table public.ho_so_nhan_tuong to authenticated;

drop policy if exists "ho_so_select_own" on public.ho_so_nhan_tuong;
drop policy if exists "ho_so_insert_own" on public.ho_so_nhan_tuong;
drop policy if exists "ho_so_update_own" on public.ho_so_nhan_tuong;
drop policy if exists "ho_so_delete_own" on public.ho_so_nhan_tuong;
create policy "ho_so_select_own" on public.ho_so_nhan_tuong for select to authenticated
  using (owner_id = (select auth.uid()));
create policy "ho_so_insert_own" on public.ho_so_nhan_tuong for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "ho_so_update_own" on public.ho_so_nhan_tuong for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "ho_so_delete_own" on public.ho_so_nhan_tuong for delete to authenticated
  using (owner_id = (select auth.uid()));

-- BƯỚC 2: KHO ẢNH RIÊNG TƯ (thư mục đầu tiên = id người dùng)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anh_ho_so', 'anh_ho_so', false, 2097152, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

drop policy if exists "anh_ho_so_own" on storage.objects;
create policy "anh_ho_so_own" on storage.objects for all to authenticated
  using (bucket_id = 'anh_ho_so' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'anh_ho_so' and (storage.foldername(name))[1] = (select auth.uid())::text);

notify pgrst, 'reload schema';
