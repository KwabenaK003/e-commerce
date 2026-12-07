import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { LoginForm } from '@/components/LoginForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string }> }) {
  const { next = '/account', mode } = await searchParams;
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/account';
  if (await getCurrentUser()) redirect(safeNext);
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/10 md:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-[620px] overflow-hidden bg-primary p-10 text-primary-foreground md:flex md:flex-col">
        <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(rgb(255_255_255/0.45)_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative flex items-center gap-2 text-lg font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-white/15">K</span> KKB_Official</div>
        <div className="relative my-auto">
          <p className="mb-5 text-sm font-bold tracking-[.18em] text-accent uppercase">Your everyday essentials</p>
          <h1 className="max-w-sm text-5xl font-extrabold leading-[.98] tracking-tight">Shop with ease. Feel at home.</h1>
          <p className="mt-6 max-w-sm text-base leading-7 text-white/80">Keep your orders, delivery details, and favourite products in one simple place.</p>
        </div>
        <p className="relative text-xs text-white/65">KKB_Official · Ghana</p>
      </section>
      <section className="p-7 sm:p-10 md:p-12">
        <p className="text-sm font-bold tracking-[.15em] text-primary uppercase">Customer account</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">Welcome back</h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Sign in to manage your orders, or create an account to start shopping.</p>
        <div className="mt-8"><LoginForm next={safeNext} initialMode={mode === 'signup' ? 'signup' : 'signin'} /></div>
      </section>
    </div>
  );
}
