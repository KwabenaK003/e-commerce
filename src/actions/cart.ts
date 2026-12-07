'use server';

import { revalidatePath } from 'next/cache';
import { addToCart, removeLine, setLineQuantity, type CartMutation } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth/session';
import { isUuid } from '@/lib/utils';

export type AddToCartActionResult = CartMutation | { ok: false; error: 'AUTH_REQUIRED'; code: 'AUTH_REQUIRED' };

export async function addToCartAction(variantId: string, quantity: number): Promise<AddToCartActionResult> {
  if (!isUuid(variantId)) return { ok: false, error: 'Choose an option first.' };
  if (!(await getCurrentUser())) return { ok: false, error: 'AUTH_REQUIRED', code: 'AUTH_REQUIRED' };
  return addToCart(variantId, quantity);
}

export async function updateQuantityAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get('variant_id') ?? '');
  if (!isUuid(variantId)) return;
  await setLineQuantity(variantId, Number(formData.get('quantity')));
  revalidatePath('/cart');
}

export async function removeLineAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get('variant_id') ?? '');
  if (!isUuid(variantId)) return;
  await removeLine(variantId);
  revalidatePath('/cart');
}
