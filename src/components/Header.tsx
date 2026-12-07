import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { CartBadge } from '@/components/CartBadge';
import { getCategories, buildCategoryTree } from '@/lib/catalog';
import { Search } from 'lucide-react';

export async function Header({ banner }: { banner?: string }) {
  const tree = buildCategoryTree(await getCategories().catch(() => []));
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      {banner && <div className="bg-primary px-4 py-2 text-center text-xs font-semibold text-primary-foreground sm:text-sm">{banner}</div>}
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3.5">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-primary sm:text-xl">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-black text-primary-foreground shadow-sm">K</span>
          {siteConfig.name}
        </Link>
        <form action="/products" role="search" className="relative mx-2 hidden flex-1 sm:block">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" type="search" placeholder="Search products" aria-label="Search products" className="input h-10 pl-9" />
        </form>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Link href="/account" className="rounded-lg px-3 py-2 font-semibold text-foreground transition hover:bg-secondary hover:text-primary">
            Account
          </Link>
          <CartBadge />
        </nav>
      </div>
      <form action="/products" role="search" className="relative px-4 pb-3 sm:hidden">
        <Search aria-hidden="true" className="pointer-events-none absolute left-7 top-1/2 size-4 -translate-y-2 text-muted-foreground" />
        <input name="q" type="search" placeholder="Search products" aria-label="Search products" className="input h-10 pl-9" />
      </form>
      {tree.length > 0 && (
        <nav aria-label="Categories" className="border-t border-border/70 bg-card/75">
          <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 text-sm">
            {tree.map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.slug}`} className="block whitespace-nowrap rounded-full px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-secondary hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
