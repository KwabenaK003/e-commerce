import Link from 'next/link';
import { formatGhs } from '@/lib/money';
import type { StorefrontProduct } from '@/lib/types';
import { ProductImage } from '@/components/ProductImage';

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const from = product.min_price_pesewas !== product.max_price_pesewas;
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgb(25_22_34/0.03)] transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/10">
      <div className="relative aspect-square bg-muted">
        <ProductImage path={product.image_path} alt={product.image_alt ?? product.name} />
        {!product.in_stock && <span className="absolute left-3 top-3 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">Sold out</span>}
        {product.in_stock && product.min_compare_pesewas && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">Sale</span>
        )}
      </div>
      <div className="p-4">
        {product.brand && <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{product.brand}</p>}
        <h3 className="line-clamp-2 text-[0.95rem] font-bold tracking-tight group-hover:text-primary">{product.name}</h3>
        <p className="mt-2 font-extrabold tracking-tight text-primary">
          {from && <span className="text-xs font-medium text-muted-foreground">From </span>}
          {formatGhs(product.min_price_pesewas)}
          {product.min_compare_pesewas && !from && <span className="ml-2 text-xs font-medium text-muted-foreground line-through">{formatGhs(product.min_compare_pesewas)}</span>}
        </p>
      </div>
    </Link>
  );
}
