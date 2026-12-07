import Link from 'next/link';
import { siteConfig, whatsappLink } from '@/config/site';

export function Footer() {
  const wa = whatsappLink(`Hello ${siteConfig.name}, I have a question.`);
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xl font-extrabold tracking-tight">{siteConfig.name}</p>
          <p className="mt-2 leading-6 text-primary-foreground/80">{siteConfig.tagline}</p>
          <p className="mt-2 text-primary-foreground/80">{siteConfig.address}</p>
          {siteConfig.supportPhone && <p className="mt-2 font-semibold">Call: <a className="underline underline-offset-4" href={`tel:${siteConfig.supportPhone.replace(/\s/g, '')}`}>{siteConfig.supportPhone}</a></p>}
          {siteConfig.supportEmail && <p><a className="underline underline-offset-4" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a></p>}
        </div>
        <nav aria-label="Help">
          <p className="font-extrabold">Help</p>
          <ul className="mt-3 space-y-2 text-primary-foreground/80">
            <li><Link href="/track" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Track an order</Link></li>
            <li><Link href="/policies/delivery" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Delivery</Link></li>
            <li><Link href="/policies/returns" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Returns and refunds</Link></li>
            <li><Link href="/contact" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Contact us</Link></li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <p className="font-extrabold">Company</p>
          <ul className="mt-3 space-y-2 text-primary-foreground/80">
            <li><Link href="/about" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">About us</Link></li>
            <li><Link href="/policies/privacy" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Privacy policy</Link></li>
            <li><Link href="/policies/terms" className="rounded-full outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent">Terms of sale</Link></li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/20 py-4 text-center text-xs text-primary-foreground/75">
        &copy; {new Date().getFullYear()} {siteConfig.name}. Payments are processed securely by Paystack.
      </p>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="fixed right-4 bottom-4 z-30 rounded-full bg-accent px-4 py-3 text-sm font-extrabold text-accent-foreground shadow-lg shadow-accent/20 transition hover:-translate-y-1 hover:shadow-xl" aria-label="Chat with us on WhatsApp">
          WhatsApp
        </a>
      )}
    </footer>
  );
}
