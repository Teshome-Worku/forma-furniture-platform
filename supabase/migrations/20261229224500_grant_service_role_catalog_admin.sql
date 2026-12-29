-- Grant the trusted server-side service role full CRUD privileges on the
-- catalog tables so the authenticated FORMA admin workspace can manage
-- products, images, finishes, categories, and collections.
-- Anonymous and ordinary authenticated client privileges remain unchanged
-- (read-only for published records only).
grant select, insert, update, delete on table
  public.categories,
  public.collections,
  public.products,
  public.product_images,
  public.product_finishes,
  public.product_collections
to service_role;
