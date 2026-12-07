'use server';

import Papa from 'papaparse';
import { adminClient } from '@/lib/supabase/admin';
import { requireStaff } from '@/lib/auth/session';
import { audit } from '@/lib/audit';
import { parseGhsToPesewas } from '@/lib/money';
import type { ActionState } from '@/lib/types';
import { done, fail, refreshAdmin, refreshStorefront } from './_util';

/** Import a deliberately small, reviewable CSV shape. Existing SKUs are updated. */
export async function importProducts(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await requireStaff('imports.write');
  const file = fd.get('file');
  if (!(file instanceof File) || file.size === 0) return fail('Choose a CSV file.');
  if (file.size > 2_000_000) return fail('CSV files must be smaller than 2 MB.');
  const parsed = Papa.parse<Record<string, string>>(await file.text(), { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim().toLowerCase() });
  if (parsed.errors.length || !parsed.data.length) return fail(parsed.errors[0]?.message || 'The CSV has no rows.');
  if (parsed.data.length > 500) return fail('Import at most 500 rows at a time.');
  const db = adminClient(); let created = 0; let updated = 0;
  for (const [index, row] of parsed.data.entries()) {
    const name = row.name?.trim(); const slug = row.slug?.trim(); const sku = row.sku?.trim();
    const price = parseGhsToPesewas(row.price); const stock = row.stock === undefined || row.stock === '' ? null : Number(row.stock);
    if (!name || !slug || !sku || price === null || (stock !== null && (!Number.isInteger(stock) || stock < 0))) return fail(`Row ${index + 2}: name, slug, SKU, a valid price and non-negative whole stock are required.`);
    let categoryId: string | null = null;
    if (row.category?.trim()) {
      const categorySlug = row.category.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const { data: category, error } = await db.from('categories').upsert({ name: row.category.trim(), slug: categorySlug }, { onConflict: 'slug' }).select('id').single();
      if (error) return fail(`Row ${index + 2}: ${error.message}`); categoryId = category.id;
    }
    const productRow = { name, slug, category_id: categoryId, brand: row.brand?.trim() || null, description: row.description?.trim() || null, status: ['draft', 'active', 'archived'].includes(row.status) ? row.status : 'draft' };
    const { data: product, error: productError } = await db.from('products').upsert(productRow, { onConflict: 'slug' }).select('id').single();
    if (productError) return fail(`Row ${index + 2}: ${productError.message}`);
    const { data: previous } = await db.from('product_variants').select('id').eq('sku', sku).maybeSingle();
    const { data: variant, error: variantError } = await db.from('product_variants').upsert({ product_id: product.id, sku, name: row.variant_name?.trim() || null, price_pesewas: price, is_active: row.active !== 'false' }, { onConflict: 'sku' }).select('id').single();
    if (variantError) return fail(`Row ${index + 2}: ${variantError.message}`);
    if (stock !== null) { const { error } = await db.from('inventory').update({ on_hand: stock, reserved: 0 }).eq('variant_id', variant.id); if (error) return fail(`Row ${index + 2}: ${error.message}`); }
    previous ? updated++ : created++;
  }
  await audit({ actorId: staff.userId, action: 'catalog.imported', entityType: 'import', entityId: file.name, after: { created, updated } });
  refreshAdmin('/admin/products', '/admin/inventory');
  refreshStorefront();
  return done(`Imported ${created} new and updated ${updated} existing SKU${updated === 1 ? '' : 's'}.`);
}
