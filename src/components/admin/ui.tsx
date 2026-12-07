import Link from 'next/link';
import type { ReactNode } from 'react';

export const inputCls =
  'w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary';
export const labelCls = 'mb-1 block text-xs font-bold text-muted-foreground';
export const cardCls = 'rounded-2xl border border-border bg-card p-5 shadow-sm';
export const thCls = 'px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground';
export const tdCls = 'px-3 py-2 text-sm align-top';

export function PageHeader({ title, children, subtitle }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export function Badge({ children, tone = 'zinc' }: { children: ReactNode; tone?: 'zinc' | 'green' | 'amber' | 'red' | 'blue' }) {
  const t = {
    zinc: 'bg-muted text-muted-foreground',
    green: 'bg-lime-100 text-lime-900',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-sky-100 text-sky-800',
  }[tone];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}

export function statusTone(status: string): 'zinc' | 'green' | 'amber' | 'red' | 'blue' {
  switch (status) {
    case 'paid':
    case 'delivered':
    case 'refunded':
    case 'processed':
    case 'sent':
    case 'active':
      return 'green';
    case 'pending_payment':
    case 'awaiting_confirmation':
    case 'requested':
    case 'pending':
    case 'queued':
    case 'draft':
      return 'amber';
    case 'cancelled':
    case 'failed':
    case 'rejected':
      return 'red';
    case 'processing':
    case 'shipped':
    case 'approved':
    case 'received':
      return 'blue';
    default:
      return 'zinc';
  }
}

export function LinkButton({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: 'primary' | 'secondary' }) {
  const s = variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary/85' : 'border border-border bg-card text-foreground hover:bg-secondary';
  return (
    <Link href={href} className={`rounded-md px-3 py-2 text-sm font-medium ${s}`}>
      {children}
    </Link>
  );
}

export function Pagination({ page, pageCount, basePath, params }: { page: number; pageCount: number; basePath: string; params: Record<string, string | undefined> }) {
  if (pageCount <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
    q.set('page', String(p));
    return `${basePath}?${q}`;
  };
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-muted-foreground">Page {page} of {pageCount}</span>
      <div className="flex gap-2">
        {page > 1 ? <Link className="rounded-lg border border-border px-3 py-1 hover:bg-secondary" href={href(page - 1)}>Previous</Link> : null}
        {page < pageCount ? <Link className="rounded-lg border border-border px-3 py-1 hover:bg-secondary" href={href(page + 1)}>Next</Link> : null}
      </div>
    </div>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
      <table className="min-w-full divide-y divide-border">{children}</table>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">{children}</p>;
}

/** Strip characters that would break a PostgREST filter expression. */
export function safeSearch(q: string | undefined): string {
  return (q ?? '').replace(/[,()%*\\]/g, ' ').trim().slice(0, 60);
}

export function pageNum(v: string | undefined): number {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
