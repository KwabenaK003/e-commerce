import { adminClient } from '@/lib/supabase/admin';
import { requireStaff } from '@/lib/auth/session';
import { PageHeader } from '@/components/admin/ui';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata = { title: 'New product' };

export default async function NewProductPage() {
  await requireStaff('catalog.write');
  const { data } = await adminClient().from('categories').select('id, name').order('name');
  return (
    <>
      <PageHeader title="New product" subtitle="Add the product details and an optional main image. You can add variants, prices, stock, and more images after saving." />
      <ProductForm categories={data ?? []} />
    </>
  );
}
