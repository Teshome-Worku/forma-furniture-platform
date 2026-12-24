-- RLS policies filter rows but do not grant table privileges.
-- Allow public catalog roles to issue SELECT requests; RLS remains responsible
-- for limiting results to published catalog records.
grant select on table
  public.categories,
  public.collections,
  public.products,
  public.product_images,
  public.product_finishes,
  public.product_collections
to anon, authenticated;
