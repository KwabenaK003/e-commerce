'use client';

import { useState, useTransition } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { addToCartAction } from '@/actions/cart';
import { formatGhs } from '@/lib/money';
import type { ProductVariant } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AddToCart({ variants }: { variants: ProductVariant[] }) {
  const firstAvailable = variants.find((v) => v.in_stock) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? '');
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [added, setAdded] = useState(0);
  const [showAccountPrompt, setShowAccountPrompt] = useState(false);
  const [pending, start] = useTransition();
  const selected = variants.find((v) => v.id === variantId);

  if (variants.length === 0) return <p className="text-zinc-600">This product is not available right now.</p>;

  function add() {
    setMsg(null);
    start(async () => {
      const res = await addToCartAction(variantId, qty);
      if (res.ok) {
        setAdded((n) => n + 1);
        setMsg({ ok: true, text: res.message ?? 'Added to your cart.' });
        window.dispatchEvent(new CustomEvent('cart:update', { detail: res.itemCount }));
      } else if ('code' in res && res.code === 'AUTH_REQUIRED') {
        setShowAccountPrompt(true);
      } else setMsg({ ok: false, text: res.error });
    });
  }

  return (
    <div className="space-y-4">
      {variants.length > 1 && (
        <div>
          <label htmlFor="variant" className="label">Choose an option</label>
          <select id="variant" className="input" value={variantId} onChange={(e) => setVariantId(e.target.value)}>
            {variants.map((v) => (
              <option key={v.id} value={v.id} disabled={!v.in_stock}>
                {(v.name ?? 'Standard') + ' - ' + formatGhs(v.price_pesewas) + (v.in_stock ? '' : ' (sold out)')}
              </option>
            ))}
          </select>
        </div>
      )}
      {selected?.low_stock && <p className="text-sm font-semibold text-amber-700">Almost gone: low stock.</p>}
      <div className="flex items-end gap-3">
        <div className="w-24">
          <label htmlFor="qty" className="label">Quantity</label>
          <Input id="qty" type="number" min={1} max={20} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="h-11 rounded-2xl" />
        </div>
        <motion.div
          key={added}
          initial={{ scale: 1 }}
          animate={{ scale: added ? [1, 1.06, 1] : 1 }}
          transition={{ duration: 0.3 }}
        >
          <Button type="button" onClick={add} disabled={pending || !selected?.in_stock} className="h-11 w-full rounded-full px-5 text-sm font-bold shadow-md shadow-primary/20">
            {!selected?.in_stock ? 'Sold out' : pending ? 'Adding...' : 'Add to cart'}
          </Button>
        </motion.div>
      </div>
      <p role="status" aria-live="polite" className={msg ? (msg.ok ? 'text-sm text-emerald-800' : 'err') : 'sr-only'}>
        {msg?.text}
        {msg?.ok && (
          <>
            {' '}
            <Link href="/cart" className="font-semibold underline">View cart</Link>
          </>
        )}
      </p>
      {showAccountPrompt && <AccountRequiredDialog onClose={() => setShowAccountPrompt(false)} />}
    </div>
  );
}

function AccountRequiredDialog({ onClose }: { onClose: () => void }) {
  const next = typeof window === 'undefined' ? '/products' : `${window.location.pathname}${window.location.search}`;
  const query = encodeURIComponent(next);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/55 p-4 backdrop-blur-sm" role="presentation" onMouseDown={onClose}>
      <section role="dialog" aria-modal="true" aria-labelledby="account-required-title" className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl shadow-primary/20" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-primary">Almost there</p>
            <h2 id="account-required-title" className="mt-1 text-xl font-extrabold text-foreground">Create an account to add items</h2>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="rounded-xl text-xl" aria-label="Close sign-in prompt">×</Button>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Please sign in or create a customer account before adding products to your cart. You will return here afterwards.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href={`/login?next=${query}`} className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-bold text-foreground transition hover:bg-secondary">Sign in</Link>
          <Link href={`/login?mode=signup&next=${query}`} className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/85">Create account</Link>
        </div>
      </section>
    </div>
  );
}
