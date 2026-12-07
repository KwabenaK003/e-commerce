import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth/session';
import { listOrdersForUser, orderUrl } from '@/lib/orders';
import { adminClient } from '@/lib/supabase/admin';
import { formatGhs } from '@/lib/money';
import { formatDate, ORDER_STATUS_LABEL } from '@/lib/format';
import { signOut } from '@/actions/auth';
import { ProfileForm } from '@/components/ProfileForm';
import { ArrowRight, LogOut, PackageOpen } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My account', robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser('/account');
  const [orders, profile] = await Promise.all([
    listOrdersForUser(user.id),
    adminClient().from('profiles').select('full_name, email, sms_marketing_consent, email_marketing_consent').eq('id', user.id).maybeSingle(),
  ]);
  const p = profile.data;
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]">
      <section>
        <h1 className="mb-4 text-2xl font-bold">My orders</h1>
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-primary/30 bg-[radial-gradient(circle_at_top_right,_var(--color-secondary),_transparent_45%)] px-6 py-10 text-center shadow-sm sm:px-10">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25"><PackageOpen className="size-7" /></span>
            <h2 className="mt-5 text-xl font-extrabold tracking-tight">Your next favourite is waiting.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Your order history will appear here once you make your first purchase.</p>
            <Link href="/products" className="group mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary/85 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              Start shopping <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={orderUrl(o)} className="flex items-center justify-between gap-4 p-4 hover:bg-secondary/60">
                  <span><span className="font-bold">{o.order_number}</span><br /><span className="text-sm text-muted-foreground">{formatDate(o.placed_at)}</span></span>
                  <span className="text-right"><span className="font-semibold">{formatGhs(o.total_pesewas)}</span><br /><span className="text-sm text-muted-foreground">{ORDER_STATUS_LABEL[o.status]}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <aside className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="font-bold">My details</h2>
        <p className="text-sm text-muted-foreground">{p?.email ?? user.email}</p>
        <ProfileForm fullName={p?.full_name ?? ''} sms={!!p?.sms_marketing_consent} email={!!p?.email_marketing_consent} />
        <form action={signOut} className="border-t border-border pt-4">
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 bg-secondary px-4 py-2.5 text-sm font-extrabold text-primary transition hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" type="submit">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </aside>
    </div>
  );
}
