-- =====================================================================
-- 0012: public storefront views must not inherit anonymous inventory RLS
--
-- These views deliberately expose only safe availability flags. Explicitly
-- use owner privileges so anonymous catalog/search calls never need SELECT
-- access to the underlying inventory table or its exact quantities.
-- =====================================================================

alter view public_variant_stock set (security_invoker = false);
alter view storefront_products set (security_invoker = false);

grant select on public_variant_stock, storefront_products to anon, authenticated;
